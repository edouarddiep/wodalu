package com.wodalu.billing;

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
import java.time.LocalDate;

@Entity
@Table(name = "subscription")
public class Subscription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @Enumerated(EnumType.STRING)
    @Column(name = "plan_code", nullable = false, length = 20)
    private SubscriptionPlanCode planCode;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_option", nullable = false, length = 20)
    private PaymentOption paymentOption;

    @Column(name = "price_centimes", nullable = false)
    private long priceCentimes;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @ManyToOne
    @JoinColumn(name = "granted_by")
    private AppUser grantedBy;

    @Column(name = "grant_reason", columnDefinition = "text")
    private String grantReason;

    protected Subscription() {
    }

    public Subscription(AppUser user, SubscriptionPlanCode planCode, PaymentOption paymentOption,
                         long priceCentimes, LocalDate startDate, LocalDate endDate) {
        this.user = user;
        this.planCode = planCode;
        this.paymentOption = paymentOption;
        this.priceCentimes = priceCentimes;
        this.startDate = startDate;
        this.endDate = endDate;
    }

    public void markAsAdminGrant(AppUser grantedBy, String reason) {
        this.grantedBy = grantedBy;
        this.grantReason = reason;
    }

    public Long getId() {
        return id;
    }

    public AppUser getUser() {
        return user;
    }

    public SubscriptionPlanCode getPlanCode() {
        return planCode;
    }

    public PaymentOption getPaymentOption() {
        return paymentOption;
    }

    public long getPriceCentimes() {
        return priceCentimes;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public AppUser getGrantedBy() {
        return grantedBy;
    }

    public String getGrantReason() {
        return grantReason;
    }

    public boolean isActiveOn(LocalDate date) {
        return !date.isBefore(startDate) && !date.isAfter(endDate);
    }
}
