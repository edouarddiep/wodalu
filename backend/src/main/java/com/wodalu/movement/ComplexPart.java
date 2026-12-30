package com.wodalu.movement;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "complex_part")
public class ComplexPart {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "complex_id")
    private Complex complex;

    @Column(nullable = false)
    private int position;

    @ManyToOne(optional = false)
    @JoinColumn(name = "movement_id", nullable = false)
    private Movement movement;

    @Column(nullable = false)
    private int reps;

    protected ComplexPart() {
    }

    public ComplexPart(int position, Movement movement, int reps) {
        this.position = position;
        this.movement = movement;
        this.reps = reps;
    }

    void setComplex(Complex complex) {
        this.complex = complex;
    }

    public Long getId() {
        return id;
    }

    public int getPosition() {
        return position;
    }

    public Movement getMovement() {
        return movement;
    }

    public int getReps() {
        return reps;
    }
}
