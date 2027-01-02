package com.wodalu.score.dto;

import com.wodalu.program.BlockFormat;
import com.wodalu.score.Level;
import com.wodalu.score.Score;
import com.wodalu.score.ScoreInterval;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record ScoreDto(
        Long id,
        Long userId,
        String userDisplayName,
        Long blockId,
        Long benchmarkId,
        String customTitle,
        BlockFormat customFormat,
        LocalDate performedOn,
        Level level,
        Integer timeSeconds,
        boolean capped,
        Integer rounds,
        Integer reps,
        BigDecimal loadKg,
        String note,
        long sortValue,
        boolean personalRecord,
        String photoUrl,
        String prescriptionSnapshot,
        List<ScoreIntervalDto> intervals,
        List<SubstitutionDto> substitutions,
        List<ScoreSetDto> sets) {

    public record ScoreIntervalDto(int roundNumber, int value) {

        public static ScoreIntervalDto from(ScoreInterval interval) {
            return new ScoreIntervalDto(interval.getRoundNumber(), interval.getValue());
        }
    }

    public record ScoreSetDto(Long blockItemId, int setNumber, int reps, BigDecimal loadKg) {

        public static ScoreSetDto from(com.wodalu.score.ScoreSet set) {
            return new ScoreSetDto(set.getBlockItem().getId(), set.getSetNumber(), set.getReps(), set.getLoadKg());
        }
    }

    public static ScoreDto from(Score score, boolean personalRecord) {
        return new ScoreDto(
                score.getId(),
                score.getUser().getId(),
                score.getUser().getDisplayName(),
                score.getBlock() != null ? score.getBlock().getId() : null,
                score.getBenchmark() != null ? score.getBenchmark().getId() : null,
                score.getCustomTitle(),
                score.getCustomFormat(),
                score.getPerformedOn(),
                score.getLevel(),
                score.getTimeSeconds(),
                score.isCapped(),
                score.getRounds(),
                score.getReps(),
                score.getLoadKg(),
                score.getNote(),
                score.getSortValue(),
                personalRecord,
                score.getPhotoUrl(),
                score.getPrescriptionSnapshot(),
                score.getScoreIntervals().stream().map(ScoreIntervalDto::from).toList(),
                score.getSubstitutions().stream().map(SubstitutionDto::from).toList(),
                score.getScoreSets().stream().map(ScoreSetDto::from).toList());
    }
}
