package com.wodalu.billing;

/**
 * Nature commerciale d'une offre, distincte de sa durée :
 * SUBSCRIPTION (contrat daté), SINGLE (achat ponctuel sans contrat),
 * SERVICE (sur demande, tarif non fixé), ADMIN_FREE (gratuit, attribution
 * admin uniquement, jamais achetable).
 */
public enum PlanNature {
    SUBSCRIPTION, SINGLE, SERVICE, ADMIN_FREE
}
