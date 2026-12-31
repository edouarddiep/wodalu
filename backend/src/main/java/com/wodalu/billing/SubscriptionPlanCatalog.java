package com.wodalu.billing;

import java.util.List;

/**
 * Catalogue figé fourni par le owner (CHF, en centimes) : ne jamais inventer un tarif.
 */
public final class SubscriptionPlanCatalog {

    private static final List<SubscriptionPlan> PLANS = List.of(
            new SubscriptionPlan(SubscriptionPlanCode.KOA_01, "KOA 01", 1, 20_900L, null, false),
            new SubscriptionPlan(SubscriptionPlanCode.KOA_03, "KOA 03", 3, 19_900L, 57_900L, false),
            new SubscriptionPlan(SubscriptionPlanCode.KOA_06, "KOA 06", 6, 18_900L, 109_900L, false),
            new SubscriptionPlan(SubscriptionPlanCode.KOA_12, "KOA 12", 12, 17_900L, 204_900L, false),
            new SubscriptionPlan(SubscriptionPlanCode.OPEN_GYM, "KOA Open Gym", 12, 8_900L, 99_900L, false),
            new SubscriptionPlan(SubscriptionPlanCode.PT_12, "KOA PT12", 0, null, null, true),
            new SubscriptionPlan(SubscriptionPlanCode.PT_3, "KOA PT3", 0, null, null, true),
            new SubscriptionPlan(SubscriptionPlanCode.PT_6, "KOA PT6", 0, null, null, true));

    private SubscriptionPlanCatalog() {
    }

    public static List<SubscriptionPlan> all() {
        return PLANS;
    }

    public static SubscriptionPlan get(SubscriptionPlanCode code) {
        return PLANS.stream()
                .filter(plan -> plan.code() == code)
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Plan inconnu : " + code));
    }
}
