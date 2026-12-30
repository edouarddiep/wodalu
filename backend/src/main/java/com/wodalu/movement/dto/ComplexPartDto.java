package com.wodalu.movement.dto;

import com.wodalu.movement.ComplexPart;

public record ComplexPartDto(int position, Long movementId, String movementName, int reps) {

    public static ComplexPartDto from(ComplexPart part) {
        return new ComplexPartDto(part.getPosition(), part.getMovement().getId(), part.getMovement().getName(),
                part.getReps());
    }
}
