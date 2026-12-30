package com.wodalu.program;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "program_day")
public class ProgramDay {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private LocalDate date;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ProgramDayStatus status = ProgramDayStatus.DRAFT;

    @Column(name = "coach_note", columnDefinition = "text")
    private String coachNote;

    @OneToMany(mappedBy = "programDay", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("position asc")
    private List<Block> blocks = new ArrayList<>();

    protected ProgramDay() {
    }

    public ProgramDay(LocalDate date) {
        this.date = date;
    }

    public Long getId() {
        return id;
    }

    public LocalDate getDate() {
        return date;
    }

    public ProgramDayStatus getStatus() {
        return status;
    }

    public void setStatus(ProgramDayStatus status) {
        this.status = status;
    }

    public String getCoachNote() {
        return coachNote;
    }

    public void setCoachNote(String coachNote) {
        this.coachNote = coachNote;
    }

    public List<Block> getBlocks() {
        return blocks;
    }

    public void replaceBlocks(List<Block> newBlocks) {
        blocks.clear();
        newBlocks.forEach(block -> {
            block.setProgramDay(this);
            blocks.add(block);
        });
    }
}
