package com.wodalu.program.dto;

import com.wodalu.program.PrescribedSet;

import java.math.BigDecimal;

public record PrescribedSetDto(int setNumber, int reps, BigDecimal percent1rm) {

    public static PrescribedSetDto from(PrescribedSet set) {
        return new PrescribedSetDto(set.getSetNumber(), set.getReps(), set.getPercent1rm());
    }
}
