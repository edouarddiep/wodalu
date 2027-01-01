package com.wodalu.score;

import com.wodalu.score.dto.LeaderboardEntryDto;
import com.wodalu.score.dto.SaveScoreRequest;
import com.wodalu.score.dto.ScoreDto;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import com.wodalu.user.Sex;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/blocks/{blockId}")
public class ScoreController {

    private final ScoreService scoreService;
    private final AppUserRepository appUserRepository;

    public ScoreController(ScoreService scoreService, AppUserRepository appUserRepository) {
        this.scoreService = scoreService;
        this.appUserRepository = appUserRepository;
    }

    @PutMapping("/scores")
    public ScoreDto save(@PathVariable Long blockId, @Valid @RequestBody SaveScoreRequest request,
                          Authentication authentication) {
        return scoreService.saveForBlock(blockId, currentUser(authentication), request);
    }

    @GetMapping("/scores/me")
    public ScoreDto mine(@PathVariable Long blockId, Authentication authentication) {
        ScoreDto score = scoreService.getMineForBlock(blockId, currentUser(authentication));
        if (score == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Aucun score saisi pour ce bloc");
        }
        return score;
    }

    @GetMapping("/leaderboard")
    public List<LeaderboardEntryDto> leaderboard(@PathVariable Long blockId,
                                                  @RequestParam(required = false) Sex sex,
                                                  @RequestParam(required = false) String levelGroup,
                                                  Authentication authentication) {
        return scoreService.leaderboardForBlock(blockId, sex, levelGroup, currentUser(authentication));
    }

    private AppUser currentUser(Authentication authentication) {
        Long userId = Long.valueOf(authentication.getName());
        return appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }
}
