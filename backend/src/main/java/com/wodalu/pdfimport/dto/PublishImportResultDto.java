package com.wodalu.pdfimport.dto;

import java.time.LocalDate;
import java.util.List;

public record PublishImportResultDto(boolean published, boolean requiresConfirmation, List<LocalDate> blockedDates,
                                      List<LocalDate> replacingDates) {
}
