package com.wodalu.planning;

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

@Entity
@Table(name = "booking")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "slot_id", nullable = false)
    private ClassSlot slot;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BookingStatus status;

    @Column(name = "waitlist_rank")
    private Integer waitlistRank;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "cancelled_at")
    private Instant cancelledAt;

    protected Booking() {
    }

    public Booking(ClassSlot slot, AppUser user, BookingStatus status, Integer waitlistRank) {
        this.slot = slot;
        this.user = user;
        this.status = status;
        this.waitlistRank = waitlistRank;
    }

    public Long getId() {
        return id;
    }

    public ClassSlot getSlot() {
        return slot;
    }

    public AppUser getUser() {
        return user;
    }

    public BookingStatus getStatus() {
        return status;
    }

    public void setStatus(BookingStatus status) {
        this.status = status;
    }

    public Integer getWaitlistRank() {
        return waitlistRank;
    }

    public void setWaitlistRank(Integer waitlistRank) {
        this.waitlistRank = waitlistRank;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getCancelledAt() {
        return cancelledAt;
    }

    public void cancel() {
        this.status = BookingStatus.CANCELLED;
        this.waitlistRank = null;
        this.cancelledAt = Instant.now();
    }
}
