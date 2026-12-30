package com.wodalu.score;

import com.wodalu.movement.Movement;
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
@Table(name = "score_substitution")
public class ScoreSubstitution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "score_id", nullable = false)
    private Score score;

    @ManyToOne(optional = false)
    @JoinColumn(name = "movement_id", nullable = false)
    private Movement movement;

    @Column(name = "load_kg", precision = 6, scale = 2)
    private BigDecimal loadKg;

    @Column(columnDefinition = "text")
    private String note;

    protected ScoreSubstitution() {
    }

    public ScoreSubstitution(Movement movement, BigDecimal loadKg, String note) {
        this.movement = movement;
        this.loadKg = loadKg;
        this.note = note;
    }

    void setScore(Score score) {
        this.score = score;
    }

    public Long getId() {
        return id;
    }

    public Movement getMovement() {
        return movement;
    }

    public BigDecimal getLoadKg() {
        return loadKg;
    }

    public String getNote() {
        return note;
    }
}
