package com.wodalu.social;

import com.wodalu.social.dto.BlockedMemberDto;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/social/blocks")
public class MemberBlockController {

    private final SocialService socialService;
    private final AppUserRepository appUserRepository;

    public MemberBlockController(SocialService socialService, AppUserRepository appUserRepository) {
        this.socialService = socialService;
        this.appUserRepository = appUserRepository;
    }

    @GetMapping
    public List<BlockedMemberDto> list(Authentication authentication) {
        return socialService.listBlocked(currentUser(authentication));
    }

    @PostMapping("/{userId}")
    public void block(@PathVariable Long userId, Authentication authentication) {
        socialService.blockUser(currentUser(authentication), userId);
    }

    @DeleteMapping("/{userId}")
    public void unblock(@PathVariable Long userId, Authentication authentication) {
        socialService.unblockUser(currentUser(authentication), userId);
    }

    private AppUser currentUser(Authentication authentication) {
        Long userId = Long.valueOf(authentication.getName());
        return appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }
}
