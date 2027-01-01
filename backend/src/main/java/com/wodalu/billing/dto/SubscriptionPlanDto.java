package com.wodalu.billing.dto;

import com.wodalu.billing.SubscriptionPlan;

public record SubscriptionPlanDto(
        String code,
        String name,
        String description,
        String nature,
        int durationMonths,
        Long monthlyPriceCentimes,
        Long upfrontPriceCentimes,
        boolean onRequest) {

    public static SubscriptionPlanDto from(SubscriptionPlan plan) {
        return new SubscriptionPlanDto(plan.code().name(), plan.name(), plan.description(), plan.nature().name(),
                plan.durationMonths(), plan.monthlyPriceCentimes(), plan.upfrontPriceCentimes(), plan.onRequest());
    }
}
