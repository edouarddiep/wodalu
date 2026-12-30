package com.wodalu.planning;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ClassTemplateRepository extends JpaRepository<ClassTemplate, Long> {

    List<ClassTemplate> findAllByActiveTrueOrderByDayOfWeekAscStartTimeAsc();

    List<ClassTemplate> findAllByOrderByDayOfWeekAscStartTimeAsc();
}
