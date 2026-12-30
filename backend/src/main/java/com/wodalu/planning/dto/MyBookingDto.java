package com.wodalu.planning.dto;

import com.wodalu.planning.Booking;
import com.wodalu.planning.BookingStatus;

import java.time.LocalDate;
import java.time.LocalTime;

public record MyBookingDto(
        Long bookingId,
        Long slotId,
        LocalDate date,
        LocalTime startTime,
        String title,
        BookingStatus status,
        Integer waitlistRank) {

    public static MyBookingDto from(Booking booking) {
        return new MyBookingDto(booking.getId(), booking.getSlot().getId(), booking.getSlot().getDate(),
                booking.getSlot().getStartTime(), booking.getSlot().getTitle(), booking.getStatus(),
                booking.getWaitlistRank());
    }
}
