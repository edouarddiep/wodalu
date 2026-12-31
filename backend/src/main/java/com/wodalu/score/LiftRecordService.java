package com.wodalu.score;

import com.wodalu.movement.Complex;
import com.wodalu.movement.Movement;
import com.wodalu.program.BlockItem;
import com.wodalu.user.AppUser;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Règle 3 : chaque série réussie d'un item chargé alimente lift_record. Si le
 * mouvement a été substitué, c'est le mouvement réellement effectué qui est
 * crédité, jamais le mouvement prescrit.
 */
@Service
public class LiftRecordService {

    private final LiftRecordRepository liftRecordRepository;

    public LiftRecordService(LiftRecordRepository liftRecordRepository) {
        this.liftRecordRepository = liftRecordRepository;
    }

    /**
     * Retire les lift_record d'une précédente soumission avant d'en recréer de
     * nouveaux : une correction de charge ne doit jamais laisser une ancienne
     * tentative fausser le RM, et le score_set qu'elle référence va être
     * supprimé par orphanRemoval au prochain remplacement des séries.
     */
    public void deleteForScore(Long scoreId) {
        if (scoreId != null) {
            liftRecordRepository.deleteAllByScoreSet_Score_Id(scoreId);
        }
    }

    public void createFromScoreSets(AppUser user, List<ScoreSet> scoreSets, List<ScoreSubstitution> substitutions,
                                     LocalDate performedOn) {
        for (ScoreSet set : scoreSets) {
            if (!set.isSuccess() || set.getLoadKg() == null) {
                continue;
            }
            BlockItem item = set.getBlockItem();
            Optional<ScoreSubstitution> substitution = substitutionFor(substitutions, item);

            Movement movement = substitution.map(ScoreSubstitution::getMovement).orElseGet(item::getMovement);
            Complex complex = substitution.isPresent() ? null : item.getComplex();
            int reps = substitution.map(ScoreSubstitution::getReps).orElse(set.getReps());

            liftRecordRepository.save(new LiftRecord(user, movement, complex, reps, set.getLoadKg(), performedOn, set));
        }
    }

    private static Optional<ScoreSubstitution> substitutionFor(List<ScoreSubstitution> substitutions, BlockItem item) {
        return substitutions.stream()
                .filter(s -> s.getBlockItem() != null && s.getBlockItem().getId().equals(item.getId()))
                .findFirst();
    }
}
