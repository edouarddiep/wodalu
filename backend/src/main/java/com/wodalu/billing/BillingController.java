package com.wodalu.billing;

import com.wodalu.billing.dto.AdminGrantRequest;
import com.wodalu.billing.dto.AdminInvoiceDto;
import com.wodalu.billing.dto.BillingSummaryDto;
import com.wodalu.billing.dto.CheckoutSessionDto;
import com.wodalu.billing.dto.MemberSubscriptionSummaryDto;
import com.wodalu.billing.dto.InvoiceDto;
import com.wodalu.billing.dto.MySubscriptionsDto;
import com.wodalu.billing.dto.PaymentStatusDto;
import com.wodalu.billing.dto.SubscribeRequest;
import com.wodalu.billing.dto.SubscriptionPlanDto;
import com.wodalu.billing.dto.SubscriptionDto;
import com.wodalu.billing.dto.SubscriptionPurchaseResultDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;

@RestController
@RequestMapping("/api/billing")
public class BillingController {

    private final SubscriptionService subscriptionService;
    private final InvoiceService invoiceService;
    private final InvoicePdfService invoicePdfService;
    private final StripePaymentService stripePaymentService;

    public BillingController(SubscriptionService subscriptionService, InvoiceService invoiceService,
                              InvoicePdfService invoicePdfService, StripePaymentService stripePaymentService) {
        this.subscriptionService = subscriptionService;
        this.invoiceService = invoiceService;
        this.invoicePdfService = invoicePdfService;
        this.stripePaymentService = stripePaymentService;
    }

    @GetMapping("/plans")
    public List<SubscriptionPlanDto> plans() {
        return SubscriptionPlanCatalog.purchasable().stream().map(SubscriptionPlanDto::from).toList();
    }

    @GetMapping("/subscriptions/me")
    public MySubscriptionsDto mine(Authentication authentication) {
        return subscriptionService.subscriptionsFor(Long.valueOf(authentication.getName()));
    }

    @PostMapping("/me/subscriptions")
    public SubscriptionPurchaseResultDto subscribeMe(@Valid @RequestBody SubscribeRequest request,
                                                       Authentication authentication) {
        return subscriptionService.subscribe(Long.valueOf(authentication.getName()), request);
    }

    @GetMapping("/members/{userId}/subscriptions")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public MySubscriptionsDto forMember(@PathVariable Long userId) {
        return subscriptionService.subscriptionsFor(userId);
    }

    @PostMapping("/members/{userId}/subscriptions")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public SubscriptionPurchaseResultDto subscribe(@PathVariable Long userId, @Valid @RequestBody SubscribeRequest request) {
        return subscriptionService.subscribe(userId, request);
    }

    @PostMapping("/members/{userId}/admin-grant")
    @PreAuthorize("hasRole('ADMIN')")
    public SubscriptionDto adminGrant(@PathVariable Long userId, @Valid @RequestBody AdminGrantRequest request,
                                       Authentication authentication) {
        return subscriptionService.adminGrant(userId, Long.valueOf(authentication.getName()), request);
    }

    @GetMapping("/summary")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public BillingSummaryDto summary() {
        return subscriptionService.clubSummary();
    }

    @GetMapping("/members-summary")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public List<MemberSubscriptionSummaryDto> membersSummary() {
        return subscriptionService.memberSummaries();
    }

    @GetMapping("/payment-status")
    public PaymentStatusDto paymentStatus() {
        return new PaymentStatusDto(stripePaymentService.isEnabled());
    }

    @GetMapping("/invoices/me")
    public List<InvoiceDto> myInvoices(Authentication authentication) {
        return invoiceService.myInvoices(Long.valueOf(authentication.getName()));
    }

    @GetMapping("/invoices")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public List<AdminInvoiceDto> allInvoices() {
        return invoiceService.allInvoices();
    }

    @GetMapping("/invoices/{id}/pdf")
    public ResponseEntity<byte[]> invoicePdf(@PathVariable Long id, Authentication authentication) {
        Invoice invoice = invoiceService.getOwned(id, Long.valueOf(authentication.getName()), isStaff(authentication));
        byte[] pdf = invoicePdfService.generate(invoice);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"facture-" + id + ".pdf\"")
                .body(pdf);
    }

    @PostMapping("/invoices/{id}/checkout")
    public CheckoutSessionDto checkout(@PathVariable Long id, Authentication authentication,
                                        HttpServletRequest request) {
        Invoice invoice = invoiceService.getOwned(id, Long.valueOf(authentication.getName()), isStaff(authentication));
        String baseUrl = ServletUriComponentsBuilder.fromRequestUri(request).replacePath("/profile").build()
                .toUriString();
        String url = stripePaymentService.createCheckoutSession(invoice, baseUrl + "?payment=success",
                baseUrl + "?payment=cancel");
        return new CheckoutSessionDto(url);
    }

    private boolean isStaff(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN")
                        || authority.getAuthority().equals("ROLE_COACH"));
    }
}
