package com.wodalu.score.dto;

import com.wodalu.program.BlockFormat;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record SaveCustomScoreRequest(
        @NotBlank String title,
        @NotNull BlockFormat format,
        @NotNull LocalDate performedOn,
        Integer timeSeconds,
        boolean capped,
        Integer rounds,
        Integer reps,
        String note) {
}
