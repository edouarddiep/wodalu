package com.wodalu.score;

import com.wodalu.movement.ScoreType;
import com.wodalu.program.BlockFormat;

public final class CustomScoreTypeMapper {

    private CustomScoreTypeMapper() {
    }

    public static ScoreType scoreTypeFor(BlockFormat format) {
        return switch (format) {
            case FOR_TIME -> ScoreType.FOR_TIME;
            case AMRAP -> ScoreType.AMRAP;
            case EMOM, TABATA, FREE -> ScoreType.REPS;
        };
    }
}
