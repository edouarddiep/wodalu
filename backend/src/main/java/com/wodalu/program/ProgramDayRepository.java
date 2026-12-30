package com.wodalu.program;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ProgramDayRepository extends JpaRepository<ProgramDay, Long> {

    Optional<ProgramDay> findByDate(LocalDate date);

    Optional<ProgramDay> findByDateAndStatus(LocalDate date, ProgramDayStatus status);

    List<ProgramDay> findAllByDateBetween(LocalDate start, LocalDate end);
}
