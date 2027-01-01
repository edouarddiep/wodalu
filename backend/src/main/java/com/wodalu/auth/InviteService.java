package com.wodalu.auth;

import com.wodalu.common.Hashes;
import com.wodalu.user.AppUser;
import com.wodalu.user.Role;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class InviteService {

    private static final int CODE_LENGTH = 10;

    private final InviteCodeRepository inviteCodeRepository;

    public InviteService(InviteCodeRepository inviteCodeRepository) {
        this.inviteCodeRepository = inviteCodeRepository;
    }

    @Transactional
    public InviteCreation create(AppUser createdBy, int expiresInHours, int maxUses, Role role) {
        String plainCode = Hashes.randomHumanCode(CODE_LENGTH);
        Instant expiresAt = Instant.now().plus(expiresInHours, ChronoUnit.HOURS);
        InviteCode invite = new InviteCode(Hashes.sha256Hex(plainCode), expiresAt, maxUses, createdBy, role);
        inviteCodeRepository.save(invite);
        return new InviteCreation(invite, plainCode);
    }

    public Page<InviteCode> list(Pageable pageable) {
        return inviteCodeRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    @Transactional
    public Role validateAndConsume(String plainCode) {
        InviteCode invite = inviteCodeRepository.findByCodeHash(Hashes.sha256Hex(plainCode))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Code d'invitation invalide"));
        if (!invite.isUsable()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Code d'invitation expiré ou épuisé");
        }
        invite.consume();
        return invite.getRole();
    }

    public record InviteCreation(InviteCode invite, String plainCode) {
    }
}
