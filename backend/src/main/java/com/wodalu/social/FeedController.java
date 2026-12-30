package com.wodalu.social;

import com.wodalu.social.dto.FeedEntryDto;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/social")
public class FeedController {

    private final SocialService socialService;
    private final AppUserRepository appUserRepository;

    public FeedController(SocialService socialService, AppUserRepository appUserRepository) {
        this.socialService = socialService;
        this.appUserRepository = appUserRepository;
    }

    @GetMapping("/feed")
    public Page<FeedEntryDto> feed(Pageable pageable, Authentication authentication) {
        return socialService.feed(currentUser(authentication), pageable);
    }

    @PostMapping("/scores/{scoreId}/like")
    public void like(@PathVariable Long scoreId, Authentication authentication) {
        socialService.like(scoreId, currentUser(authentication));
    }

    @DeleteMapping("/scores/{scoreId}/like")
    public void unlike(@PathVariable Long scoreId, Authentication authentication) {
        socialService.unlike(scoreId, currentUser(authentication));
    }

    private AppUser currentUser(Authentication authentication) {
        Long userId = Long.valueOf(authentication.getName());
        return appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }
}
