package com.wodalu.score;

import com.wodalu.movement.Complex;
import com.wodalu.movement.Movement;
import com.wodalu.user.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LiftRecordRepository extends JpaRepository<LiftRecord, Long> {

    List<LiftRecord> findAllByUserAndMovementOrderByPerformedOnDesc(AppUser user, Movement movement);

    List<LiftRecord> findAllByUserAndComplexOrderByPerformedOnDesc(AppUser user, Complex complex);

    List<LiftRecord> findAllByUser_IdAndMovementIsNotNull(Long userId);

    List<LiftRecord> findAllByUser_IdAndComplexIsNotNull(Long userId);

    void deleteAllByScoreSet_Score_Id(Long scoreId);
}
