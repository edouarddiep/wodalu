package com.wodalu.score;

import com.wodalu.movement.Benchmark;
import com.wodalu.movement.BenchmarkRepository;
import com.wodalu.score.dto.LeaderboardEntryDto;
import com.wodalu.score.dto.SaveBenchmarkScoreRequest;
import com.wodalu.score.dto.ScoreDto;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import com.wodalu.user.Sex;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/benchmarks/{benchmarkId}")
public class BenchmarkScoreController {

    private final ScoreService scoreService;
    private final BenchmarkRepository benchmarkRepository;
    private final AppUserRepository appUserRepository;

    public BenchmarkScoreController(ScoreService scoreService, BenchmarkRepository benchmarkRepository,
                                     AppUserRepository appUserRepository) {
        this.scoreService = scoreService;
        this.benchmarkRepository = benchmarkRepository;
        this.appUserRepository = appUserRepository;
    }

    @PostMapping("/scores")
    @ResponseStatus(HttpStatus.CREATED)
    public ScoreDto save(@PathVariable Long benchmarkId, @Valid @RequestBody SaveBenchmarkScoreRequest request,
                          Authentication authentication) {
        Benchmark benchmark = findBenchmark(benchmarkId);
        return scoreService.saveForBenchmark(benchmark, currentUser(authentication), request);
    }

    @GetMapping("/history")
    public List<ScoreDto> history(@PathVariable Long benchmarkId, Authentication authentication) {
        return scoreService.historyForBenchmark(benchmarkId, currentUser(authentication));
    }

    @GetMapping("/leaderboard")
    public List<LeaderboardEntryDto> leaderboard(@PathVariable Long benchmarkId,
                                                  @RequestParam(required = false) Sex sex,
                                                  @RequestParam(required = false) String levelGroup,
                                                  Authentication authentication) {
        return scoreService.leaderboardForBenchmark(benchmarkId, sex, levelGroup, currentUser(authentication));
    }

    private Benchmark findBenchmark(Long id) {
        return benchmarkRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Benchmark introuvable"));
    }

    private AppUser currentUser(Authentication authentication) {
        Long userId = Long.valueOf(authentication.getName());
        return appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }
}
