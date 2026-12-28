package com.wodalu.auth;

import com.wodalu.auth.dto.CreateInviteRequest;
import com.wodalu.auth.dto.InviteResponse;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/invites")
@PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
public class InviteController {

    private final InviteService inviteService;
    private final AppUserRepository appUserRepository;

    public InviteController(InviteService inviteService, AppUserRepository appUserRepository) {
        this.inviteService = inviteService;
        this.appUserRepository = appUserRepository;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public InviteResponse create(@Valid @RequestBody CreateInviteRequest request, Authentication authentication) {
        AppUser coach = currentUser(authentication);
        InviteService.InviteCreation creation = inviteService.create(coach, request.expiresInHours(),
                request.maxUses());
        return InviteResponse.withCode(creation.invite(), creation.plainCode());
    }

    @GetMapping
    public Page<InviteResponse> list(Pageable pageable) {
        return inviteService.list(pageable).map(InviteResponse::withoutCode);
    }

    private AppUser currentUser(Authentication authentication) {
        Long userId = Long.valueOf(authentication.getName());
        return appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }
}
