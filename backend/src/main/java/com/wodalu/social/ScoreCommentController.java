package com.wodalu.social;

import com.wodalu.social.dto.AddCommentRequest;
import com.wodalu.social.dto.ScoreCommentDto;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/social")
public class ScoreCommentController {

    private final SocialService socialService;
    private final AppUserRepository appUserRepository;

    public ScoreCommentController(SocialService socialService, AppUserRepository appUserRepository) {
        this.socialService = socialService;
        this.appUserRepository = appUserRepository;
    }

    @GetMapping("/scores/{scoreId}/comments")
    public List<ScoreCommentDto> list(@PathVariable Long scoreId, Authentication authentication) {
        return socialService.commentsForScore(scoreId, currentUser(authentication));
    }

    @PostMapping("/scores/{scoreId}/comments")
    public ScoreCommentDto add(@PathVariable Long scoreId, @Valid @RequestBody AddCommentRequest request,
                                Authentication authentication) {
        return socialService.addComment(scoreId, currentUser(authentication), request);
    }

    @DeleteMapping("/comments/{commentId}")
    public void delete(@PathVariable Long commentId, Authentication authentication) {
        socialService.deleteComment(commentId, currentUser(authentication));
    }

    private AppUser currentUser(Authentication authentication) {
        Long userId = Long.valueOf(authentication.getName());
        return appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }
}
