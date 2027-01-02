package com.wodalu.score.dto;

import java.util.List;

public record ComplexRecordGroupDto(Long complexId, String complexName, List<RepRecordDto> reps) {
}
