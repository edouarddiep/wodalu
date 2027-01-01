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

    @ManyToOne
    @JoinColumn(name = "user_id")
    private AppUser user;

    @Column(name = "guest_first_name", length = 100)
    private String guestFirstName;

    @Column(name = "guest_last_name", length = 100)
    private String guestLastName;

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

    private Booking(ClassSlot slot, AppUser user, String guestFirstName, String guestLastName, BookingStatus status,
                     Integer waitlistRank) {
        this.slot = slot;
        this.user = user;
        this.guestFirstName = guestFirstName;
        this.guestLastName = guestLastName;
        this.status = status;
        this.waitlistRank = waitlistRank;
    }

    public Booking(ClassSlot slot, AppUser user, BookingStatus status, Integer waitlistRank) {
        this(slot, user, null, null, status, waitlistRank);
    }

    public static Booking forGuest(ClassSlot slot, String firstName, String lastName, BookingStatus status,
                                    Integer waitlistRank) {
        return new Booking(slot, null, firstName, lastName, status, waitlistRank);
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

    public String getGuestFirstName() {
        return guestFirstName;
    }

    public String getGuestLastName() {
        return guestLastName;
    }

    public boolean isGuest() {
        return user == null;
    }

    public String displayName() {
        return isGuest() ? guestFirstName + " " + guestLastName : user.getDisplayName();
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
