package com.wodalu.billing;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    List<Invoice> findAllByUser_IdOrderByIssuedAtDesc(Long userId);

    List<Invoice> findAllByOrderByIssuedAtDesc();

    long countByStatus(InvoiceStatus status);
}
