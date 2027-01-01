package com.wodalu.score;

import com.wodalu.movement.Benchmark;
import com.wodalu.program.Block;
import com.wodalu.program.BlockFormat;
import com.wodalu.user.AppUser;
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
import org.hibernate.annotations.BatchSize;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "score")
public class Score {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @ManyToOne
    @JoinColumn(name = "block_id")
    private Block block;

    @ManyToOne
    @JoinColumn(name = "benchmark_id")
    private Benchmark benchmark;

    @Column(name = "performed_on", nullable = false)
    private LocalDate performedOn;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Level level;

    @Column(name = "time_seconds")
    private Integer timeSeconds;

    @Column(nullable = false)
    private boolean capped;

    @Column
    private Integer rounds;

    @Column
    private Integer reps;

    @Column(name = "load_kg", precision = 6, scale = 2)
    private BigDecimal loadKg;

    @Column(columnDefinition = "text")
    private String note;

    @Column(name = "sort_value", nullable = false)
    private long sortValue;

    @Column(name = "photo_url", length = 255)
    private String photoUrl;

    @Column(name = "custom_title", length = 100)
    private String customTitle;

    @Enumerated(EnumType.STRING)
    @Column(name = "custom_format", length = 20)
    private BlockFormat customFormat;

    @Column(name = "prescription_snapshot", columnDefinition = "text")
    private String prescriptionSnapshot;

    @OneToMany(mappedBy = "score", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("setNumber asc")
    @BatchSize(size = 50)
    private List<ScoreSet> scoreSets = new ArrayList<>();

    @OneToMany(mappedBy = "score", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @OrderBy("roundNumber asc")
    @BatchSize(size = 50)
    private List<ScoreInterval> scoreIntervals = new ArrayList<>();

    @OneToMany(mappedBy = "score", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @BatchSize(size = 50)
    private List<ScoreSubstitution> substitutions = new ArrayList<>();

    protected Score() {
    }

    public Score(AppUser user, Block block, Benchmark benchmark, LocalDate performedOn, Level level) {
        this.user = user;
        this.block = block;
        this.benchmark = benchmark;
        this.performedOn = performedOn;
        this.level = level;
    }

    public Long getId() {
        return id;
    }

    public AppUser getUser() {
        return user;
    }

    public Block getBlock() {
        return block;
    }

    public Benchmark getBenchmark() {
        return benchmark;
    }

    public void setBenchmark(Benchmark benchmark) {
        this.benchmark = benchmark;
    }

    public LocalDate getPerformedOn() {
        return performedOn;
    }

    public void setPerformedOn(LocalDate performedOn) {
        this.performedOn = performedOn;
    }

    public Level getLevel() {
        return level;
    }

    public void setLevel(Level level) {
        this.level = level;
    }

    public Integer getTimeSeconds() {
        return timeSeconds;
    }

    public void setTimeSeconds(Integer timeSeconds) {
        this.timeSeconds = timeSeconds;
    }

    public boolean isCapped() {
        return capped;
    }

    public void setCapped(boolean capped) {
        this.capped = capped;
    }

    public Integer getRounds() {
        return rounds;
    }

    public void setRounds(Integer rounds) {
        this.rounds = rounds;
    }

    public Integer getReps() {
        return reps;
    }

    public void setReps(Integer reps) {
        this.reps = reps;
    }

    public BigDecimal getLoadKg() {
        return loadKg;
    }

    public void setLoadKg(BigDecimal loadKg) {
        this.loadKg = loadKg;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }

    public long getSortValue() {
        return sortValue;
    }

    public void setSortValue(long sortValue) {
        this.sortValue = sortValue;
    }

    public List<ScoreSet> getScoreSets() {
        return scoreSets;
    }

    public void replaceScoreSets(List<ScoreSet> newSets) {
        scoreSets.clear();
        newSets.forEach(set -> {
            set.setScore(this);
            scoreSets.add(set);
        });
    }

    public List<ScoreInterval> getScoreIntervals() {
        return scoreIntervals;
    }

    public void replaceScoreIntervals(List<ScoreInterval> newIntervals) {
        scoreIntervals.clear();
        newIntervals.forEach(interval -> {
            interval.setScore(this);
            scoreIntervals.add(interval);
        });
    }

    public String getPrescriptionSnapshot() {
        return prescriptionSnapshot;
    }

    public void setPrescriptionSnapshot(String prescriptionSnapshot) {
        this.prescriptionSnapshot = prescriptionSnapshot;
    }

    public String getPhotoUrl() {
        return photoUrl;
    }

    public void setPhotoUrl(String photoUrl) {
        this.photoUrl = photoUrl;
    }

    public String getCustomTitle() {
        return customTitle;
    }

    public void setCustomTitle(String customTitle) {
        this.customTitle = customTitle;
    }

    public BlockFormat getCustomFormat() {
        return customFormat;
    }

    public void setCustomFormat(BlockFormat customFormat) {
        this.customFormat = customFormat;
    }

    public List<ScoreSubstitution> getSubstitutions() {
        return substitutions;
    }

    public void replaceSubstitutions(List<ScoreSubstitution> newSubstitutions) {
        substitutions.clear();
        newSubstitutions.forEach(substitution -> {
            substitution.setScore(this);
            substitutions.add(substitution);
        });
    }
}
