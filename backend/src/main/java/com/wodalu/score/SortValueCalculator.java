package com.wodalu.score;

import com.wodalu.movement.ScoreType;
import com.wodalu.program.Block;
import com.wodalu.program.BlockItem;
import org.springframework.stereotype.Component;

import java.util.Comparator;

/**
 * Règle 2 : calcule sort_value côté serveur, jamais envoyé par le client.
 * RX_PLUS/RX/SCALED et les ex aequo sont gérés au niveau du classement, pas ici.
 */
@Component
public class SortValueCalculator {

    private static final long FOR_TIME_BASE = 10_000_000L;

    public long compute(ScoreType scoreType, Score score, Block block) {
        return switch (scoreType) {
            case FOR_TIME -> score.isCapped() ? orZero(score.getReps()) : FOR_TIME_BASE - orZero(score.getTimeSeconds());
            case AMRAP -> orZero(score.getRounds()) * 10_000L + orZero(score.getReps());
            case LOAD -> heaviestSuccessfulSetGrams(score, block);
            case REPS, CALORIES, COMPLETION, INTERVAL_REPS, INTERVAL_CAL -> orZero(score.getReps());
            case NONE -> 0L;
        };
    }

    private long heaviestSuccessfulSetGrams(Score score, Block block) {
        BlockItem firstItem = block.getItems().stream()
                .min(Comparator.comparingInt(BlockItem::getPosition))
                .orElse(null);
        if (firstItem == null) {
            return 0L;
        }
        return score.getScoreSets().stream()
                .filter(ScoreSet::isSuccess)
                .filter(set -> set.getBlockItem().getId().equals(firstItem.getId()))
                .map(ScoreSet::getLoadKg)
                .filter(load -> load != null)
                .max(Comparator.naturalOrder())
                .map(load -> load.movePointRight(3).longValue())
                .orElse(0L);
    }

    private static long orZero(Integer value) {
        return value != null ? value : 0L;
    }
}
