package com.wodalu.score.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record SubstitutionRequest(@NotNull Long movementId, BigDecimal loadKg, String note) {
}
