package com.wodalu.score.dto;

import com.wodalu.score.Level;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record SaveBenchmarkScoreRequest(
        @NotNull Level level,
        @NotNull LocalDate performedOn,
        Integer timeSeconds,
        boolean capped,
        Integer rounds,
        Integer reps,
        BigDecimal loadKg,
        String note,
        @Valid List<SubstitutionRequest> substitutions) {
}
