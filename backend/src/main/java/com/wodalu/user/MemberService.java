package com.wodalu.user;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class MemberService {

    private final AppUserRepository appUserRepository;

    public MemberService(AppUserRepository appUserRepository) {
        this.appUserRepository = appUserRepository;
    }

    @Transactional(readOnly = true)
    public List<MemberDto> listMembers() {
        return appUserRepository.findAllByOrderByDisplayNameAsc().stream().map(MemberDto::from).toList();
    }

    @Transactional
    public MemberDto setActive(Long targetId, boolean active, Long callerId) {
        AppUser target = appUserRepository.findById(targetId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        if (target.getId().equals(callerId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Impossible de modifier son propre compte");
        }
        if (target.getRole() == Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Impossible de désactiver un compte ADMIN");
        }
        target.setActive(active);
        return MemberDto.from(target);
    }

    @Transactional
    public UserSummary updateProfile(Long userId, UpdateProfileRequest request) {
        AppUser user = appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        if (!user.getEmail().equalsIgnoreCase(request.email()) && appUserRepository.existsByEmail(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Un compte existe déjà avec cet e-mail");
        }
        user.setDisplayName(request.displayName());
        user.setEmail(request.email());
        user.setPhone(request.phone());
        return UserSummary.from(user);
    }
}
