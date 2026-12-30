package com.wodalu.movement.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record SaveComplexRequest(@NotBlank String name, @NotEmpty @Valid List<ComplexPartRequest> parts) {

    public record ComplexPartRequest(int position, Long movementId, int reps) {
    }
}
