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
import java.time.ZoneOffset;

/**
 * Copie figée des conditions tarifaires au moment de la commande : une évolution
 * du catalogue ne modifie jamais une facture déjà émise. `subscription` est absent
 * pour un achat ponctuel (KŌA Base, Drop-In) qui ne crée jamais de contrat.
 */
@Entity
@Table(name = "invoice")
public class Invoice {

    private static final int DUE_DAYS = 14;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @ManyToOne
    @JoinColumn(name = "subscription_id")
    private Subscription subscription;

    @Column(name = "plan_name", nullable = false, length = 60)
    private String planName;

    @Column(name = "price_centimes", nullable = false)
    private long priceCentimes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private InvoiceStatus status;

    @Column(name = "issued_at", nullable = false)
    private Instant issuedAt = Instant.now();

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate = issuedAt.atZone(ZoneOffset.UTC).toLocalDate().plusDays(DUE_DAYS);

    @Column(name = "paid_at")
    private Instant paidAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected Invoice() {
    }

    public Invoice(Subscription subscription, String planName, long priceCentimes) {
        this.user = subscription.getUser();
        this.subscription = subscription;
        this.planName = planName;
        this.priceCentimes = priceCentimes;
        this.status = InvoiceStatus.ISSUED;
    }

    public Invoice(AppUser user, String planName, long priceCentimes) {
        this.user = user;
        this.subscription = null;
        this.planName = planName;
        this.priceCentimes = priceCentimes;
        this.status = InvoiceStatus.ISSUED;
    }

    public Long getId() {
        return id;
    }

    public AppUser getUser() {
        return user;
    }

    public Subscription getSubscription() {
        return subscription;
    }

    public String getPlanName() {
        return planName;
    }

    public long getPriceCentimes() {
        return priceCentimes;
    }

    public InvoiceStatus getStatus() {
        return status;
    }

    public Instant getIssuedAt() {
        return issuedAt;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public Instant getPaidAt() {
        return paidAt;
    }

    public void markPaid() {
        if (this.status == InvoiceStatus.ISSUED) {
            this.status = InvoiceStatus.PAID;
            this.paidAt = Instant.now();
        }
    }
}
