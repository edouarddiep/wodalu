package com.wodalu.user;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@RestController
public class UserController {

    private final AppUserRepository appUserRepository;
    private final MemberService memberService;
    private final AvatarService avatarService;

    public UserController(AppUserRepository appUserRepository, MemberService memberService,
                           AvatarService avatarService) {
        this.appUserRepository = appUserRepository;
        this.memberService = memberService;
        this.avatarService = avatarService;
    }

    @GetMapping("/api/users/me")
    public ResponseEntity<UserSummary> me(Authentication authentication) {
        Long userId = Long.valueOf(authentication.getName());
        AppUser user = appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        return ResponseEntity.ok(UserSummary.from(user));
    }

    @PutMapping("/api/users/me")
    public UserSummary updateMe(@Valid @RequestBody UpdateProfileRequest request, Authentication authentication) {
        return memberService.updateProfile(Long.valueOf(authentication.getName()), request);
    }

    @PostMapping("/api/users/me/avatar")
    public UserSummary uploadAvatar(@RequestParam("file") MultipartFile file, Authentication authentication) {
        return avatarService.upload(Long.valueOf(authentication.getName()), file);
    }

    @GetMapping("/api/users")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public List<MemberDto> list() {
        return memberService.listMembers();
    }

    @PutMapping("/api/users/{id}/active")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public MemberDto setActive(@PathVariable Long id, @Valid @RequestBody SetActiveRequest request,
                                Authentication authentication) {
        return memberService.setActive(id, request.active(), Long.valueOf(authentication.getName()));
    }
}
