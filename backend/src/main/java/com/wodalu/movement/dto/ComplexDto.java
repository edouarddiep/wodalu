package com.wodalu.movement.dto;

import com.wodalu.movement.Complex;

import java.util.List;

public record ComplexDto(Long id, String name, String signature, List<ComplexPartDto> parts) {

    public static ComplexDto from(Complex complex) {
        return new ComplexDto(complex.getId(), complex.getName(), complex.getSignature(),
                complex.getParts().stream().map(ComplexPartDto::from).toList());
    }
}
