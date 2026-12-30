package com.wodalu.score;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Règle 7 : charge conseillée, record source et sa date, dernière performance.
 * Tous les champs peuvent être null : sans historique, on affiche "pas encore de
 * référence", on n'invente jamais une valeur.
 */
public record SuggestedLoadResult(
        BigDecimal suggestedLoadKg,
        boolean estimated,
        BigDecimal sourceRecordLoadKg,
        Integer sourceRecordReps,
        LocalDate sourceRecordDate,
        BigDecimal lastPerformanceLoadKg,
        LocalDate lastPerformanceDate) {

    public static SuggestedLoadResult none() {
        return new SuggestedLoadResult(null, false, null, null, null, null, null);
    }
}
