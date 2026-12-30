package com.wodalu.score;

import com.wodalu.program.BlockItem;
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
@Table(name = "score_set")
public class ScoreSet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "score_id")
    private Score score;

    @ManyToOne(optional = false)
    @JoinColumn(name = "block_item_id", nullable = false)
    private BlockItem blockItem;

    @Column(name = "set_number", nullable = false)
    private int setNumber;

    @Column(nullable = false)
    private int reps;

    @Column(name = "load_kg", precision = 6, scale = 2)
    private BigDecimal loadKg;

    @Column(nullable = false)
    private boolean success;

    protected ScoreSet() {
    }

    public ScoreSet(BlockItem blockItem, int setNumber, int reps, BigDecimal loadKg, boolean success) {
        this.blockItem = blockItem;
        this.setNumber = setNumber;
        this.reps = reps;
        this.loadKg = loadKg;
        this.success = success;
    }

    void setScore(Score score) {
        this.score = score;
    }

    public Long getId() {
        return id;
    }

    public BlockItem getBlockItem() {
        return blockItem;
    }

    public int getSetNumber() {
        return setNumber;
    }

    public int getReps() {
        return reps;
    }

    public BigDecimal getLoadKg() {
        return loadKg;
    }

    public boolean isSuccess() {
        return success;
    }
}
