package com.wodalu.messaging;

import com.wodalu.user.AppUser;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Messagerie privée entre un membre et le owner (coach/admin) : il n'existe
 * qu'une seule conversation par membre, jamais de messagerie entre membres.
 */
@Entity
@Table(name = "conversation")
public class Conversation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false)
    @JoinColumn(name = "member_id", nullable = false, unique = true)
    private AppUser member;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected Conversation() {
    }

    public Conversation(AppUser member) {
        this.member = member;
    }

    public Long getId() {
        return id;
    }

    public AppUser getMember() {
        return member;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
