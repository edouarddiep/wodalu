package com.wodalu.billing.dto;

import com.wodalu.billing.Subscription;
import com.wodalu.billing.SubscriptionPlanCatalog;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

public record SubscriptionDto(
        Long id,
        String planCode,
        String planName,
        String paymentOption,
        long priceCentimes,
        LocalDate startDate,
        LocalDate endDate,
        boolean active,
        long daysRemaining,
        double progressPercent) {

    public static SubscriptionDto from(Subscription subscription, LocalDate today) {
        boolean active = subscription.isActiveOn(today);
        long totalDays = ChronoUnit.DAYS.between(subscription.getStartDate(), subscription.getEndDate()) + 1;
        long daysRemaining = active ? ChronoUnit.DAYS.between(today, subscription.getEndDate()) + 1 : 0;
        double progressPercent;
        if (today.isBefore(subscription.getStartDate())) {
            progressPercent = 0.0;
        } else if (today.isAfter(subscription.getEndDate())) {
            progressPercent = 100.0;
        } else {
            long elapsed = ChronoUnit.DAYS.between(subscription.getStartDate(), today) + 1;
            progressPercent = Math.min(100.0, (elapsed * 100.0) / totalDays);
        }
        String planName = SubscriptionPlanCatalog.get(subscription.getPlanCode()).name();
        return new SubscriptionDto(subscription.getId(), subscription.getPlanCode().name(), planName,
                subscription.getPaymentOption().name(), subscription.getPriceCentimes(),
                subscription.getStartDate(), subscription.getEndDate(), active, daysRemaining, progressPercent);
    }
}
