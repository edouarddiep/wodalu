package com.wodalu.billing;

public record SubscriptionPlan(
        SubscriptionPlanCode code,
        String name,
        String description,
        PlanNature nature,
        int durationMonths,
        Long monthlyPriceCentimes,
        Long upfrontPriceCentimes,
        boolean onRequest) {
}
