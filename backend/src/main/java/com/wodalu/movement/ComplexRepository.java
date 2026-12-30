package com.wodalu.movement;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ComplexRepository extends JpaRepository<Complex, Long> {

    @Override
    @EntityGraph(attributePaths = {"parts", "parts.movement"})
    Optional<Complex> findById(Long id);

    @EntityGraph(attributePaths = {"parts", "parts.movement"})
    Optional<Complex> findBySignature(String signature);

    @EntityGraph(attributePaths = {"parts", "parts.movement"})
    Page<Complex> findAllByOrderByName(Pageable pageable);
}
