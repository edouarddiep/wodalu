package com.wodalu.pdfimport.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record SaveProgramImportRequest(@NotEmpty @Valid List<ImportDraftDay> days) {
}
