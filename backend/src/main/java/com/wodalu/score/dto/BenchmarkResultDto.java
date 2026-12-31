package com.wodalu.score.dto;

import com.wodalu.movement.ScoreType;

public record BenchmarkResultDto(Long benchmarkId, String benchmarkName, ScoreType scoreType, ScoreDto score) {
}
