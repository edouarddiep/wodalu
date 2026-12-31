package com.wodalu.billing;

import com.wodalu.billing.dto.MySubscriptionsDto;
import com.wodalu.billing.dto.SubscribeRequest;
import com.wodalu.billing.dto.SubscriptionDto;
import com.wodalu.billing.dto.SubscriptionPlanDto;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/billing")
public class BillingController {

    private final SubscriptionService subscriptionService;

    public BillingController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @GetMapping("/plans")
    public List<SubscriptionPlanDto> plans() {
        return SubscriptionPlanCatalog.all().stream().map(SubscriptionPlanDto::from).toList();
    }

    @GetMapping("/subscriptions/me")
    public MySubscriptionsDto mine(Authentication authentication) {
        return subscriptionService.subscriptionsFor(Long.valueOf(authentication.getName()));
    }

    @GetMapping("/members/{userId}/subscriptions")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public MySubscriptionsDto forMember(@PathVariable Long userId) {
        return subscriptionService.subscriptionsFor(userId);
    }

    @PostMapping("/members/{userId}/subscriptions")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public SubscriptionDto subscribe(@PathVariable Long userId, @Valid @RequestBody SubscribeRequest request) {
        return subscriptionService.subscribe(userId, request);
    }
}
