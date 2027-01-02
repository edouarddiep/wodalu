package com.wodalu.movement.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record FindOrCreateComplexRequest(@NotNull @Size(min = 2) List<Long> movementIds) {
}
