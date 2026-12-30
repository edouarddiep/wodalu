package com.wodalu.social.dto;

import com.wodalu.social.ScoreComment;

import java.time.Instant;

public record ScoreCommentDto(
        Long id,
        Long scoreId,
        Long authorId,
        String authorDisplayName,
        String text,
        Instant createdAt) {

    public static ScoreCommentDto from(ScoreComment comment) {
        return new ScoreCommentDto(comment.getId(), comment.getScore().getId(), comment.getAuthor().getId(),
                comment.getAuthor().getDisplayName(), comment.getText(), comment.getCreatedAt());
    }
}
