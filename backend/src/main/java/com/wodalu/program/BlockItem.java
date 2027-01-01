package com.wodalu.program;

import com.wodalu.movement.Complex;
import com.wodalu.movement.Movement;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "block_item")
public class BlockItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "block_id")
    private Block block;

    @Column(nullable = false)
    private int position;

    @ManyToOne
    @JoinColumn(name = "movement_id")
    private Movement movement;

    @ManyToOne
    @JoinColumn(name = "complex_id")
    private Complex complex;

    @Column
    private Integer reps;

    @Column(columnDefinition = "text")
    private String note;

    /** Catégorie RX A : définie librement par le coach, jamais liée au sexe. */
    @Column(name = "rx_load_a", precision = 6, scale = 2)
    private BigDecimal rxLoadA;

    /** Catégorie RX B : définie librement par le coach, jamais liée au sexe. */
    @Column(name = "rx_load_b", precision = 6, scale = 2)
    private BigDecimal rxLoadB;

    @OneToMany(mappedBy = "blockItem", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("setNumber asc")
    private List<PrescribedSet> prescribedSets = new ArrayList<>();

    protected BlockItem() {
    }

    public BlockItem(int position, Movement movement, Complex complex, Integer reps, String note,
                      BigDecimal rxLoadA, BigDecimal rxLoadB) {
        this.position = position;
        this.movement = movement;
        this.complex = complex;
        this.reps = reps;
        this.note = note;
        this.rxLoadA = rxLoadA;
        this.rxLoadB = rxLoadB;
    }

    void setBlock(Block block) {
        this.block = block;
    }

    public Long getId() {
        return id;
    }

    public Block getBlock() {
        return block;
    }

    public int getPosition() {
        return position;
    }

    public Movement getMovement() {
        return movement;
    }

    public Complex getComplex() {
        return complex;
    }

    public Integer getReps() {
        return reps;
    }

    public String getNote() {
        return note;
    }

    public BigDecimal getRxLoadA() {
        return rxLoadA;
    }

    public BigDecimal getRxLoadB() {
        return rxLoadB;
    }

    public List<PrescribedSet> getPrescribedSets() {
        return prescribedSets;
    }

    public void replacePrescribedSets(List<PrescribedSet> newSets) {
        prescribedSets.clear();
        newSets.forEach(set -> {
            set.setBlockItem(this);
            prescribedSets.add(set);
        });
    }
}
