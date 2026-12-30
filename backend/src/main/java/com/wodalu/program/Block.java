package com.wodalu.program;

import com.wodalu.movement.Benchmark;
import com.wodalu.movement.ScoreType;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "block")
public class Block {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "program_day_id")
    private ProgramDay programDay;

    @Column(nullable = false)
    private int position;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BlockType type;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "text")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BlockFormat format;

    @Column(name = "interval_seconds")
    private Integer intervalSeconds;

    @Column
    private Integer rounds;

    @Column(name = "work_seconds")
    private Integer workSeconds;

    @Column(name = "rest_seconds")
    private Integer restSeconds;

    @Enumerated(EnumType.STRING)
    @Column(name = "score_type", nullable = false, length = 20)
    private ScoreType scoreType;

    @Column(name = "time_cap_seconds")
    private Integer timeCapSeconds;

    @ManyToOne
    @JoinColumn(name = "benchmark_id")
    private Benchmark benchmark;

    @OneToMany(mappedBy = "block", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("position asc")
    private List<BlockItem> items = new ArrayList<>();

    protected Block() {
    }

    public Block(int position, BlockType type, String title, String description, BlockFormat format,
                 ScoreType scoreType) {
        this.position = position;
        this.type = type;
        this.title = title;
        this.description = description;
        this.format = format;
        this.scoreType = scoreType;
    }

    void setProgramDay(ProgramDay programDay) {
        this.programDay = programDay;
    }

    public Long getId() {
        return id;
    }

    public ProgramDay getProgramDay() {
        return programDay;
    }

    public int getPosition() {
        return position;
    }

    public BlockType getType() {
        return type;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public BlockFormat getFormat() {
        return format;
    }

    public Integer getIntervalSeconds() {
        return intervalSeconds;
    }

    public void setIntervalSeconds(Integer intervalSeconds) {
        this.intervalSeconds = intervalSeconds;
    }

    public Integer getRounds() {
        return rounds;
    }

    public void setRounds(Integer rounds) {
        this.rounds = rounds;
    }

    public Integer getWorkSeconds() {
        return workSeconds;
    }

    public void setWorkSeconds(Integer workSeconds) {
        this.workSeconds = workSeconds;
    }

    public Integer getRestSeconds() {
        return restSeconds;
    }

    public void setRestSeconds(Integer restSeconds) {
        this.restSeconds = restSeconds;
    }

    public ScoreType getScoreType() {
        return scoreType;
    }

    public Integer getTimeCapSeconds() {
        return timeCapSeconds;
    }

    public void setTimeCapSeconds(Integer timeCapSeconds) {
        this.timeCapSeconds = timeCapSeconds;
    }

    public Benchmark getBenchmark() {
        return benchmark;
    }

    public void setBenchmark(Benchmark benchmark) {
        this.benchmark = benchmark;
    }

    public List<BlockItem> getItems() {
        return items;
    }

    public void replaceItems(List<BlockItem> newItems) {
        items.clear();
        newItems.forEach(item -> {
            item.setBlock(this);
            items.add(item);
        });
    }
}
