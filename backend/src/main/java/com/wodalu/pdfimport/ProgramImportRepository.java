package com.wodalu.pdfimport;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProgramImportRepository extends JpaRepository<ProgramImport, Long> {

    Optional<ProgramImport> findFirstByStatusOrderByCreatedAtDesc(ProgramImportStatus status);

    List<ProgramImport> findAllByStatus(ProgramImportStatus status);
}
