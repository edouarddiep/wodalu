package com.wodalu.program;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BlockRepository extends JpaRepository<Block, Long> {

    @Override
    @EntityGraph(attributePaths = {"items", "items.movement", "items.complex", "benchmark"})
    Optional<Block> findById(Long id);
}
