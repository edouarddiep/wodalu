package com.wodalu.auth;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Révoque une famille de refresh tokens dans sa propre transaction (REQUIRES_NEW) :
 * appelée juste avant de lever une exception de réutilisation détectée, elle doit
 * rester commitée même si la transaction appelante est annulée par ce rejet.
 */
@Service
public class RefreshTokenFamilyRevoker {

    private final RefreshTokenRepository refreshTokenRepository;

    public RefreshTokenFamilyRevoker(RefreshTokenRepository refreshTokenRepository) {
        this.refreshTokenRepository = refreshTokenRepository;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void revokeFamily(UUID familyId) {
        refreshTokenRepository.findAllByFamilyIdAndRevokedAtIsNull(familyId).forEach(RefreshToken::revoke);
    }
}
