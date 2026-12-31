package com.wodalu.billing.dto;

import com.wodalu.billing.Invoice;

import java.time.Instant;
import java.time.LocalDate;

public record InvoiceDto(
        Long id,
        String invoiceNumber,
        String planName,
        long priceCentimes,
        String status,
        Instant issuedAt,
        LocalDate dueDate,
        Instant paidAt) {

    public static InvoiceDto from(Invoice invoice) {
        String invoiceNumber = "KOA-%d-%05d".formatted(invoice.getIssuedAt().atZone(java.time.ZoneOffset.UTC).getYear(),
                invoice.getId());
        return new InvoiceDto(invoice.getId(), invoiceNumber, invoice.getPlanName(), invoice.getPriceCentimes(),
                invoice.getStatus().name(), invoice.getIssuedAt(), invoice.getDueDate(), invoice.getPaidAt());
    }
}
