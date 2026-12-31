package com.wodalu.billing;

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
 * Copie figée des conditions tarifaires au moment de la commande : une évolution
 * du catalogue ne modifie jamais une facture déjà émise.
 */
@Entity
@Table(name = "invoice")
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "subscription_id", nullable = false)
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

    @Column(name = "paid_at")
    private Instant paidAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected Invoice() {
    }

    public Invoice(Subscription subscription, String planName, long priceCentimes) {
        this.subscription = subscription;
        this.planName = planName;
        this.priceCentimes = priceCentimes;
        this.status = InvoiceStatus.ISSUED;
    }

    public Long getId() {
        return id;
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
