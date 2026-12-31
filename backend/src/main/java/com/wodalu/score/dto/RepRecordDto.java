package com.wodalu.score.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record RepRecordDto(int reps, BigDecimal loadKg, LocalDate performedOn) {
}
