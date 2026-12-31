package com.wodalu.score.dto;

import java.util.List;

public record MovementRecordGroupDto(Long movementId, String movementName, List<RepRecordDto> reps) {
}
