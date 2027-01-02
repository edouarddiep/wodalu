package com.wodalu.score;

import com.wodalu.score.dto.BenchmarkResultDto;
import com.wodalu.score.dto.ComplexRecordGroupDto;
import com.wodalu.score.dto.MovementRecordGroupDto;
import com.wodalu.score.dto.PublicProfileDto;
import com.wodalu.score.dto.RepRecordDto;
import com.wodalu.score.dto.ScoreDto;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class PublicProfileService {

    private final AppUserRepository appUserRepository;
    private final LiftRecordRepository liftRecordRepository;
    private final ScoreRepository scoreRepository;

    public PublicProfileService(AppUserRepository appUserRepository, LiftRecordRepository liftRecordRepository,
                                 ScoreRepository scoreRepository) {
        this.appUserRepository = appUserRepository;
        this.liftRecordRepository = liftRecordRepository;
        this.scoreRepository = scoreRepository;
    }

    @Transactional(readOnly = true)
    public PublicProfileDto get(Long userId) {
        AppUser user = appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));

        List<LiftRecord> records = liftRecordRepository.findAllByUser_IdAndMovementIsNotNull(userId);
        Map<Long, List<LiftRecord>> byMovement = records.stream()
                .collect(Collectors.groupingBy(r -> r.getMovement().getId(), LinkedHashMap::new, Collectors.toList()));

        List<MovementRecordGroupDto> recordGroups = byMovement.values().stream()
                .map(this::toMovementGroup)
                .sorted(Comparator.comparing(MovementRecordGroupDto::movementName))
                .toList();

        List<LiftRecord> complexRecordsRaw = liftRecordRepository.findAllByUser_IdAndComplexIsNotNull(userId);
        Map<Long, List<LiftRecord>> byComplex = complexRecordsRaw.stream()
                .collect(Collectors.groupingBy(r -> r.getComplex().getId(), LinkedHashMap::new, Collectors.toList()));

        List<ComplexRecordGroupDto> complexGroups = byComplex.values().stream()
                .map(this::toComplexGroup)
                .sorted(Comparator.comparing(ComplexRecordGroupDto::complexName))
                .toList();

        List<BenchmarkResultDto> benchmarks = scoreRepository
                .findAllByUser_IdAndBenchmarkIsNotNullOrderByPerformedOnDesc(userId)
                .stream()
                .collect(Collectors.toMap(s -> s.getBenchmark().getId(), s -> s, (a, b) -> a, LinkedHashMap::new))
                .values().stream()
                .map(s -> new BenchmarkResultDto(s.getBenchmark().getId(), s.getBenchmark().getName(),
                        s.getBenchmark().getScoreType(), ScoreDto.from(s, false)))
                .toList();

        List<ScoreDto> customScores = scoreRepository
                .findAllByUser_IdAndCustomTitleIsNotNullOrderByPerformedOnDesc(userId)
                .stream()
                .collect(Collectors.toMap(Score::getCustomTitle, s -> s, (a, b) -> a, LinkedHashMap::new))
                .values().stream()
                .map(s -> ScoreDto.from(s, false))
                .toList();

        return new PublicProfileDto(user.getId(), user.getDisplayName(), user.getAvatarUrl(), recordGroups,
                complexGroups, benchmarks, customScores);
    }

    private MovementRecordGroupDto toMovementGroup(List<LiftRecord> records) {
        Map<Integer, LiftRecord> bestByReps = new LinkedHashMap<>();
        for (LiftRecord record : records) {
            LiftRecord current = bestByReps.get(record.getReps());
            if (current == null || record.getLoadKg().compareTo(current.getLoadKg()) > 0) {
                bestByReps.put(record.getReps(), record);
            }
        }
        List<RepRecordDto> reps = bestByReps.values().stream()
                .sorted(Comparator.comparingInt(LiftRecord::getReps))
                .map(r -> new RepRecordDto(r.getReps(), r.getLoadKg(), r.getPerformedOn()))
                .toList();
        LiftRecord any = records.get(0);
        return new MovementRecordGroupDto(any.getMovement().getId(), any.getMovement().getName(), reps);
    }

    private ComplexRecordGroupDto toComplexGroup(List<LiftRecord> records) {
        Map<Integer, LiftRecord> bestByReps = new LinkedHashMap<>();
        for (LiftRecord record : records) {
            LiftRecord current = bestByReps.get(record.getReps());
            if (current == null || record.getLoadKg().compareTo(current.getLoadKg()) > 0) {
                bestByReps.put(record.getReps(), record);
            }
        }
        List<RepRecordDto> reps = bestByReps.values().stream()
                .sorted(Comparator.comparingInt(LiftRecord::getReps))
                .map(r -> new RepRecordDto(r.getReps(), r.getLoadKg(), r.getPerformedOn()))
                .toList();
        LiftRecord any = records.get(0);
        return new ComplexRecordGroupDto(any.getComplex().getId(), any.getComplex().getName(), reps);
    }
}
