package com.wodalu.score;

import com.wodalu.movement.Movement;
import com.wodalu.movement.MovementRepository;
import com.wodalu.score.dto.LiftRecordDto;
import com.wodalu.score.dto.PrResultDto;
import com.wodalu.score.dto.SaveMovementPrRequest;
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
@RequestMapping("/api/movements/{movementId}")
public class MovementRecordController {

    private final MovementRepository movementRepository;
    private final AppUserRepository appUserRepository;
    private final LiftRecordRepository liftRecordRepository;
    private final SuggestedLoadService suggestedLoadService;

    public MovementRecordController(MovementRepository movementRepository, AppUserRepository appUserRepository,
                                     LiftRecordRepository liftRecordRepository,
                                     SuggestedLoadService suggestedLoadService) {
        this.movementRepository = movementRepository;
        this.appUserRepository = appUserRepository;
        this.liftRecordRepository = liftRecordRepository;
        this.suggestedLoadService = suggestedLoadService;
    }

    @PostMapping("/prs")
    @ResponseStatus(HttpStatus.CREATED)
    public PrResultDto addPr(@PathVariable Long movementId, @Valid @RequestBody SaveMovementPrRequest request,
                              Authentication authentication) {
        Movement movement = findMovement(movementId);
        AppUser user = currentUser(authentication);
        boolean personalRecord = suggestedLoadService.isPersonalRecord(user, movement, request.reps(),
                request.loadKg());
        LiftRecord record = liftRecordRepository.save(new LiftRecord(user, movement, null, request.reps(),
                request.loadKg(), request.performedOn(), null));
        return new PrResultDto(LiftRecordDto.from(record), personalRecord);
    }

    @GetMapping("/history")
    public List<LiftRecordDto> history(@PathVariable Long movementId, Authentication authentication) {
        Movement movement = findMovement(movementId);
        AppUser user = currentUser(authentication);
        return liftRecordRepository.findAllByUserAndMovementOrderByPerformedOnDesc(user, movement).stream()
                .map(LiftRecordDto::from)
                .toList();
    }

    @GetMapping("/suggested-load")
    public SuggestedLoadResult suggestedLoad(@PathVariable Long movementId,
                                              @RequestParam(defaultValue = "1") int reps,
                                              @RequestParam(required = false) BigDecimal percent,
                                              Authentication authentication) {
        Movement movement = findMovement(movementId);
        AppUser user = currentUser(authentication);
        return suggestedLoadService.forMovement(user, movement, reps, percent);
    }

    private Movement findMovement(Long id) {
        return movementRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mouvement introuvable"));
    }

    private AppUser currentUser(Authentication authentication) {
        Long userId = Long.valueOf(authentication.getName());
        return appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }
}
