package com.wodalu.movement;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BenchmarkRepository extends JpaRepository<Benchmark, Long> {

    boolean existsByNameIgnoreCase(String name);

    Optional<Benchmark> findByNameIgnoreCase(String name);

    Page<Benchmark> findAllByCategoryOrderByName(BenchmarkCategory category, Pageable pageable);

    Page<Benchmark> findAllByOrderByName(Pageable pageable);
}
