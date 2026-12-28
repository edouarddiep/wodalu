package com.wodalu.auth;

import com.wodalu.common.Hashes;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.Instant;

@Service
public class PasswordResetService {

    private static final int CODE_LENGTH = 8;
    private static final Duration CODE_TTL = Duration.ofHours(1);

    private final AppUserRepository appUserRepository;
    private final PasswordResetCodeRepository passwordResetCodeRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;

    public PasswordResetService(AppUserRepository appUserRepository,
                                 PasswordResetCodeRepository passwordResetCodeRepository,
                                 RefreshTokenRepository refreshTokenRepository,
                                 PasswordEncoder passwordEncoder) {
        this.appUserRepository = appUserRepository;
        this.passwordResetCodeRepository = passwordResetCodeRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public GeneratedCode generateCode(String email) {
        AppUser user = appUserRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Membre introuvable"));
        String plainCode = Hashes.randomHumanCode(CODE_LENGTH);
        Instant expiresAt = Instant.now().plus(CODE_TTL);
        PasswordResetCode code = new PasswordResetCode(user, Hashes.sha256Hex(plainCode), expiresAt);
        passwordResetCodeRepository.save(code);
        return new GeneratedCode(plainCode, expiresAt);
    }

    @Transactional
    public void resetPassword(String email, String rawCode, String newPassword) {
        AppUser user = appUserRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Code invalide"));
        PasswordResetCode code = passwordResetCodeRepository.findByCodeHash(Hashes.sha256Hex(rawCode))
                .filter(c -> c.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Code invalide"));
        if (!code.isUsable()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Code expiré ou déjà utilisé");
        }
        code.markUsed();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        refreshTokenRepository.findAllByUserAndRevokedAtIsNull(user).forEach(RefreshToken::revoke);
    }

    public record GeneratedCode(String plainCode, Instant expiresAt) {
    }
}
