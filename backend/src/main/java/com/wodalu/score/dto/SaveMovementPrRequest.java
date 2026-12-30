package com.wodalu.score.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record SaveMovementPrRequest(
        @NotNull @Min(1) @Max(10) Integer reps,
        @NotNull BigDecimal loadKg,
        @NotNull LocalDate performedOn) {
}
