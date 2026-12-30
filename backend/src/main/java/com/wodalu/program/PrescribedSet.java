package com.wodalu.program;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;

@Entity
@Table(name = "prescribed_set")
public class PrescribedSet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "block_item_id")
    private BlockItem blockItem;

    @Column(name = "set_number", nullable = false)
    private int setNumber;

    @Column(nullable = false)
    private int reps;

    @Column(name = "percent_1rm", precision = 5, scale = 2)
    private BigDecimal percent1rm;

    protected PrescribedSet() {
    }

    public PrescribedSet(int setNumber, int reps, BigDecimal percent1rm) {
        this.setNumber = setNumber;
        this.reps = reps;
        this.percent1rm = percent1rm;
    }

    void setBlockItem(BlockItem blockItem) {
        this.blockItem = blockItem;
    }

    public Long getId() {
        return id;
    }

    public int getSetNumber() {
        return setNumber;
    }

    public int getReps() {
        return reps;
    }

    public BigDecimal getPercent1rm() {
        return percent1rm;
    }
}
