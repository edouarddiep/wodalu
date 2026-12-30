package com.wodalu.score;

import com.wodalu.movement.Complex;
import com.wodalu.movement.Movement;
import com.wodalu.user.AppUser;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "lift_record")
public class LiftRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @ManyToOne
    @JoinColumn(name = "movement_id")
    private Movement movement;

    @ManyToOne
    @JoinColumn(name = "complex_id")
    private Complex complex;

    @Column(nullable = false)
    private int reps;

    @Column(name = "load_kg", nullable = false, precision = 6, scale = 2)
    private BigDecimal loadKg;

    @Column(name = "performed_on", nullable = false)
    private LocalDate performedOn;

    @ManyToOne
    @JoinColumn(name = "score_set_id")
    private ScoreSet scoreSet;

    protected LiftRecord() {
    }

    public LiftRecord(AppUser user, Movement movement, Complex complex, int reps, BigDecimal loadKg,
                       LocalDate performedOn, ScoreSet scoreSet) {
        this.user = user;
        this.movement = movement;
        this.complex = complex;
        this.reps = reps;
        this.loadKg = loadKg;
        this.performedOn = performedOn;
        this.scoreSet = scoreSet;
    }

    public Long getId() {
        return id;
    }

    public AppUser getUser() {
        return user;
    }

    public Movement getMovement() {
        return movement;
    }

    public Complex getComplex() {
        return complex;
    }

    public int getReps() {
        return reps;
    }

    public BigDecimal getLoadKg() {
        return loadKg;
    }

    public LocalDate getPerformedOn() {
        return performedOn;
    }

    public ScoreSet getScoreSet() {
        return scoreSet;
    }
}
