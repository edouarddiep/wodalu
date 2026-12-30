package com.wodalu.program.dto;

import com.wodalu.movement.ScoreType;
import com.wodalu.program.Block;
import com.wodalu.program.BlockFormat;
import com.wodalu.program.BlockType;

import java.util.List;

public record BlockDto(
        Long id,
        int position,
        BlockType type,
        String title,
        String description,
        BlockFormat format,
        Integer intervalSeconds,
        Integer rounds,
        Integer workSeconds,
        Integer restSeconds,
        ScoreType scoreType,
        Integer timeCapSeconds,
        Long benchmarkId,
        String benchmarkName,
        List<BlockItemDto> items) {

    public static BlockDto from(Block block) {
        return new BlockDto(
                block.getId(),
                block.getPosition(),
                block.getType(),
                block.getTitle(),
                block.getDescription(),
                block.getFormat(),
                block.getIntervalSeconds(),
                block.getRounds(),
                block.getWorkSeconds(),
                block.getRestSeconds(),
                block.getScoreType(),
                block.getTimeCapSeconds(),
                block.getBenchmark() != null ? block.getBenchmark().getId() : null,
                block.getBenchmark() != null ? block.getBenchmark().getName() : null,
                block.getItems().stream().map(BlockItemDto::from).toList());
    }
}
