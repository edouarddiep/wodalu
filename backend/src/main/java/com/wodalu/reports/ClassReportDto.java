package com.wodalu.reports;

import com.wodalu.planning.ClassType;

import java.time.LocalDate;
import java.time.LocalTime;

public record ClassReportDto(
        Long slotId,
        LocalDate date,
        String title,
        ClassType type,
        LocalTime startTime,
        String coachName,
        int bookedCount,
        int capacity,
        int free,
        double occupancyPercent) {
}
