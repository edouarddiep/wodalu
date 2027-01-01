package com.wodalu.program.dto;

import java.time.LocalDate;

public record DayStatusDto(LocalDate date, boolean published, boolean scored, boolean draftWithContent) {
}
