package com.wodalu.score.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record SaveComplexPrRequest(@NotNull BigDecimal loadKg, @NotNull LocalDate performedOn) {
}
