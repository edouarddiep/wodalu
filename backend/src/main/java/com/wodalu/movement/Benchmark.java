package com.wodalu.movement;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "benchmark")
public class Benchmark {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BenchmarkCategory category;

    @Column(columnDefinition = "text")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "score_type", nullable = false, length = 20)
    private ScoreType scoreType;

    @Column(name = "time_cap_seconds")
    private Integer timeCapSeconds;

    protected Benchmark() {
    }

    public Benchmark(String name, BenchmarkCategory category, String description, ScoreType scoreType,
                      Integer timeCapSeconds) {
        this.name = name;
        this.category = category;
        this.description = description;
        this.scoreType = scoreType;
        this.timeCapSeconds = timeCapSeconds;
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

    public BenchmarkCategory getCategory() {
        return category;
    }

    public void setCategory(BenchmarkCategory category) {
        this.category = category;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public ScoreType getScoreType() {
        return scoreType;
    }

    public void setScoreType(ScoreType scoreType) {
        this.scoreType = scoreType;
    }

    public Integer getTimeCapSeconds() {
        return timeCapSeconds;
    }

    public void setTimeCapSeconds(Integer timeCapSeconds) {
        this.timeCapSeconds = timeCapSeconds;
    }
}
