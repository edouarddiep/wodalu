package com.wodalu.billing;

import com.stripe.Stripe;
import com.stripe.exception.EventDataObjectDeserializationException;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.exception.StripeException;
import com.stripe.model.Event;
import com.stripe.model.StripeObject;
import com.stripe.model.checkout.Session;
import com.stripe.net.RequestOptions;
import com.stripe.net.Webhook;
import com.stripe.param.checkout.SessionCreateParams;
import com.wodalu.config.BillingProperties;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Paiement via Stripe (prestataire tiers) : aucune donnée de carte bancaire ne
 * transite ni n'est stockée par l'application. Fonctionnalité masquée tant que
 * STRIPE_SECRET_KEY n'est pas configurée (même convention que l'import PDF).
 */
@Service
public class StripePaymentService {

    private final BillingProperties billingProperties;
    private final InvoiceRepository invoiceRepository;
    private final PaymentRepository paymentRepository;

    public StripePaymentService(BillingProperties billingProperties, InvoiceRepository invoiceRepository,
                                 PaymentRepository paymentRepository) {
        this.billingProperties = billingProperties;
        this.invoiceRepository = invoiceRepository;
        this.paymentRepository = paymentRepository;
    }

    public boolean isEnabled() {
        return billingProperties.stripeEnabled();
    }

    @Transactional
    public String createCheckoutSession(Invoice invoice, String successUrl, String cancelUrl) {
        if (!isEnabled()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Paiement en ligne indisponible");
        }
        if (invoice.getStatus() == InvoiceStatus.PAID) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Facture déjà payée");
        }
        Stripe.apiKey = billingProperties.stripeSecretKey();

        SessionCreateParams params = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.PAYMENT)
                .setSuccessUrl(successUrl)
                .setCancelUrl(cancelUrl)
                .putMetadata("invoiceId", invoice.getId().toString())
                .addLineItem(SessionCreateParams.LineItem.builder()
                        .setQuantity(1L)
                        .setPriceData(SessionCreateParams.LineItem.PriceData.builder()
                                .setCurrency("chf")
                                .setUnitAmount(invoice.getPriceCentimes())
                                .setProductData(SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                        .setName(invoice.getPlanName())
                                        .build())
                                .build())
                        .build())
                .build();

        RequestOptions options = RequestOptions.builder()
                .setIdempotencyKey("invoice-checkout-" + invoice.getId())
                .build();

        try {
            Session session = Session.create(params, options);
            paymentRepository.save(new Payment(invoice, session.getId()));
            return session.getUrl();
        } catch (StripeException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Échec de la création du paiement", e);
        }
    }

    @Transactional
    public void handleWebhook(String payload, String signatureHeader) {
        if (!isEnabled()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Paiement en ligne indisponible");
        }
        Event event;
        try {
            event = Webhook.constructEvent(payload, signatureHeader, billingProperties.stripeWebhookSecret());
        } catch (SignatureVerificationException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Signature de webhook invalide", e);
        }

        if (!"checkout.session.completed".equals(event.getType())) {
            return;
        }

        StripeObject stripeObject;
        try {
            stripeObject = event.getDataObjectDeserializer().deserializeUnsafe();
        } catch (EventDataObjectDeserializationException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Événement Stripe illisible", e);
        }
        if (!(stripeObject instanceof Session session)) {
            return;
        }

        paymentRepository.findByStripeSessionId(session.getId())
                .ifPresent(payment -> payment.markSucceeded(session.getPaymentIntent()));
    }
}
