package com.wodalu.billing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record AdminGrantRequest(@NotNull LocalDate startDate, @NotNull LocalDate endDate,
                                 @NotBlank String reason) {
}
