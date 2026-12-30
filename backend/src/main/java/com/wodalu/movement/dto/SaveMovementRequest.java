package com.wodalu.movement.dto;

import com.wodalu.movement.MovementCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record SaveMovementRequest(
        @NotBlank String name,
        @NotNull MovementCategory category,
        boolean weighted,
        List<String> aliases) {
}
