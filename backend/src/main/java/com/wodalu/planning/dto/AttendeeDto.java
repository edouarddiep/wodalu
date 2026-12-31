package com.wodalu.planning.dto;

import com.wodalu.planning.Booking;

public record AttendeeDto(Long userId, String displayName, String avatarUrl) {

    public static AttendeeDto from(Booking booking) {
        return new AttendeeDto(booking.getUser().getId(), booking.getUser().getDisplayName(),
                booking.getUser().getAvatarUrl());
    }
}
