package com.wodalu.pdfimport.dto;

import com.wodalu.program.dto.SaveProgramDayRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public record ImportDraftDay(@NotNull LocalDate date, String coachNote,
                              @Valid List<SaveProgramDayRequest.BlockRequest> blocks) {
}
