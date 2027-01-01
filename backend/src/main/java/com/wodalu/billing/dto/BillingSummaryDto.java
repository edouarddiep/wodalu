package com.wodalu.billing.dto;

public record BillingSummaryDto(long activeSubscriptions, long expiringSoonCount, long unpaidInvoices) {
}
