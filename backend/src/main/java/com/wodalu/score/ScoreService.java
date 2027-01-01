package com.wodalu.score;

import com.wodalu.movement.Benchmark;
import com.wodalu.movement.Movement;
import com.wodalu.movement.MovementRepository;
import com.wodalu.movement.ScoreType;
import com.wodalu.program.Block;
import com.wodalu.program.BlockItem;
import com.wodalu.program.BlockType;
import com.wodalu.program.BlockRepository;
import com.wodalu.score.dto.LeaderboardEntryDto;
import com.wodalu.score.dto.SaveBenchmarkScoreRequest;
import com.wodalu.score.dto.SaveCustomScoreRequest;
import com.wodalu.score.dto.SaveScoreRequest;
import com.wodalu.score.dto.ScoreDto;
import com.wodalu.score.dto.SubstitutionRequest;
import com.wodalu.user.AppUser;
import com.wodalu.user.MemberBlockRepository;
import com.wodalu.user.Sex;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ScoreService {

    private static final Map<Level, Integer> LEVEL_RANK = Map.of(Level.RX_PLUS, 0, Level.RX, 1, Level.SCALED, 2);

    private final ScoreRepository scoreRepository;
    private final BlockRepository blockRepository;
    private final MovementRepository movementRepository;
    private final SortValueCalculator sortValueCalculator;
    private final LiftRecordService liftRecordService;
    private final SuggestedLoadService suggestedLoadService;
    private final MemberBlockRepository memberBlockRepository;

    public ScoreService(ScoreRepository scoreRepository, BlockRepository blockRepository,
                         MovementRepository movementRepository, SortValueCalculator sortValueCalculator,
                         LiftRecordService liftRecordService, SuggestedLoadService suggestedLoadService,
                         MemberBlockRepository memberBlockRepository) {
        this.scoreRepository = scoreRepository;
        this.blockRepository = blockRepository;
        this.movementRepository = movementRepository;
        this.sortValueCalculator = sortValueCalculator;
        this.liftRecordService = liftRecordService;
        this.suggestedLoadService = suggestedLoadService;
        this.memberBlockRepository = memberBlockRepository;
    }

    @Transactional
    public ScoreDto saveForBlock(Long blockId, AppUser user, SaveScoreRequest request) {
        Block block = blockRepository.findById(blockId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Bloc introuvable"));
        if (block.getType() == BlockType.WARMUP || block.getType() == BlockType.FINISHER) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Un Warm-up ou un Finisher n'accepte aucun score");
        }

        Score score = scoreRepository.findByBlockIdAndUser(blockId, user)
                .orElseGet(() -> new Score(user, block, block.getBenchmark(), request.performedOn(), request.level()));

        score.setPerformedOn(request.performedOn());
        score.setLevel(request.level());
        score.setTimeSeconds(request.timeSeconds());
        score.setCapped(request.capped());
        score.setRounds(request.rounds());
        score.setLoadKg(request.loadKg());
        score.setNote(request.note());
        score.setBenchmark(block.getBenchmark());
        score.setPrescriptionSnapshot(buildPrescriptionSnapshot(block));

        liftRecordService.deleteForScore(score.getId());

        List<ScoreSet> newSets = buildScoreSets(block, request.sets());
        score.replaceScoreSets(newSets);
        List<ScoreSubstitution> newSubstitutions = buildSubstitutions(request.substitutions(), block);
        score.replaceSubstitutions(newSubstitutions);

        List<ScoreInterval> newIntervals = buildScoreIntervals(block.getScoreType(), request.intervals());
        score.replaceScoreIntervals(newIntervals);
        score.setReps(isIntervalType(block.getScoreType())
                ? Integer.valueOf(newIntervals.stream().mapToInt(ScoreInterval::getValue).sum())
                : request.reps());

        boolean personalRecord = detectPersonalRecords(user, newSets, newSubstitutions);

        score.setSortValue(sortValueCalculator.compute(block.getScoreType(), score, block));
        Score saved = scoreRepository.save(score);
        scoreRepository.flush();

        liftRecordService.createFromScoreSets(user, saved.getScoreSets(), saved.getSubstitutions(), request.performedOn());

        return ScoreDto.from(saved, personalRecord);
    }

    @Transactional(readOnly = true)
    public ScoreDto getMineForBlock(Long blockId, AppUser user) {
        return scoreRepository.findByBlockIdAndUser(blockId, user)
                .map(score -> ScoreDto.from(score, false))
                .orElse(null);
    }

    @Transactional(readOnly = true)
    public List<LeaderboardEntryDto> leaderboardForBlock(Long blockId, Sex sexFilter, String levelGroup,
                                                           AppUser currentUser) {
        List<Score> scores = scoreRepository.findAllByBlockIdOrderBySortValueDesc(blockId);
        return rankAndFilter(scores, sexFilter, levelGroup, currentUser);
    }

    @Transactional
    public ScoreDto saveForBenchmark(Benchmark benchmark, AppUser user, SaveBenchmarkScoreRequest request) {
        Score score = scoreRepository.findByBenchmark_IdAndUserAndPerformedOn(benchmark.getId(), user, request.performedOn())
                .orElseGet(() -> new Score(user, null, benchmark, request.performedOn(), request.level()));
        score.setLevel(request.level());
        score.setTimeSeconds(request.timeSeconds());
        score.setCapped(request.capped());
        score.setRounds(request.rounds());
        score.setReps(request.reps());
        score.setLoadKg(request.loadKg());
        score.setNote(request.note());
        score.replaceSubstitutions(buildSubstitutions(request.substitutions(), null));
        score.setSortValue(sortValueCalculator.compute(benchmark.getScoreType(), score, null));
        return ScoreDto.from(scoreRepository.save(score), false);
    }

    @Transactional
    public ScoreDto saveCustom(AppUser user, SaveCustomScoreRequest request) {
        Score score = scoreRepository.findByCustomTitleAndUserAndPerformedOn(request.title(), user, request.performedOn())
                .orElseGet(() -> new Score(user, null, null, request.performedOn(), Level.RX));
        score.setCustomTitle(request.title());
        score.setCustomFormat(request.format());
        score.setTimeSeconds(request.timeSeconds());
        score.setCapped(request.capped());
        score.setRounds(request.rounds());
        score.setReps(request.reps());
        score.setNote(request.note());
        score.setSortValue(sortValueCalculator.compute(CustomScoreTypeMapper.scoreTypeFor(request.format()), score, null));
        return ScoreDto.from(scoreRepository.save(score), false);
    }

    @Transactional(readOnly = true)
    public List<LeaderboardEntryDto> leaderboardForBenchmark(Long benchmarkId, Sex sexFilter, String levelGroup,
                                                              AppUser currentUser) {
        List<Score> scores = scoreRepository.findAllByBenchmarkIdOrderBySortValueDesc(benchmarkId);
        return rankAndFilter(scores, sexFilter, levelGroup, currentUser);
    }

    @Transactional(readOnly = true)
    public List<ScoreDto> historyForBenchmark(Long benchmarkId, AppUser user) {
        return scoreRepository.findAllByBenchmarkIdAndUserOrderByPerformedOnDesc(benchmarkId, user).stream()
                .map(score -> ScoreDto.from(score, false))
                .toList();
    }

    private List<ScoreSet> buildScoreSets(Block block, List<SaveScoreRequest.ScoreSetRequest> requests) {
        List<ScoreSet> sets = new ArrayList<>();
        if (requests == null) {
            return sets;
        }
        for (SaveScoreRequest.ScoreSetRequest r : requests) {
            BlockItem item = block.getItems().stream()
                    .filter(i -> i.getId().equals(r.blockItemId()))
                    .findFirst()
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Item introuvable dans ce bloc : " + r.blockItemId()));
            sets.add(new ScoreSet(item, r.setNumber(), r.reps(), r.loadKg(), r.success()));
        }
        return sets;
    }

    private List<ScoreInterval> buildScoreIntervals(ScoreType scoreType, List<SaveScoreRequest.ScoreIntervalRequest> requests) {
        if (!isIntervalType(scoreType) || requests == null) {
            return List.of();
        }
        return requests.stream()
                .map(r -> new ScoreInterval(r.roundNumber(), r.value()))
                .toList();
    }

    private boolean isIntervalType(ScoreType scoreType) {
        return scoreType == ScoreType.INTERVAL_REPS || scoreType == ScoreType.INTERVAL_CAL;
    }

    private String buildPrescriptionSnapshot(Block block) {
        StringBuilder snapshot = new StringBuilder(block.getTitle());
        if (block.getDescription() != null && !block.getDescription().isBlank()) {
            snapshot.append('\n').append(block.getDescription());
        }
        if (block.getBenchmark() != null) {
            snapshot.append('\n').append("Benchmark : ").append(block.getBenchmark().getName());
        }
        return snapshot.toString();
    }

    private List<ScoreSubstitution> buildSubstitutions(List<SubstitutionRequest> requests, Block block) {
        if (requests == null) {
            return List.of();
        }
        List<ScoreSubstitution> substitutions = new ArrayList<>();
        for (SubstitutionRequest r : requests) {
            Movement movement = movementRepository.findById(r.movementId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Mouvement introuvable : " + r.movementId()));
            BlockItem blockItem = null;
            if (r.blockItemId() != null) {
                if (block == null) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "blockItemId non applicable à ce type de score");
                }
                blockItem = block.getItems().stream()
                        .filter(i -> i.getId().equals(r.blockItemId()))
                        .findFirst()
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                "Item introuvable dans ce bloc : " + r.blockItemId()));
            }
            substitutions.add(new ScoreSubstitution(blockItem, movement, r.reps(), r.distanceMeters(), r.loadKg(),
                    r.note()));
        }
        return substitutions;
    }

    private boolean detectPersonalRecords(AppUser user, List<ScoreSet> sets, List<ScoreSubstitution> substitutions) {
        boolean anyPr = false;
        for (ScoreSet set : sets) {
            if (!set.isSuccess() || set.getLoadKg() == null) {
                continue;
            }
            BlockItem item = set.getBlockItem();
            Optional<ScoreSubstitution> substitution = ScoreSubstitution.find(substitutions, item);
            if (substitution.isPresent()) {
                anyPr |= suggestedLoadService.isPersonalRecord(user, substitution.get().getMovement(),
                        effectiveReps(substitution.get(), set), set.getLoadKg());
            } else if (item.getMovement() != null) {
                anyPr |= suggestedLoadService.isPersonalRecord(user, item.getMovement(), set.getReps(), set.getLoadKg());
            } else if (item.getComplex() != null) {
                anyPr |= suggestedLoadService.isPersonalRecord(user, item.getComplex(), set.getLoadKg());
            }
        }
        return anyPr;
    }

    private static int effectiveReps(ScoreSubstitution substitution, ScoreSet set) {
        return substitution.getReps() != null ? substitution.getReps() : set.getReps();
    }

    private List<LeaderboardEntryDto> rankAndFilter(List<Score> scores, Sex sexFilter, String levelGroup,
                                                      AppUser currentUser) {
        Set<Long> blockedUserIds = memberBlockRepository.findAllByBlocker_Id(currentUser.getId()).stream()
                .map(memberBlock -> memberBlock.getBlocked().getId())
                .collect(Collectors.toSet());

        List<Score> ranked = scores.stream()
                .filter(score -> !blockedUserIds.contains(score.getUser().getId()))
                .sorted(Comparator.<Score>comparingInt(s -> LEVEL_RANK.get(s.getLevel()))
                        .thenComparing(Score::getSortValue, Comparator.reverseOrder()))
                .toList();

        List<LeaderboardEntryDto> result = new ArrayList<>();
        int rank = 0;
        Score previous = null;
        for (int i = 0; i < ranked.size(); i++) {
            Score current = ranked.get(i);
            boolean sameAsPrevious = previous != null
                    && previous.getLevel() == current.getLevel()
                    && previous.getSortValue() == current.getSortValue();
            rank = sameAsPrevious ? rank : i + 1;
            previous = current;

            boolean isMe = current.getUser().getId().equals(currentUser.getId());
            boolean matchesSex = sexFilter == null || current.getUser().getSex() == sexFilter;
            boolean matchesLevel = levelGroup == null
                    || ("RX".equalsIgnoreCase(levelGroup) && current.getLevel() != Level.SCALED)
                    || ("SCALED".equalsIgnoreCase(levelGroup) && current.getLevel() == Level.SCALED);
            if ((matchesSex && matchesLevel) || isMe) {
                result.add(new LeaderboardEntryDto(rank, ScoreDto.from(current, false)));
            }
        }
        return result;
    }
}
