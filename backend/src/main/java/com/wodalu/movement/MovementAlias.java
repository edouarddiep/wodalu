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
@Table(name = "movement_alias")
public class MovementAlias {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "movement_id", nullable = false)
    private Movement movement;

    @Column(nullable = false)
    private String alias;

    protected MovementAlias() {
    }

    public MovementAlias(Movement movement, String alias) {
        this.movement = movement;
        this.alias = alias;
    }

    public Long getId() {
        return id;
    }

    public Movement getMovement() {
        return movement;
    }

    public String getAlias() {
        return alias;
    }
}
