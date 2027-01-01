package com.wodalu.planning.dto;

import com.wodalu.planning.Booking;
import com.wodalu.planning.BookingStatus;
import com.wodalu.planning.ClassType;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record MyBookingDto(
        Long bookingId,
        Long slotId,
        LocalDate date,
        LocalTime startTime,
        int durationMinutes,
        String title,
        ClassType type,
        int capacity,
        BookingStatus status,
        Integer waitlistRank,
        List<AttendeeDto> attendees) {

    public static MyBookingDto from(Booking booking, List<AttendeeDto> attendees) {
        return new MyBookingDto(booking.getId(), booking.getSlot().getId(), booking.getSlot().getDate(),
                booking.getSlot().getStartTime(), booking.getSlot().getDurationMinutes(), booking.getSlot().getTitle(),
                booking.getSlot().getType(), booking.getSlot().getCapacity(), booking.getStatus(),
                booking.getWaitlistRank(), attendees);
    }
}
