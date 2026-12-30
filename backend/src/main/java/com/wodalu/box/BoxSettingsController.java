package com.wodalu.box;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class BoxSettingsController {

    private final BoxSettingsRepository boxSettingsRepository;

    public BoxSettingsController(BoxSettingsRepository boxSettingsRepository) {
        this.boxSettingsRepository = boxSettingsRepository;
    }

    @GetMapping("/api/box-settings")
    public BoxSettingsDto get() {
        return BoxSettingsDto.from(load());
    }

    @GetMapping("/api/public/box-theme")
    public BoxThemeDto theme() {
        return BoxThemeDto.from(load());
    }

    @PutMapping("/api/box-settings")
    @PreAuthorize("hasRole('ADMIN')")
    public BoxSettingsDto update(@Valid @RequestBody BoxSettingsDto dto) {
        BoxSettings settings = load();
        settings.setName(dto.name());
        settings.setTimezone(dto.timezone());
        settings.setBookingOpenDays(dto.bookingOpenDays());
        settings.setCancellationHours(dto.cancellationHours());
        settings.setAccentColor(dto.accentColor());
        return BoxSettingsDto.from(boxSettingsRepository.save(settings));
    }

    private BoxSettings load() {
        return boxSettingsRepository.findById((short) 1)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                        "Réglages de la box manquants"));
    }
}
