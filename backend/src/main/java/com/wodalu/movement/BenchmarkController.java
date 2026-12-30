package com.wodalu.movement;

import com.wodalu.movement.dto.BenchmarkDto;
import com.wodalu.movement.dto.SaveBenchmarkRequest;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/benchmarks")
public class BenchmarkController {

    private final BenchmarkService benchmarkService;
    private final BenchmarkRepository benchmarkRepository;

    public BenchmarkController(BenchmarkService benchmarkService, BenchmarkRepository benchmarkRepository) {
        this.benchmarkService = benchmarkService;
        this.benchmarkRepository = benchmarkRepository;
    }

    @GetMapping
    public Page<BenchmarkDto> list(@RequestParam(required = false) BenchmarkCategory category, Pageable pageable) {
        return benchmarkService.list(category, pageable).map(BenchmarkDto::from);
    }

    @GetMapping("/{id}")
    public BenchmarkDto get(@PathVariable Long id) {
        return BenchmarkDto.from(benchmarkService.get(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    @ResponseStatus(HttpStatus.CREATED)
    public BenchmarkDto create(@Valid @RequestBody SaveBenchmarkRequest request) {
        return BenchmarkDto.from(benchmarkService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public BenchmarkDto update(@PathVariable Long id, @Valid @RequestBody SaveBenchmarkRequest request) {
        return BenchmarkDto.from(benchmarkService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        benchmarkRepository.deleteById(id);
    }
}
