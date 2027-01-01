package com.wodalu.program.dto;

import com.wodalu.movement.ScoreType;
import com.wodalu.program.BlockFormat;
import com.wodalu.program.BlockType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public record SaveProgramDayRequest(String coachNote, @Valid List<BlockRequest> blocks) {

    public record BlockRequest(
            @NotNull BlockType type,
            @NotBlank String title,
            String description,
            @NotNull BlockFormat format,
            Integer intervalSeconds,
            Integer rounds,
            Integer workSeconds,
            Integer restSeconds,
            @NotNull ScoreType scoreType,
            Integer timeCapSeconds,
            Long benchmarkId,
            @Valid List<BlockItemRequest> items) {
    }

    public record BlockItemRequest(
            Long movementId,
            Long complexId,
            Integer reps,
            String note,
            BigDecimal rxLoadA,
            BigDecimal rxLoadB,
            @Valid List<PrescribedSetRequest> prescribedSets) {
    }

    public record PrescribedSetRequest(int setNumber, int reps, BigDecimal percent1rm) {
    }
}
