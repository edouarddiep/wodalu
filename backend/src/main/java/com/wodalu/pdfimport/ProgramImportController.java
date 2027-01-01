package com.wodalu.pdfimport;

import com.wodalu.pdfimport.dto.ProgramImportDto;
import com.wodalu.pdfimport.dto.PublishImportRequest;
import com.wodalu.pdfimport.dto.PublishImportResultDto;
import com.wodalu.pdfimport.dto.SaveProgramImportRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

@RestController
@RequestMapping("/api/program-imports")
@PreAuthorize("hasRole('ADMIN')")
public class ProgramImportController {

    private final ProgramImportService programImportService;

    public ProgramImportController(ProgramImportService programImportService) {
        this.programImportService = programImportService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProgramImportDto create(@Valid @RequestBody SaveProgramImportRequest request,
                                    Authentication authentication) {
        return programImportService.createDraft(Long.valueOf(authentication.getName()), request);
    }

    @GetMapping("/draft")
    public ProgramImportDto draft() {
        Optional<ProgramImportDto> draft = programImportService.currentDraft();
        return draft.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Aucun brouillon en cours"));
    }

    @PatchMapping("/{id}")
    public ProgramImportDto update(@PathVariable Long id, @Valid @RequestBody SaveProgramImportRequest request) {
        return programImportService.updateDraft(id, request);
    }

    @PostMapping("/{id}/publish")
    public PublishImportResultDto publish(@PathVariable Long id, @RequestBody PublishImportRequest request) {
        return programImportService.publish(id, request.confirmReplace());
    }

    @PostMapping("/{id}/cancel")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancel(@PathVariable Long id) {
        programImportService.cancel(id);
    }
}
