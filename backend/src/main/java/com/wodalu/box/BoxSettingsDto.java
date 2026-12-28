package com.wodalu.box;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record BoxSettingsDto(
        @NotBlank String name,
        @NotBlank String timezone,
        @Min(0) int bookingOpenDays,
        @Min(0) int cancellationHours) {

    public static BoxSettingsDto from(BoxSettings settings) {
        return new BoxSettingsDto(settings.getName(), settings.getTimezone(),
                settings.getBookingOpenDays(), settings.getCancellationHours());
    }
}
