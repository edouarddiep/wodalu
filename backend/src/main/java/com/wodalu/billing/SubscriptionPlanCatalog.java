package com.wodalu.billing;

import java.util.List;

/**
 * Catalogue figé fourni par le owner (CHF, en centimes) : ne jamais inventer un tarif.
 */
public final class SubscriptionPlanCatalog {

    private static final List<SubscriptionPlan> PLANS = List.of(
            new SubscriptionPlan(SubscriptionPlanCode.KOA_01, "KOA 01", "1 mois illimité · cours en groupe",
                    PlanNature.SUBSCRIPTION, 1, 20_900L, null, false),
            new SubscriptionPlan(SubscriptionPlanCode.KOA_03, "KOA 03", "3 mois illimités · cours en groupe",
                    PlanNature.SUBSCRIPTION, 3, 19_900L, 57_900L, false),
            new SubscriptionPlan(SubscriptionPlanCode.KOA_06, "KOA 06",
                    "6 mois illimités · cours en groupe ; 2 semaines de pause à poser librement pendant l'année",
                    PlanNature.SUBSCRIPTION, 6, 18_900L, 109_900L, false),
            new SubscriptionPlan(SubscriptionPlanCode.KOA_12, "KOA 12",
                    "12 mois illimités · cours en groupe ; 4 semaines de pause à poser librement pendant l'année ; "
                            + "accès exclusif salle hors horaires de cours",
                    PlanNature.SUBSCRIPTION, 12, 17_900L, 204_900L, false),
            new SubscriptionPlan(SubscriptionPlanCode.OPEN_GYM, "KOA Open Gym",
                    "Accès Open Gym sur 12 mois, entraînement autonome",
                    PlanNature.SUBSCRIPTION, 12, 8_900L, 99_900L, false),
            new SubscriptionPlan(SubscriptionPlanCode.BASE, "KŌA Base",
                    "Classe 45 min dédiée à l'apprentissage des mouvements fondamentaux CrossFit",
                    PlanNature.SINGLE, 0, null, 5_900L, false),
            new SubscriptionPlan(SubscriptionPlanCode.DROP_IN, "KŌA Drop-In",
                    "Un accès à la classe CrossFit du jour, tous niveaux",
                    PlanNature.SINGLE, 0, null, 2_900L, false),
            new SubscriptionPlan(SubscriptionPlanCode.PRIVATE, "KŌA Private",
                    "Coaching privé personnalisé selon objectifs, niveau, besoins (60 min)",
                    PlanNature.SERVICE, 0, null, null, true),
            new SubscriptionPlan(SubscriptionPlanCode.PT_12, "KOA PT12",
                    "Coaching personnalisé, tarif/modalités à confirmer", PlanNature.SERVICE, 0, null, null, true),
            new SubscriptionPlan(SubscriptionPlanCode.PT_3, "KOA PT3",
                    "Coaching personnalisé, tarif/modalités à confirmer", PlanNature.SERVICE, 0, null, null, true),
            new SubscriptionPlan(SubscriptionPlanCode.PT_6, "KOA PT6",
                    "Coaching personnalisé, tarif/modalités à confirmer", PlanNature.SERVICE, 0, null, null, true),
            new SubscriptionPlan(SubscriptionPlanCode.ADMIN_FREE, "Admin KŌA",
                    "Abonnement gratuit attribué à discrétion de l'admin, dates définies par admin",
                    PlanNature.ADMIN_FREE, 0, 0L, null, false));

    private SubscriptionPlanCatalog() {
    }

    public static List<SubscriptionPlan> all() {
        return PLANS;
    }

    /** Catalogue achetable par un membre ou attribuable par un coach : exclut l'offre gratuite réservée à l'admin. */
    public static List<SubscriptionPlan> purchasable() {
        return PLANS.stream().filter(plan -> plan.nature() != PlanNature.ADMIN_FREE).toList();
    }

    public static SubscriptionPlan get(SubscriptionPlanCode code) {
        return PLANS.stream()
                .filter(plan -> plan.code() == code)
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Plan inconnu : " + code));
    }
}
