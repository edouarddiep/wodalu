package com.wodalu.planning.dto;

import com.wodalu.planning.ClassType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record UpdateSlotRequest(
        @Min(1) int durationMinutes, @Min(1) int capacity, @NotBlank String title, @NotNull ClassType type,
        String coachName) {
}
