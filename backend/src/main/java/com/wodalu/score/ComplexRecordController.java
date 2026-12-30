package com.wodalu.score;

import com.wodalu.movement.Complex;
import com.wodalu.movement.ComplexRepository;
import com.wodalu.score.dto.LiftRecordDto;
import com.wodalu.score.dto.PrResultDto;
import com.wodalu.score.dto.SaveComplexPrRequest;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/complexes/{complexId}")
public class ComplexRecordController {

    private final ComplexRepository complexRepository;
    private final AppUserRepository appUserRepository;
    private final LiftRecordRepository liftRecordRepository;
    private final SuggestedLoadService suggestedLoadService;

    public ComplexRecordController(ComplexRepository complexRepository, AppUserRepository appUserRepository,
                                    LiftRecordRepository liftRecordRepository,
                                    SuggestedLoadService suggestedLoadService) {
        this.complexRepository = complexRepository;
        this.appUserRepository = appUserRepository;
        this.liftRecordRepository = liftRecordRepository;
        this.suggestedLoadService = suggestedLoadService;
    }

    @PostMapping("/prs")
    @ResponseStatus(HttpStatus.CREATED)
    public PrResultDto addPr(@PathVariable Long complexId, @Valid @RequestBody SaveComplexPrRequest request,
                              Authentication authentication) {
        Complex complex = findComplex(complexId);
        AppUser user = currentUser(authentication);
        boolean personalRecord = suggestedLoadService.isPersonalRecord(user, complex, request.loadKg());
        LiftRecord record = liftRecordRepository.save(
                new LiftRecord(user, null, complex, 1, request.loadKg(), request.performedOn(), null));
        return new PrResultDto(LiftRecordDto.from(record), personalRecord);
    }

    @GetMapping("/history")
    public List<LiftRecordDto> history(@PathVariable Long complexId, Authentication authentication) {
        Complex complex = findComplex(complexId);
        AppUser user = currentUser(authentication);
        return liftRecordRepository.findAllByUserAndComplexOrderByPerformedOnDesc(user, complex).stream()
                .map(LiftRecordDto::from)
                .toList();
    }

    @GetMapping("/suggested-load")
    public SuggestedLoadResult suggestedLoad(@PathVariable Long complexId,
                                              @RequestParam(required = false) BigDecimal percent,
                                              Authentication authentication) {
        Complex complex = findComplex(complexId);
        AppUser user = currentUser(authentication);
        return suggestedLoadService.forComplex(user, complex, percent);
    }

    private Complex findComplex(Long id) {
        return complexRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Complexe introuvable"));
    }

    private AppUser currentUser(Authentication authentication) {
        Long userId = Long.valueOf(authentication.getName());
        return appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }
}
