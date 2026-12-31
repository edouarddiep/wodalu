package com.wodalu.planning.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record UpdateSlotRequest(
        @Min(1) int durationMinutes, @Min(1) int capacity, @NotBlank String title, String coachName) {
}
