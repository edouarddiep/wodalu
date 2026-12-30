package com.wodalu.planning;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

public interface ClassSlotRepository extends JpaRepository<ClassSlot, Long> {

    Optional<ClassSlot> findByDateAndStartTime(LocalDate date, LocalTime startTime);

    List<ClassSlot> findAllByDateBetweenOrderByDateAscStartTimeAsc(LocalDate from, LocalDate to);

    boolean existsByTemplateId(Long templateId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from ClassSlot s where s.id = :id")
    Optional<ClassSlot> findWithLockById(@Param("id") Long id);
}
