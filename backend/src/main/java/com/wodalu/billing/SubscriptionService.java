package com.wodalu.billing;

import com.wodalu.audit.AuditService;
import com.wodalu.billing.dto.AdminGrantRequest;
import com.wodalu.billing.dto.BillingSummaryDto;
import com.wodalu.billing.dto.MemberSubscriptionSummaryDto;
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
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class SubscriptionService {

    private final AppUserRepository appUserRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final InvoiceRepository invoiceRepository;
    private final AuditService auditService;

    public SubscriptionService(AppUserRepository appUserRepository, SubscriptionRepository subscriptionRepository,
                                InvoiceRepository invoiceRepository, AuditService auditService) {
        this.appUserRepository = appUserRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.invoiceRepository = invoiceRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<MemberSubscriptionSummaryDto> memberSummaries() {
        LocalDate today = LocalDate.now();
        return subscriptionRepository.findAll().stream()
                .collect(Collectors.groupingBy(s -> s.getUser().getId()))
                .entrySet().stream()
                .map(entry -> toSummary(entry.getKey(), entry.getValue(), today))
                .toList();
    }

    private MemberSubscriptionSummaryDto toSummary(Long userId, List<Subscription> subscriptions, LocalDate today) {
        Subscription current = subscriptions.stream()
                .filter(s -> s.isActiveOn(today))
                .findFirst()
                .orElse(null);
        if (current != null) {
            return new MemberSubscriptionSummaryDto(userId, SubscriptionPlanCatalog.get(current.getPlanCode()).name(), "ACTIVE");
        }
        Subscription upcoming = subscriptions.stream()
                .filter(s -> s.getStartDate().isAfter(today))
                .min(Comparator.comparing(Subscription::getStartDate))
                .orElse(null);
        if (upcoming != null) {
            return new MemberSubscriptionSummaryDto(userId, SubscriptionPlanCatalog.get(upcoming.getPlanCode()).name(), "UPCOMING");
        }
        Subscription latestExpired = subscriptions.stream()
                .max(Comparator.comparing(Subscription::getEndDate))
                .orElse(null);
        if (latestExpired != null) {
            return new MemberSubscriptionSummaryDto(userId, SubscriptionPlanCatalog.get(latestExpired.getPlanCode()).name(), "EXPIRED");
        }
        return new MemberSubscriptionSummaryDto(userId, null, "NONE");
    }

    @Transactional(readOnly = true)
    public BillingSummaryDto clubSummary() {
        LocalDate today = LocalDate.now();
        long active = subscriptionRepository.countActiveMembers(today);
        long expiringSoon = subscriptionRepository.countMembersExpiringBetween(today, today.plusDays(14));
        long unpaid = invoiceRepository.countByStatus(InvoiceStatus.ISSUED);
        return new BillingSummaryDto(active, expiringSoon, unpaid);
    }

    @Transactional
    public SubscriptionPurchaseResultDto subscribe(Long userId, SubscribeRequest request) {
        AppUser user = appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        SubscriptionPlan plan = SubscriptionPlanCatalog.get(request.planCode());
        if (plan.nature() == PlanNature.ADMIN_FREE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette offre n'est pas achetable");
        }
        if (plan.onRequest()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Tarif sur demande : à convenir directement avec le coach");
        }

        if (plan.nature() == PlanNature.SINGLE) {
            Invoice invoice = invoiceRepository.save(new Invoice(user, plan.name(), plan.upfrontPriceCentimes()));
            return new SubscriptionPurchaseResultDto(null, invoice.getId());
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

    /** Attribution gratuite réservée à l'admin : dates fixées par l'admin, montant 0, motif/auteur tracés. */
    @Transactional
    public SubscriptionDto adminGrant(Long userId, Long grantedByUserId, AdminGrantRequest request) {
        AppUser user = appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        AppUser grantedBy = appUserRepository.findById(grantedByUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        if (!request.endDate().isAfter(request.startDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La date de fin doit suivre la date de début");
        }

        SubscriptionPlan plan = SubscriptionPlanCatalog.get(SubscriptionPlanCode.ADMIN_FREE);
        Subscription subscription = new Subscription(user, plan.code(), PaymentOption.UPFRONT, 0,
                request.startDate(), request.endDate());
        subscription.markAsAdminGrant(grantedBy, request.reason());
        subscriptionRepository.save(subscription);
        auditService.record(grantedByUserId, "ADMIN_SUBSCRIPTION_GRANTED", "subscription", userId.toString(),
                "%s : %s -> %s (%s)".formatted(user.getDisplayName(), request.startDate(), request.endDate(),
                        request.reason()));
        return SubscriptionDto.from(subscription, LocalDate.now());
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
