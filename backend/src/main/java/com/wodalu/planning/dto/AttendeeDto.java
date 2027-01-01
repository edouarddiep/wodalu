package com.wodalu.planning.dto;

import com.wodalu.planning.Booking;

public record AttendeeDto(Long bookingId, Long userId, String displayName, String avatarUrl, boolean guest) {

    public static AttendeeDto from(Booking booking) {
        if (booking.isGuest()) {
            return new AttendeeDto(booking.getId(), null, booking.displayName(), null, true);
        }
        return new AttendeeDto(booking.getId(), booking.getUser().getId(), booking.getUser().getDisplayName(),
                booking.getUser().getAvatarUrl(), false);
    }
}
