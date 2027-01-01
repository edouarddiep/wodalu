package com.wodalu.box;

import com.wodalu.audit.AuditService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class BoxSettingsController {

    private final BoxSettingsService boxSettingsService;
    private final AuditService auditService;

    public BoxSettingsController(BoxSettingsService boxSettingsService, AuditService auditService) {
        this.boxSettingsService = boxSettingsService;
        this.auditService = auditService;
    }

    @GetMapping("/api/box-settings")
    public BoxSettingsDto get() {
        return BoxSettingsDto.from(boxSettingsService.load());
    }

    @GetMapping("/api/public/box-theme")
    public BoxThemeDto theme() {
        return BoxThemeDto.from(boxSettingsService.load());
    }

    @PutMapping("/api/box-settings")
    @PreAuthorize("hasRole('ADMIN')")
    public BoxSettingsDto update(@Valid @RequestBody BoxSettingsDto dto, Authentication authentication) {
        BoxSettings settings = boxSettingsService.load();
        settings.setName(dto.name());
        settings.setTimezone(dto.timezone());
        settings.setBookingOpenDays(dto.bookingOpenDays());
        settings.setCancellationHours(dto.cancellationHours());
        settings.setAccentColor(dto.accentColor());
        settings.setDefaultCapacity(dto.defaultCapacity());
        settings.setWaitlistEnabled(dto.waitlistEnabled());
        BoxSettingsDto saved = BoxSettingsDto.from(boxSettingsService.save(settings));
        auditService.record(Long.valueOf(authentication.getName()), "BOX_SETTINGS_UPDATED", "box_settings", "1",
                null);
        return saved;
    }
}
