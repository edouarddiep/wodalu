package com.wodalu.score.dto;

import com.wodalu.score.ScoreSubstitution;

import java.math.BigDecimal;

public record SubstitutionDto(Long movementId, String movementName, BigDecimal loadKg, String note) {

    public static SubstitutionDto from(ScoreSubstitution substitution) {
        return new SubstitutionDto(substitution.getMovement().getId(), substitution.getMovement().getName(),
                substitution.getLoadKg(), substitution.getNote());
    }
}
