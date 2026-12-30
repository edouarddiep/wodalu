package com.wodalu.social;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ScoreCommentRepository extends JpaRepository<ScoreComment, Long> {

    List<ScoreComment> findAllByScore_IdOrderByCreatedAtAsc(Long scoreId);

    List<ScoreComment> findAllByScore_IdInOrderByCreatedAtAsc(List<Long> scoreIds);

    long countByScore_Id(Long scoreId);
}
