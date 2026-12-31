package com.wodalu.score.dto;

import java.util.List;

public record PublicProfileDto(
        Long userId,
        String displayName,
        String avatarUrl,
        List<MovementRecordGroupDto> records,
        List<BenchmarkResultDto> benchmarks) {
}
