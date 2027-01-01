package com.wodalu.program.dto;

import com.wodalu.program.BlockItem;

import java.math.BigDecimal;
import java.util.List;

public record BlockItemDto(
        Long id,
        int position,
        Long movementId,
        String movementName,
        Long complexId,
        String complexName,
        Integer reps,
        String note,
        BigDecimal rxLoadA,
        BigDecimal rxLoadB,
        List<PrescribedSetDto> prescribedSets) {

    public static BlockItemDto from(BlockItem item) {
        return new BlockItemDto(
                item.getId(),
                item.getPosition(),
                item.getMovement() != null ? item.getMovement().getId() : null,
                item.getMovement() != null ? item.getMovement().getName() : null,
                item.getComplex() != null ? item.getComplex().getId() : null,
                item.getComplex() != null ? item.getComplex().getName() : null,
                item.getReps(),
                item.getNote(),
                item.getRxLoadA(),
                item.getRxLoadB(),
                item.getPrescribedSets().stream().map(PrescribedSetDto::from).toList());
    }
}
