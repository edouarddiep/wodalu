package com.wodalu.pdfimport.dto;

import java.time.Instant;
import java.util.List;

public record ProgramImportDto(Long id, String status, List<ImportDraftDay> days, Instant updatedAt) {
}
