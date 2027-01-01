package com.wodalu.program;

import com.wodalu.movement.Benchmark;
import com.wodalu.movement.BenchmarkRepository;
import com.wodalu.movement.Complex;
import com.wodalu.movement.ComplexRepository;
import com.wodalu.movement.Movement;
import com.wodalu.movement.MovementRepository;
import com.wodalu.program.dto.DayStatusDto;
import com.wodalu.program.dto.ProgramDayDto;
import com.wodalu.program.dto.SaveProgramDayRequest;
import com.wodalu.score.ScoreRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.IntStream;

@Service
public class ProgramDayService {

    private final ProgramDayRepository programDayRepository;
    private final MovementRepository movementRepository;
    private final ComplexRepository complexRepository;
    private final BenchmarkRepository benchmarkRepository;
    private final ScoreRepository scoreRepository;

    public ProgramDayService(ProgramDayRepository programDayRepository, MovementRepository movementRepository,
                              ComplexRepository complexRepository, BenchmarkRepository benchmarkRepository,
                              ScoreRepository scoreRepository) {
        this.programDayRepository = programDayRepository;
        this.movementRepository = movementRepository;
        this.complexRepository = complexRepository;
        this.benchmarkRepository = benchmarkRepository;
        this.scoreRepository = scoreRepository;
    }

    @Transactional(readOnly = true)
    public List<DayStatusDto> weekStatus(LocalDate from, LocalDate to, Long userId) {
        List<ProgramDay> days = programDayRepository.findAllByDateBetween(from, to);
        return from.datesUntil(to.plusDays(1))
                .map(date -> {
                    ProgramDay day = days.stream().filter(d -> d.getDate().equals(date)).findFirst().orElse(null);
                    boolean published = day != null && day.getStatus() == ProgramDayStatus.PUBLISHED;
                    boolean scored = published
                            && scoreRepository.existsByBlock_ProgramDay_IdAndUser_Id(day.getId(), userId);
                    boolean draftWithContent = day != null && day.getStatus() == ProgramDayStatus.DRAFT
                            && !day.getBlocks().isEmpty();
                    return new DayStatusDto(date, published, scored, draftWithContent);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public ProgramDayDto getDto(LocalDate date, boolean coachView) {
        var day = coachView
                ? programDayRepository.findByDate(date)
                : programDayRepository.findByDateAndStatus(date, ProgramDayStatus.PUBLISHED);
        return day.map(ProgramDayDto::from).orElseGet(() -> ProgramDayDto.empty(date));
    }

    @Transactional
    public ProgramDayDto save(LocalDate date, SaveProgramDayRequest request) {
        ProgramDay day = programDayRepository.findByDate(date).orElseGet(() -> new ProgramDay(date));
        if (day.getId() == null) {
            day = programDayRepository.save(day);
        } else {
            guardAgainstOverwritingScoredDay(day);
        }
        day.setCoachNote(request.coachNote());
        clearBlocksAndFlush(day);
        day.replaceBlocks(buildBlocks(request.blocks()));
        programDayRepository.flush();
        return ProgramDayDto.from(day);
    }

    /**
     * Règle : un jour qui a déjà des scores n'est jamais écrasé. L'édition complète
     * (remplacement de tous les blocs) n'est permise que tant qu'aucun score n'existe ;
     * au-delà, seule une édition fine bloc par bloc serait sûre (hors scope actuel).
     */
    private void guardAgainstOverwritingScoredDay(ProgramDay day) {
        if (scoreRepository.existsByBlock_ProgramDay_Id(day.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Ce jour a déjà des scores enregistrés, sa programmation ne peut plus être remplacée entièrement");
        }
    }

    /**
     * orphanRemoval + contrainte unique sur la position : si on ajoute les nouveaux
     * blocs avant que Hibernate ait supprimé les anciens, l'insertion entre en
     * conflit avec eux sur (program_day_id, position). On force donc la suppression
     * à son propre flush, avant de recréer la liste.
     */
    private void clearBlocksAndFlush(ProgramDay day) {
        if (!day.getBlocks().isEmpty()) {
            day.getBlocks().clear();
            programDayRepository.flush();
        }
    }

    @Transactional
    public ProgramDayDto publish(LocalDate date) {
        ProgramDay day = programDayRepository.findByDate(date)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Aucun programme ce jour-là"));
        day.setStatus(ProgramDayStatus.PUBLISHED);
        return ProgramDayDto.from(day);
    }

    @Transactional
    public ProgramDayDto duplicateDay(LocalDate sourceDate, LocalDate targetDate) {
        return ProgramDayDto.from(duplicateDayEntity(sourceDate, targetDate));
    }

    private ProgramDay duplicateDayEntity(LocalDate sourceDate, LocalDate targetDate) {
        ProgramDay source = programDayRepository.findByDate(sourceDate)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Aucun programme à dupliquer pour cette date"));
        ProgramDay target = programDayRepository.findByDate(targetDate).orElseGet(() -> new ProgramDay(targetDate));
        if (target.getId() == null) {
            target = programDayRepository.save(target);
        } else {
            guardAgainstOverwritingScoredDay(target);
        }
        target.setCoachNote(source.getCoachNote());
        target.setStatus(ProgramDayStatus.DRAFT);
        clearBlocksAndFlush(target);
        target.replaceBlocks(copyBlocks(source.getBlocks()));
        programDayRepository.flush();
        return target;
    }

    @Transactional
    public List<ProgramDayDto> duplicateWeek(LocalDate sourceWeekStart, LocalDate targetWeekStart) {
        return IntStream.range(0, 7)
                .mapToObj(offset -> {
                    LocalDate sourceDate = sourceWeekStart.plusDays(offset);
                    LocalDate targetDate = targetWeekStart.plusDays(offset);
                    return programDayRepository.findByDate(sourceDate)
                            .map(ignored -> duplicateDayEntity(sourceDate, targetDate))
                            .orElse(null);
                })
                .filter(day -> day != null)
                .map(ProgramDayDto::from)
                .toList();
    }

    private List<Block> buildBlocks(List<SaveProgramDayRequest.BlockRequest> blockRequests) {
        List<Block> blocks = new ArrayList<>();
        int position = 1;
        for (SaveProgramDayRequest.BlockRequest br : blockRequests == null ? List.<SaveProgramDayRequest.BlockRequest>of() : blockRequests) {
            Block block = new Block(position++, br.type(), br.title(), br.description(), br.format(), br.scoreType());
            block.setIntervalSeconds(br.intervalSeconds());
            block.setRounds(br.rounds());
            block.setWorkSeconds(br.workSeconds());
            block.setRestSeconds(br.restSeconds());
            block.setTimeCapSeconds(br.timeCapSeconds());
            if (br.benchmarkId() != null) {
                block.setBenchmark(findBenchmark(br.benchmarkId()));
            }
            block.replaceItems(buildItems(br.items()));
            blocks.add(block);
        }
        return blocks;
    }

    private List<BlockItem> buildItems(List<SaveProgramDayRequest.BlockItemRequest> itemRequests) {
        List<BlockItem> items = new ArrayList<>();
        int position = 1;
        for (SaveProgramDayRequest.BlockItemRequest ir : itemRequests == null ? List.<SaveProgramDayRequest.BlockItemRequest>of() : itemRequests) {
            boolean hasMovement = ir.movementId() != null;
            boolean hasComplex = ir.complexId() != null;
            if (hasMovement == hasComplex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Un item doit référencer soit un mouvement, soit un complexe, jamais les deux");
            }
            Movement movement = hasMovement ? findMovement(ir.movementId()) : null;
            Complex complex = hasComplex ? findComplex(ir.complexId()) : null;
            BlockItem item = new BlockItem(position++, movement, complex, ir.reps(), ir.note(), ir.rxLoadA(),
                    ir.rxLoadB());
            if (ir.prescribedSets() != null) {
                item.replacePrescribedSets(ir.prescribedSets().stream()
                        .map(s -> new PrescribedSet(s.setNumber(), s.reps(), s.percent1rm()))
                        .toList());
            }
            items.add(item);
        }
        return items;
    }

    private List<Block> copyBlocks(List<Block> source) {
        List<Block> copies = new ArrayList<>();
        for (Block original : source) {
            Block copy = new Block(original.getPosition(), original.getType(), original.getTitle(),
                    original.getDescription(), original.getFormat(), original.getScoreType());
            copy.setIntervalSeconds(original.getIntervalSeconds());
            copy.setRounds(original.getRounds());
            copy.setWorkSeconds(original.getWorkSeconds());
            copy.setRestSeconds(original.getRestSeconds());
            copy.setTimeCapSeconds(original.getTimeCapSeconds());
            copy.setBenchmark(original.getBenchmark());
            copy.replaceItems(copyItems(original.getItems()));
            copies.add(copy);
        }
        return copies;
    }

    private List<BlockItem> copyItems(List<BlockItem> source) {
        List<BlockItem> copies = new ArrayList<>();
        for (BlockItem original : source) {
            BlockItem copy = new BlockItem(original.getPosition(), original.getMovement(), original.getComplex(),
                    original.getReps(), original.getNote(), original.getRxLoadA(), original.getRxLoadB());
            copy.replacePrescribedSets(original.getPrescribedSets().stream()
                    .map(s -> new PrescribedSet(s.getSetNumber(), s.getReps(), s.getPercent1rm()))
                    .toList());
            copies.add(copy);
        }
        return copies;
    }

    private Movement findMovement(Long id) {
        return movementRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mouvement introuvable : " + id));
    }

    private Complex findComplex(Long id) {
        return complexRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Complexe introuvable : " + id));
    }

    private Benchmark findBenchmark(Long id) {
        return benchmarkRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Benchmark introuvable : " + id));
    }
}
