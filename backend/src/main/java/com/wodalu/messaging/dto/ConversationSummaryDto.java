package com.wodalu.messaging.dto;

import java.time.Instant;

public record ConversationSummaryDto(
        Long memberId,
        String memberDisplayName,
        String memberAvatarUrl,
        String lastMessage,
        Instant lastMessageAt,
        long unreadCount) {
}
