package com.wodalu.planning.dto;

import com.wodalu.planning.BookingStatus;
import com.wodalu.planning.ClassType;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record SlotDto(
        Long id,
        LocalDate date,
        LocalTime startTime,
        int durationMinutes,
        int capacity,
        String title,
        ClassType type,
        String coachName,
        boolean cancelled,
        int bookedCount,
        int waitlistCount,
        BookingStatus myStatus,
        Integer myWaitlistRank,
        List<AttendeeDto> attendees) {
}
