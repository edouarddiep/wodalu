package com.wodalu.pdfimport;

import com.wodalu.pdfimport.dto.ImportDraftDay;
import com.wodalu.pdfimport.dto.ProgramImportDto;
import com.wodalu.pdfimport.dto.PublishImportResultDto;
import com.wodalu.pdfimport.dto.SaveProgramImportRequest;
import com.wodalu.program.ProgramDay;
import com.wodalu.program.ProgramDayRepository;
import com.wodalu.program.ProgramDayService;
import com.wodalu.program.dto.SaveProgramDayRequest;
import com.wodalu.score.ScoreRepository;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Import hebdomadaire en 3 étapes (§5.17.1) : le brouillon est persisté
 * (survit à une navigation/un rafraîchissement) et ne mute jamais le
 * programme publié avant une publication explicite et confirmée.
 */
@Service
public class ProgramImportService {

    private final ProgramImportRepository programImportRepository;
    private final ProgramDayRepository programDayRepository;
    private final ProgramDayService programDayService;
    private final ScoreRepository scoreRepository;
    private final AppUserRepository appUserRepository;
    private final ObjectMapper objectMapper;

    public ProgramImportService(ProgramImportRepository programImportRepository,
                                 ProgramDayRepository programDayRepository, ProgramDayService programDayService,
                                 ScoreRepository scoreRepository, AppUserRepository appUserRepository,
                                 ObjectMapper objectMapper) {
        this.programImportRepository = programImportRepository;
        this.programDayRepository = programDayRepository;
        this.programDayService = programDayService;
        this.scoreRepository = scoreRepository;
        this.appUserRepository = appUserRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public ProgramImportDto createDraft(Long userId, SaveProgramImportRequest request) {
        programImportRepository.findFirstByStatusOrderByCreatedAtDesc(ProgramImportStatus.DRAFT)
                .ifPresent(existing -> existing.setStatus(ProgramImportStatus.CANCELLED));
        AppUser user = appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        ProgramImport saved = programImportRepository.save(new ProgramImport(user, writeJson(request.days())));
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public Optional<ProgramImportDto> currentDraft() {
        return programImportRepository.findFirstByStatusOrderByCreatedAtDesc(ProgramImportStatus.DRAFT)
                .map(this::toDto);
    }

    @Transactional
    public ProgramImportDto updateDraft(Long importId, SaveProgramImportRequest request) {
        ProgramImport draft = getDraftOrThrow(importId);
        draft.setDraftJson(writeJson(request.days()));
        return toDto(draft);
    }

    @Transactional
    public void cancel(Long importId) {
        getDraftOrThrow(importId).setStatus(ProgramImportStatus.CANCELLED);
    }

    @Transactional
    public PublishImportResultDto publish(Long importId, boolean confirmReplace) {
        ProgramImport draft = getDraftOrThrow(importId);
        List<ImportDraftDay> days = readJson(draft.getDraftJson());

        List<LocalDate> blocked = new ArrayList<>();
        List<LocalDate> replacing = new ArrayList<>();
        for (ImportDraftDay day : days) {
            Optional<ProgramDay> existing = programDayRepository.findByDate(day.date());
            if (existing.isEmpty()) {
                continue;
            }
            if (scoreRepository.existsByBlock_ProgramDay_Id(existing.get().getId())) {
                blocked.add(day.date());
            } else if (!existing.get().getBlocks().isEmpty()) {
                replacing.add(day.date());
            }
        }

        if (!blocked.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Jours avec des scores déjà enregistrés, publication impossible : " + blocked);
        }
        if (!replacing.isEmpty() && !confirmReplace) {
            return new PublishImportResultDto(false, true, List.of(), replacing);
        }

        for (ImportDraftDay day : days) {
            programDayService.save(day.date(), new SaveProgramDayRequest(day.coachNote(), day.blocks()));
            programDayService.publish(day.date());
        }
        draft.setStatus(ProgramImportStatus.PUBLISHED);
        return new PublishImportResultDto(true, false, List.of(), List.of());
    }

    private ProgramImport getDraftOrThrow(Long importId) {
        ProgramImport draft = programImportRepository.findById(importId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Import introuvable"));
        if (draft.getStatus() != ProgramImportStatus.DRAFT) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cet import n'est plus un brouillon");
        }
        return draft;
    }

    private ProgramImportDto toDto(ProgramImport entity) {
        return new ProgramImportDto(entity.getId(), entity.getStatus().name(), readJson(entity.getDraftJson()),
                entity.getUpdatedAt());
    }

    private String writeJson(List<ImportDraftDay> days) {
        return objectMapper.writeValueAsString(days);
    }

    private List<ImportDraftDay> readJson(String json) {
        return objectMapper.readValue(json, new TypeReference<List<ImportDraftDay>>() {
        });
    }
}
