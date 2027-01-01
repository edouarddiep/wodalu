package com.wodalu.user;

import com.wodalu.audit.AuditService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Équipe & accès : changement de rôle staff, protégé contre l'auto-élévation
 * et la suppression du dernier owner (dernier ADMIN actif).
 */
@Service
public class TeamService {

    private final AppUserRepository appUserRepository;
    private final AuditService auditService;

    public TeamService(AppUserRepository appUserRepository, AuditService auditService) {
        this.appUserRepository = appUserRepository;
        this.auditService = auditService;
    }

    @Transactional
    public MemberDto changeRole(Long userId, Role newRole, Long callerId) {
        if (userId.equals(callerId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Impossible de modifier son propre rôle");
        }
        AppUser user = appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));

        if (user.getRole() == Role.ADMIN && newRole != Role.ADMIN
                && appUserRepository.countByRoleAndActiveTrue(Role.ADMIN) <= 1) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Impossible de retirer le dernier owner : au moins un admin actif doit rester");
        }

        Role previousRole = user.getRole();
        user.setRole(newRole);
        auditService.record(callerId, "TEAM_ROLE_CHANGED", "app_user", userId.toString(),
                "%s : %s -> %s".formatted(user.getDisplayName(), previousRole, newRole));
        return MemberDto.from(user);
    }
}
