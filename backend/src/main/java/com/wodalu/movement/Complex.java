package com.wodalu.movement;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Entity
@Table(name = "complex")
public class Complex {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String signature;

    @OneToMany(mappedBy = "complex", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("position asc")
    private List<ComplexPart> parts = new ArrayList<>();

    protected Complex() {
    }

    public Complex(String name) {
        this.name = name;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSignature() {
        return signature;
    }

    public List<ComplexPart> getParts() {
        return parts;
    }

    public void replaceParts(List<ComplexPart> newParts) {
        parts.clear();
        newParts.forEach(part -> {
            part.setComplex(this);
            parts.add(part);
        });
        this.signature = computeSignature(parts);
    }

    private static String computeSignature(List<ComplexPart> parts) {
        return parts.stream()
                .map(p -> p.getMovement().getId() + "x" + p.getReps())
                .collect(Collectors.joining("+"));
    }
}
