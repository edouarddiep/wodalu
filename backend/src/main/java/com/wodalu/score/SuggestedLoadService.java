package com.wodalu.score;

import com.wodalu.movement.Complex;
import com.wodalu.movement.ComplexPart;
import com.wodalu.movement.Movement;
import com.wodalu.user.AppUser;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/**
 * Règles 5 à 8 : charge conseillée. Un repère, jamais une valeur inventée —
 * sans historique, on renvoie SuggestedLoadResult.none().
 */
@Service
public class SuggestedLoadService {

    private static final BigDecimal ROUNDING_STEP_KG = BigDecimal.valueOf(2.5);
    private static final int MAX_ESTIMATION_REPS = 10;

    private final LiftRecordRepository liftRecordRepository;

    public SuggestedLoadService(LiftRecordRepository liftRecordRepository) {
        this.liftRecordRepository = liftRecordRepository;
    }

    public SuggestedLoadResult forMovement(AppUser user, Movement movement, int targetReps, BigDecimal percent) {
        List<LiftRecord> records = liftRecordRepository.findAllByUserAndMovementOrderByPerformedOnDesc(user, movement);
        return forMovementRecords(records, targetReps, percent);
    }

    private SuggestedLoadResult forMovementRecords(List<LiftRecord> records, int targetReps, BigDecimal percent) {
        if (records.isEmpty()) {
            return SuggestedLoadResult.none();
        }
        LiftRecord lastPerformance = records.get(0);
        Optional<OneRmReference> reference = bestOneRmReference(records);
        if (reference.isEmpty()) {
            return new SuggestedLoadResult(null, false, null, null, null, lastPerformance.getLoadKg(),
                    lastPerformance.getPerformedOn());
        }
        OneRmReference ref = reference.get();
        double suggested = percent != null
                ? ref.oneRm() * percent.doubleValue() / 100.0
                : (targetReps == 1 ? ref.oneRm() : ref.oneRm() / (1 + targetReps / 30.0));
        return new SuggestedLoadResult(
                roundToStep(suggested),
                false,
                ref.source().getLoadKg(),
                ref.source().getReps(),
                ref.source().getPerformedOn(),
                lastPerformance.getLoadKg(),
                lastPerformance.getPerformedOn());
    }

    public SuggestedLoadResult forComplex(AppUser user, Complex complex, BigDecimal percent) {
        List<LiftRecord> complexRecords = liftRecordRepository.findAllByUserAndComplexOrderByPerformedOnDesc(user, complex);
        if (!complexRecords.isEmpty()) {
            LiftRecord best = complexRecords.stream()
                    .max(Comparator.comparing(LiftRecord::getLoadKg))
                    .orElseThrow();
            LiftRecord lastPerformance = complexRecords.get(0);
            double multiplier = percent != null ? percent.doubleValue() / 100.0 : 1.0;
            double suggested = best.getLoadKg().doubleValue() * multiplier;
            return new SuggestedLoadResult(
                    roundToStep(suggested),
                    false,
                    best.getLoadKg(),
                    best.getReps(),
                    best.getPerformedOn(),
                    lastPerformance.getLoadKg(),
                    lastPerformance.getPerformedOn());
        }

        // Pas de record sur le complexe : estimation à partir de chaque mouvement.
        BigDecimal smallest = null;
        for (ComplexPart part : complex.getParts()) {
            List<LiftRecord> partRecords = liftRecordRepository
                    .findAllByUserAndMovementOrderByPerformedOnDesc(user, part.getMovement());
            if (partRecords.isEmpty()) {
                return SuggestedLoadResult.none();
            }
            Optional<OneRmReference> reference = bestOneRmReference(partRecords);
            if (reference.isEmpty()) {
                return SuggestedLoadResult.none();
            }
            double oneRm = reference.get().oneRm();
            double partSuggested = part.getReps() == 1 ? oneRm : oneRm / (1 + part.getReps() / 30.0);
            if (smallest == null || partSuggested < smallest.doubleValue()) {
                smallest = BigDecimal.valueOf(partSuggested);
            }
        }
        if (smallest == null) {
            return SuggestedLoadResult.none();
        }
        double multiplier = percent != null ? percent.doubleValue() / 100.0 : 1.0;
        return new SuggestedLoadResult(roundToStep(smallest.doubleValue() * multiplier), true, null, null, null,
                null, null);
    }

    public boolean isPersonalRecord(AppUser user, Movement movement, int reps, BigDecimal loadKg) {
        if (reps < 1 || reps > MAX_ESTIMATION_REPS) {
            return false;
        }
        List<LiftRecord> records = liftRecordRepository.findAllByUserAndMovementOrderByPerformedOnDesc(user, movement);
        double newOneRm = estimateOneRm(loadKg.doubleValue(), reps);
        var bestSoFar = records.stream()
                .filter(r -> r.getReps() >= 1 && r.getReps() <= MAX_ESTIMATION_REPS)
                .mapToDouble(r -> estimateOneRm(r.getLoadKg().doubleValue(), r.getReps()))
                .max();
        return bestSoFar.isEmpty() || newOneRm > bestSoFar.getAsDouble();
    }

    public boolean isPersonalRecord(AppUser user, Complex complex, BigDecimal loadKg) {
        List<LiftRecord> records = liftRecordRepository.findAllByUserAndComplexOrderByPerformedOnDesc(user, complex);
        return records.stream().map(LiftRecord::getLoadKg).max(Comparator.naturalOrder())
                .map(best -> loadKg.compareTo(best) > 0)
                .orElse(true);
    }

    private Optional<OneRmReference> bestOneRmReference(List<LiftRecord> records) {
        LocalDate since = LocalDate.now().minus(12, ChronoUnit.MONTHS);
        return records.stream()
                .filter(r -> !r.getPerformedOn().isBefore(since))
                .filter(r -> r.getReps() >= 1 && r.getReps() <= MAX_ESTIMATION_REPS)
                .map(r -> new OneRmReference(estimateOneRm(r.getLoadKg().doubleValue(), r.getReps()), r))
                .max(Comparator.comparingDouble(OneRmReference::oneRm));
    }

    private static double estimateOneRm(double loadKg, int reps) {
        return reps == 1 ? loadKg : loadKg * (1 + reps / 30.0);
    }

    private static BigDecimal roundToStep(double value) {
        return BigDecimal.valueOf(Math.round(value / ROUNDING_STEP_KG.doubleValue()))
                .multiply(ROUNDING_STEP_KG)
                .setScale(2, RoundingMode.HALF_UP);
    }

    private record OneRmReference(double oneRm, LiftRecord source) {
    }
}
