package com.wodalu.billing.dto;

import java.util.List;

public record MySubscriptionsDto(SubscriptionDto current, List<SubscriptionDto> upcoming, List<SubscriptionDto> history) {
}
