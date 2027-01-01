package com.wodalu.billing;

import com.wodalu.billing.dto.AdminInvoiceDto;
import com.wodalu.billing.dto.InvoiceDto;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;

    public InvoiceService(InvoiceRepository invoiceRepository) {
        this.invoiceRepository = invoiceRepository;
    }

    @Transactional(readOnly = true)
    public List<InvoiceDto> myInvoices(Long userId) {
        return invoiceRepository.findAllByUser_IdOrderByIssuedAtDesc(userId).stream()
                .map(InvoiceDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdminInvoiceDto> allInvoices() {
        return invoiceRepository.findAllByOrderByIssuedAtDesc().stream().map(AdminInvoiceDto::from).toList();
    }

    @Transactional(readOnly = true)
    public Invoice getOwned(Long invoiceId, Long userId, boolean staff) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Facture introuvable"));
        boolean owner = invoice.getUser().getId().equals(userId);
        if (!owner && !staff) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Accès refusé à cette facture");
        }
        return invoice;
    }
}
