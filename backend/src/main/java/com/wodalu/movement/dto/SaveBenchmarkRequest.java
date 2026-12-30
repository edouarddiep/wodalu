package com.wodalu.movement.dto;

import com.wodalu.movement.BenchmarkCategory;
import com.wodalu.movement.ScoreType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record SaveBenchmarkRequest(
        @NotBlank String name,
        @NotNull BenchmarkCategory category,
        String description,
        @NotNull ScoreType scoreType,
        Integer timeCapSeconds) {
}
