package com.wodalu.movement.dto;

import com.wodalu.movement.Benchmark;
import com.wodalu.movement.BenchmarkCategory;
import com.wodalu.movement.ScoreType;

public record BenchmarkDto(Long id, String name, BenchmarkCategory category, String description,
                            ScoreType scoreType, Integer timeCapSeconds) {

    public static BenchmarkDto from(Benchmark benchmark) {
        return new BenchmarkDto(benchmark.getId(), benchmark.getName(), benchmark.getCategory(),
                benchmark.getDescription(), benchmark.getScoreType(), benchmark.getTimeCapSeconds());
    }
}
