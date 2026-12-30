package com.wodalu.score.dto;

import com.wodalu.score.LiftRecord;

import java.math.BigDecimal;
import java.time.LocalDate;

public record LiftRecordDto(Long id, Integer reps, BigDecimal loadKg, LocalDate performedOn) {

    public static LiftRecordDto from(LiftRecord record) {
        return new LiftRecordDto(record.getId(), record.getReps(), record.getLoadKg(), record.getPerformedOn());
    }
}
