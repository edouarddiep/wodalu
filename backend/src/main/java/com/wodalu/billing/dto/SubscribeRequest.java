package com.wodalu.billing.dto;

import com.wodalu.billing.PaymentOption;
import com.wodalu.billing.SubscriptionPlanCode;
import jakarta.validation.constraints.NotNull;

public record SubscribeRequest(@NotNull SubscriptionPlanCode planCode, @NotNull PaymentOption paymentOption) {
}
