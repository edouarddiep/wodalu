package com.wodalu.planning.dto;

import com.wodalu.planning.ClassTemplate;

import java.time.LocalTime;

public record ClassTemplateDto(
        Long id,
        int dayOfWeek,
        LocalTime startTime,
        int durationMinutes,
        int capacity,
        String title,
        String coachName,
        boolean active) {

    public static ClassTemplateDto from(ClassTemplate template) {
        return new ClassTemplateDto(template.getId(), template.getDayOfWeek(), template.getStartTime(),
                template.getDurationMinutes(), template.getCapacity(), template.getTitle(), template.getCoachName(),
                template.isActive());
    }
}
