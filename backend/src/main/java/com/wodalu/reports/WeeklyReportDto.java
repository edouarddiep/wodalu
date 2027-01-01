package com.wodalu.reports;

import java.util.List;

public record WeeklyReportDto(
        int plannedClasses,
        int totalBooked,
        int totalCapacity,
        double occupancyPercent,
        int fullClasses,
        List<ClassReportDto> classes) {
}
