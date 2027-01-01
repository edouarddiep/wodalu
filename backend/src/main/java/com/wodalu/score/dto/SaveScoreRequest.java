package com.wodalu.score.dto;

import com.wodalu.score.Level;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record SaveScoreRequest(
        @NotNull Level level,
        @NotNull LocalDate performedOn,
        Integer timeSeconds,
        boolean capped,
        Integer rounds,
        Integer reps,
        BigDecimal loadKg,
        String note,
        @Valid List<ScoreSetRequest> sets,
        @Valid List<ScoreIntervalRequest> intervals,
        @Valid List<SubstitutionRequest> substitutions) {

    public record ScoreSetRequest(Long blockItemId, int setNumber, int reps, BigDecimal loadKg, boolean success) {
    }

    public record ScoreIntervalRequest(int roundNumber, @PositiveOrZero int value) {
    }
}
