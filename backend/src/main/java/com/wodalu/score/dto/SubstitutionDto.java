package com.wodalu.score.dto;

import com.wodalu.score.ScoreSubstitution;

import java.math.BigDecimal;

public record SubstitutionDto(
        Long blockItemId,
        Long movementId,
        String movementName,
        Integer reps,
        BigDecimal distanceMeters,
        BigDecimal loadKg,
        String note) {

    public static SubstitutionDto from(ScoreSubstitution substitution) {
        return new SubstitutionDto(
                substitution.getBlockItem() != null ? substitution.getBlockItem().getId() : null,
                substitution.getMovement().getId(),
                substitution.getMovement().getName(),
                substitution.getReps(),
                substitution.getDistanceMeters(),
                substitution.getLoadKg(),
                substitution.getNote());
    }
}
