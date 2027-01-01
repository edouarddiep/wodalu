package com.wodalu.auth;

import com.wodalu.auth.dto.RegisterRequest;
import com.wodalu.auth.dto.TokenPairResponse;
import com.wodalu.common.Hashes;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import com.wodalu.user.Role;
import com.wodalu.user.UserSummary;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

@Service
public class AuthService {

    private static final Duration REFRESH_TOKEN_TTL = Duration.ofDays(30);

    private final AppUserRepository appUserRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final RefreshTokenFamilyRevoker refreshTokenFamilyRevoker;
    private final InviteService inviteService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(AppUserRepository appUserRepository, RefreshTokenRepository refreshTokenRepository,
                        RefreshTokenFamilyRevoker refreshTokenFamilyRevoker, InviteService inviteService,
                        PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.appUserRepository = appUserRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.refreshTokenFamilyRevoker = refreshTokenFamilyRevoker;
        this.inviteService = inviteService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public TokenPairResponse register(RegisterRequest request) {
        if (appUserRepository.existsByEmail(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Un compte existe déjà avec cet e-mail");
        }
        Role role = inviteService.validateAndConsume(request.inviteCode());
        AppUser user = new AppUser(request.email(), passwordEncoder.encode(request.password()),
                request.displayName(), role);
        user.setTermsAcceptedAt(Instant.now());
        appUserRepository.save(user);
        return issueTokenPair(user, UUID.randomUUID());
    }

    @Transactional
    public TokenPairResponse login(String email, String rawPassword) {
        AppUser user = appUserRepository.findByEmail(email)
                .filter(AppUser::isActive)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Identifiants invalides"));
        if (!passwordEncoder.matches(rawPassword, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Identifiants invalides");
        }
        return issueTokenPair(user, UUID.randomUUID());
    }

    @Transactional
    public TokenPairResponse refresh(String rawRefreshToken) {
        RefreshToken current = refreshTokenRepository.findByTokenHash(Hashes.sha256Hex(rawRefreshToken))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session invalide"));

        if (current.getRevokedAt() != null) {
            refreshTokenFamilyRevoker.revokeFamily(current.getFamilyId());
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Réutilisation détectée, veuillez vous reconnecter");
        }
        if (!current.isUsable()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session expirée");
        }

        current.revoke();
        return issueTokenPair(current.getUser(), current.getFamilyId());
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        refreshTokenRepository.findByTokenHash(Hashes.sha256Hex(rawRefreshToken)).ifPresent(RefreshToken::revoke);
    }

    private TokenPairResponse issueTokenPair(AppUser user, UUID familyId) {
        String rawRefreshToken = Hashes.randomOpaqueToken();
        RefreshToken refreshToken = new RefreshToken(user, familyId, Hashes.sha256Hex(rawRefreshToken),
                Instant.now().plus(REFRESH_TOKEN_TTL));
        refreshTokenRepository.save(refreshToken);
        String accessToken = jwtService.generateAccessToken(user);
        return new TokenPairResponse(accessToken, rawRefreshToken, UserSummary.from(user));
    }
}
