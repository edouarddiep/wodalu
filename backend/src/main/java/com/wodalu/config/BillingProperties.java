package com.wodalu.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "wodalu.billing")
public record BillingProperties(String stripeSecretKey, String stripeWebhookSecret) {

    public boolean stripeEnabled() {
        return stripeSecretKey != null && !stripeSecretKey.isBlank();
    }
}
