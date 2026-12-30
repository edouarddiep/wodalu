package com.wodalu.program.dto;

import com.wodalu.program.ProgramDay;
import com.wodalu.program.ProgramDayStatus;

import java.time.LocalDate;
import java.util.List;

public record ProgramDayDto(Long id, LocalDate date, ProgramDayStatus status, String coachNote,
                             List<BlockDto> blocks) {

    public static ProgramDayDto from(ProgramDay day) {
        return new ProgramDayDto(day.getId(), day.getDate(), day.getStatus(), day.getCoachNote(),
                day.getBlocks().stream().map(BlockDto::from).toList());
    }

    public static ProgramDayDto empty(LocalDate date) {
        return new ProgramDayDto(null, date, null, null, List.of());
    }
}
