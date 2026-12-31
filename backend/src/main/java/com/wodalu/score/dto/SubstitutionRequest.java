package com.wodalu.score.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record SubstitutionRequest(
        Long blockItemId,
        @NotNull Long movementId,
        Integer reps,
        BigDecimal distanceMeters,
        BigDecimal loadKg,
        String note) {
}
