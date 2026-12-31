package com.wodalu.billing;

public record SubscriptionPlan(
        SubscriptionPlanCode code,
        String name,
        int durationMonths,
        Long monthlyPriceCentimes,
        Long upfrontPriceCentimes,
        boolean onRequest) {
}
