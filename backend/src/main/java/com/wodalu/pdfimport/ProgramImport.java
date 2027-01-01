package com.wodalu.pdfimport;

import com.wodalu.user.AppUser;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Brouillon persistant d'import hebdomadaire : survit à une navigation ou un
 * rafraîchissement, jamais de mutation du programme publié tant qu'il n'est
 * pas explicitement publié (§5.17.1).
 */
@Entity
@Table(name = "program_import")
public class ProgramImport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "created_by", nullable = false)
    private AppUser createdBy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ProgramImportStatus status = ProgramImportStatus.DRAFT;

    @Column(name = "draft_json", nullable = false, columnDefinition = "text")
    private String draftJson;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected ProgramImport() {
    }

    public ProgramImport(AppUser createdBy, String draftJson) {
        this.createdBy = createdBy;
        this.draftJson = draftJson;
    }

    public Long getId() {
        return id;
    }

    public AppUser getCreatedBy() {
        return createdBy;
    }

    public ProgramImportStatus getStatus() {
        return status;
    }

    public void setStatus(ProgramImportStatus status) {
        this.status = status;
    }

    public String getDraftJson() {
        return draftJson;
    }

    public void setDraftJson(String draftJson) {
        this.draftJson = draftJson;
        this.updatedAt = Instant.now();
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
