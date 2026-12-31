package com.wodalu.score;

import com.wodalu.movement.Movement;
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
import java.util.List;
import java.util.Optional;

/**
 * Adaptation d'un mouvement prescrit : mouvement substitué, quantité et/ou
 * distance et charge réellement effectuées. Liée à un item du bloc prescrit
 * (block_item_id) pour un WOD programmé ; sans lien pour un benchmark ou un
 * WOD personnalisé, qui n'ont pas de structure d'items.
 */
@Entity
@Table(name = "score_substitution")
public class ScoreSubstitution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "score_id", nullable = false)
    private Score score;

    @ManyToOne
    @JoinColumn(name = "block_item_id")
    private BlockItem blockItem;

    @ManyToOne(optional = false)
    @JoinColumn(name = "movement_id", nullable = false)
    private Movement movement;

    @Column
    private Integer reps;

    @Column(name = "distance_meters", precision = 8, scale = 2)
    private BigDecimal distanceMeters;

    @Column(name = "load_kg", precision = 6, scale = 2)
    private BigDecimal loadKg;

    @Column(columnDefinition = "text")
    private String note;

    protected ScoreSubstitution() {
    }

    /**
     * Retrouve, s'il existe, la substitution déclarée pour l'item prescrit
     * donné.
     */
    public static Optional<ScoreSubstitution> find(List<ScoreSubstitution> substitutions, BlockItem item) {
        return substitutions.stream()
                .filter(s -> s.blockItem != null && s.blockItem.getId().equals(item.getId()))
                .findFirst();
    }

    public ScoreSubstitution(BlockItem blockItem, Movement movement, Integer reps, BigDecimal distanceMeters,
                              BigDecimal loadKg, String note) {
        this.blockItem = blockItem;
        this.movement = movement;
        this.reps = reps;
        this.distanceMeters = distanceMeters;
        this.loadKg = loadKg;
        this.note = note;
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

    public Movement getMovement() {
        return movement;
    }

    public Integer getReps() {
        return reps;
    }

    public BigDecimal getDistanceMeters() {
        return distanceMeters;
    }

    public BigDecimal getLoadKg() {
        return loadKg;
    }

    public String getNote() {
        return note;
    }
}
