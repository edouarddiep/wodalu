package com.wodalu.box;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class BoxSettingsController {

    private final BoxSettingsService boxSettingsService;

    public BoxSettingsController(BoxSettingsService boxSettingsService) {
        this.boxSettingsService = boxSettingsService;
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
    public BoxSettingsDto update(@Valid @RequestBody BoxSettingsDto dto) {
        BoxSettings settings = boxSettingsService.load();
        settings.setName(dto.name());
        settings.setTimezone(dto.timezone());
        settings.setBookingOpenDays(dto.bookingOpenDays());
        settings.setCancellationHours(dto.cancellationHours());
        settings.setAccentColor(dto.accentColor());
        return BoxSettingsDto.from(boxSettingsService.save(settings));
    }
}
