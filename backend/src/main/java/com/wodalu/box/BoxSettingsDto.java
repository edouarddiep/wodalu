package com.wodalu.box;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record BoxSettingsDto(
        @NotBlank String name,
        @NotBlank String timezone,
        @Min(0) int bookingOpenDays,
        @Min(0) int cancellationHours,
        @Pattern(regexp = "^#[0-9a-fA-F]{6}$", message = "Couleur attendue au format #rrggbb") String accentColor,
        @Min(1) int defaultCapacity,
        boolean waitlistEnabled) {

    public static BoxSettingsDto from(BoxSettings settings) {
        return new BoxSettingsDto(settings.getName(), settings.getTimezone(),
                settings.getBookingOpenDays(), settings.getCancellationHours(), settings.getAccentColor(),
                settings.getDefaultCapacity(), settings.isWaitlistEnabled());
    }
}
