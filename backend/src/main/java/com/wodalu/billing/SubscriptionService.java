package com.wodalu.billing;

import com.wodalu.billing.dto.MySubscriptionsDto;
import com.wodalu.billing.dto.SubscribeRequest;
import com.wodalu.billing.dto.SubscriptionDto;
import com.wodalu.billing.dto.SubscriptionPurchaseResultDto;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class SubscriptionService {

    private final AppUserRepository appUserRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final InvoiceRepository invoiceRepository;

    public SubscriptionService(AppUserRepository appUserRepository, SubscriptionRepository subscriptionRepository,
                                InvoiceRepository invoiceRepository) {
        this.appUserRepository = appUserRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.invoiceRepository = invoiceRepository;
    }

    @Transactional
    public SubscriptionPurchaseResultDto subscribe(Long userId, SubscribeRequest request) {
        AppUser user = appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        SubscriptionPlan plan = SubscriptionPlanCatalog.get(request.planCode());
        if (plan.onRequest()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Tarif sur demande : à convenir directement avec le coach");
        }

        long price = request.paymentOption() == PaymentOption.UPFRONT && plan.upfrontPriceCentimes() != null
                ? plan.upfrontPriceCentimes()
                : plan.monthlyPriceCentimes();

        LocalDate today = LocalDate.now();
        LocalDate start = subscriptionRepository.findLatestEndDate(userId)
                .filter(end -> !end.isBefore(today))
                .map(end -> end.plusDays(1))
                .orElse(today);
        LocalDate end = start.plusMonths(plan.durationMonths()).minusDays(1);

        Subscription subscription = subscriptionRepository.save(
                new Subscription(user, plan.code(), request.paymentOption(), price, start, end));
        Invoice invoice = invoiceRepository.save(new Invoice(subscription, plan.name(), price));
        return new SubscriptionPurchaseResultDto(SubscriptionDto.from(subscription, today), invoice.getId());
    }

    @Transactional(readOnly = true)
    public MySubscriptionsDto subscriptionsFor(Long userId) {
        LocalDate today = LocalDate.now();
        List<Subscription> all = subscriptionRepository.findAllByUser_IdOrderByStartDateDesc(userId);

        SubscriptionDto current = all.stream()
                .filter(s -> s.isActiveOn(today))
                .findFirst()
                .map(s -> SubscriptionDto.from(s, today))
                .orElse(null);

        List<SubscriptionDto> upcoming = all.stream()
                .filter(s -> s.getStartDate().isAfter(today))
                .map(s -> SubscriptionDto.from(s, today))
                .toList();

        List<SubscriptionDto> history = all.stream()
                .map(s -> SubscriptionDto.from(s, today))
                .toList();

        return new MySubscriptionsDto(current, upcoming, history);
    }
}
