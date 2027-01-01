package com.wodalu.billing.dto;

import com.wodalu.billing.Invoice;

import java.time.Instant;
import java.time.LocalDate;

public record AdminInvoiceDto(
        Long id,
        String invoiceNumber,
        String memberName,
        String planName,
        long priceCentimes,
        String status,
        Instant issuedAt,
        LocalDate dueDate) {

    public static AdminInvoiceDto from(Invoice invoice) {
        InvoiceDto base = InvoiceDto.from(invoice);
        return new AdminInvoiceDto(base.id(), base.invoiceNumber(), invoice.getUser().getDisplayName(),
                base.planName(), base.priceCentimes(), base.status(), base.issuedAt(), base.dueDate());
    }
}
