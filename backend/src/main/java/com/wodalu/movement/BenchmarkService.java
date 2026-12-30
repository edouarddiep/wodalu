package com.wodalu.movement;

import com.wodalu.movement.dto.SaveBenchmarkRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class BenchmarkService {

    private final BenchmarkRepository benchmarkRepository;

    public BenchmarkService(BenchmarkRepository benchmarkRepository) {
        this.benchmarkRepository = benchmarkRepository;
    }

    public Page<Benchmark> list(BenchmarkCategory category, Pageable pageable) {
        return category == null
                ? benchmarkRepository.findAllByOrderByName(pageable)
                : benchmarkRepository.findAllByCategoryOrderByName(category, pageable);
    }

    public Benchmark get(Long id) {
        return benchmarkRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Benchmark introuvable"));
    }

    @Transactional
    public Benchmark create(SaveBenchmarkRequest request) {
        if (benchmarkRepository.existsByNameIgnoreCase(request.name())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce benchmark existe déjà");
        }
        Benchmark benchmark = new Benchmark(request.name(), request.category(), request.description(),
                request.scoreType(), request.timeCapSeconds());
        return benchmarkRepository.save(benchmark);
    }

    @Transactional
    public Benchmark update(Long id, SaveBenchmarkRequest request) {
        Benchmark benchmark = get(id);
        benchmark.setName(request.name());
        benchmark.setCategory(request.category());
        benchmark.setDescription(request.description());
        benchmark.setScoreType(request.scoreType());
        benchmark.setTimeCapSeconds(request.timeCapSeconds());
        return benchmark;
    }
}
