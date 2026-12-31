package com.wodalu.messaging.dto;

import com.wodalu.messaging.Message;
import com.wodalu.user.Role;

import java.time.Instant;

public record MessageDto(Long id, Long senderId, boolean fromStaff, String body, Instant createdAt) {

    public static MessageDto from(Message message) {
        boolean fromStaff = message.getSender().getRole() != Role.MEMBER;
        return new MessageDto(message.getId(), message.getSender().getId(), fromStaff, message.getBody(),
                message.getCreatedAt());
    }
}
