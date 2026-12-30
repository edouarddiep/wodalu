package com.wodalu.score;

import com.wodalu.score.dto.SaveCustomScoreRequest;
import com.wodalu.score.dto.ScoreDto;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/scores/custom")
public class CustomScoreController {

    private final ScoreService scoreService;
    private final AppUserRepository appUserRepository;

    public CustomScoreController(ScoreService scoreService, AppUserRepository appUserRepository) {
        this.scoreService = scoreService;
        this.appUserRepository = appUserRepository;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ScoreDto save(@Valid @RequestBody SaveCustomScoreRequest request, Authentication authentication) {
        return scoreService.saveCustom(currentUser(authentication), request);
    }

    private AppUser currentUser(Authentication authentication) {
        Long userId = Long.valueOf(authentication.getName());
        return appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }
}
