package com.wodalu.auth;

import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import com.wodalu.user.Role;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.lang.Nullable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminBootstrap implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;
    private final boolean resetPassword;

    public AdminBootstrap(AppUserRepository appUserRepository, PasswordEncoder passwordEncoder,
                           @Value("${wodalu.admin.email:}") String adminEmail,
                           @Value("${wodalu.admin.password:}") @Nullable String adminPassword,
                           @Value("${wodalu.admin.password-reset:false}") boolean resetPassword) {
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.resetPassword = resetPassword;
    }

    @Override
    public void run(String... args) {
        if (adminEmail.isBlank() || adminPassword == null || adminPassword.isBlank()) {
            log.warn("ADMIN_EMAIL / ADMIN_PASSWORD absents : aucun compte ADMIN initial créé");
            return;
        }
        AppUser admin = appUserRepository.findByEmail(adminEmail).orElse(null);
        if (admin == null) {
            admin = new AppUser(adminEmail, passwordEncoder.encode(adminPassword), "Coach", Role.ADMIN);
            appUserRepository.save(admin);
            log.info("Compte ADMIN initial créé pour {}", adminEmail);
        } else if (resetPassword) {
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            appUserRepository.save(admin);
            log.info("Mot de passe du compte ADMIN {} réinitialisé", adminEmail);
        }
    }
}
