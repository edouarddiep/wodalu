package com.wodalu.social.dto;

import com.wodalu.movement.ScoreType;
import com.wodalu.score.dto.ScoreDto;

public record FeedEntryDto(
        ScoreDto score,
        String label,
        ScoreType scoreType,
        long likeCount,
        boolean likedByMe,
        long commentCount) {
}
