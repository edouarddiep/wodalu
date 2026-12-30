package com.wodalu.movement.dto;

import com.wodalu.movement.Movement;
import com.wodalu.movement.MovementCategory;

import java.util.List;

public record MovementDto(Long id, String name, MovementCategory category, boolean weighted, List<String> aliases) {

    public static MovementDto from(Movement movement) {
        return new MovementDto(movement.getId(), movement.getName(), movement.getCategory(), movement.isWeighted(),
                movement.getAliases().stream().map(a -> a.getAlias()).toList());
    }
}
