package com.wodalu.auth;

import com.wodalu.auth.dto.GenerateResetCodeRequest;
import com.wodalu.auth.dto.ResetCodeResponse;
import com.wodalu.auth.dto.ResetPasswordRequest;
import com.wodalu.common.RateLimiterService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;

@RestController
@RequestMapping("/api/auth")
public class PasswordResetController {

    private final PasswordResetService passwordResetService;
    private final RateLimiterService rateLimiterService;

    public PasswordResetController(PasswordResetService passwordResetService,
                                    RateLimiterService rateLimiterService) {
        this.passwordResetService = passwordResetService;
        this.rateLimiterService = rateLimiterService;
    }

    @PostMapping("/reset-codes")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    @ResponseStatus(HttpStatus.CREATED)
    public ResetCodeResponse generateCode(@Valid @RequestBody GenerateResetCodeRequest request) {
        PasswordResetService.GeneratedCode generated = passwordResetService.generateCode(request.email());
        return new ResetCodeResponse(generated.plainCode(), generated.expiresAt());
    }

    @PostMapping("/reset-password")
    public void resetPassword(@Valid @RequestBody ResetPasswordRequest request, HttpServletRequest httpRequest) {
        rateLimiterService.check("reset-password:" + httpRequest.getRemoteAddr(), 10, Duration.ofMinutes(10));
        passwordResetService.resetPassword(request.email(), request.code(), request.newPassword());
    }
}
