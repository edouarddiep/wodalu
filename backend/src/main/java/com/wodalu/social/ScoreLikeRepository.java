package com.wodalu.social;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ScoreLikeRepository extends JpaRepository<ScoreLike, Long> {

    boolean existsByScore_IdAndUser_Id(Long scoreId, Long userId);

    long countByScore_Id(Long scoreId);

    void deleteByScore_IdAndUser_Id(Long scoreId, Long userId);

    List<ScoreLike> findAllByScore_IdIn(List<Long> scoreIds);
}
