package com.wodalu.pdfimport.dto;

import com.wodalu.movement.ScoreType;
import com.wodalu.program.BlockFormat;
import com.wodalu.program.BlockType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record PdfImportPreviewDto(List<ImportedDayDto> days) {

    public record ImportedDayDto(LocalDate date, List<ImportedBlockDto> blocks) {
    }

    public record ImportedBlockDto(
            BlockType type,
            String title,
            String description,
            BlockFormat format,
            ScoreType scoreType,
            Integer timeCapSeconds,
            Long benchmarkId,
            String benchmarkName,
            List<ImportedItemDto> items,
            String sourceText,
            Integer page,
            List<String> ambiguities) {
    }

    public record ImportedItemDto(
            Long movementId,
            String movementName,
            String movementNameRaw,
            Integer reps,
            BigDecimal rxLoadM,
            BigDecimal rxLoadF,
            List<ImportedSetDto> prescribedSets) {
    }

    public record ImportedSetDto(int setNumber, int reps, BigDecimal percent1rm) {
    }
}
