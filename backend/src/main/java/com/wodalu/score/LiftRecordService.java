package com.wodalu.score;

import com.wodalu.movement.Complex;
import com.wodalu.movement.Movement;
import com.wodalu.program.BlockItem;
import com.wodalu.user.AppUser;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

/**
 * Règle 3 : chaque série réussie d'un item chargé alimente lift_record.
 */
@Service
public class LiftRecordService {

    private final LiftRecordRepository liftRecordRepository;

    public LiftRecordService(LiftRecordRepository liftRecordRepository) {
        this.liftRecordRepository = liftRecordRepository;
    }

    public void createFromScoreSets(AppUser user, List<ScoreSet> scoreSets, LocalDate performedOn) {
        for (ScoreSet set : scoreSets) {
            if (!set.isSuccess() || set.getLoadKg() == null) {
                continue;
            }
            BlockItem item = set.getBlockItem();
            Movement movement = item.getMovement();
            Complex complex = item.getComplex();
            liftRecordRepository.save(
                    new LiftRecord(user, movement, complex, set.getReps(), set.getLoadKg(), performedOn, set));
        }
    }
}
