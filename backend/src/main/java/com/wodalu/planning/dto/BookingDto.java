package com.wodalu.planning.dto;

import com.wodalu.planning.Booking;
import com.wodalu.planning.BookingStatus;

public record BookingDto(Long id, Long slotId, BookingStatus status, Integer waitlistRank) {

    public static BookingDto from(Booking booking) {
        return new BookingDto(booking.getId(), booking.getSlot().getId(), booking.getStatus(),
                booking.getWaitlistRank());
    }
}
