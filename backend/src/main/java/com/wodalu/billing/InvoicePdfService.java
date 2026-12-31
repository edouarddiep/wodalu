package com.wodalu.billing;

import com.wodalu.user.AppUser;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Service
public class InvoicePdfService {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("dd.MM.yyyy", Locale.FRENCH);

    public byte[] generate(Invoice invoice) {
        AppUser member = invoice.getSubscription().getUser();
        String invoiceNumber = "KOA-%d-%05d".formatted(
                invoice.getIssuedAt().atZone(ZoneOffset.UTC).getYear(), invoice.getId());

        try (PDDocument document = new PDDocument()) {
            PDPage page = new PDPage(PDRectangle.A4);
            document.addPage(page);

            PDType1Font bold = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
            PDType1Font regular = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            float margin = 60f;
            float y = page.getMediaBox().getHeight() - margin;

            try (PDPageContentStream content = new PDPageContentStream(document, page)) {
                y = writeLine(content, bold, 20, margin, y, "KOA - Wodalu");
                y -= 20;
                y = writeLine(content, bold, 14, margin, y, "Facture " + invoiceNumber);
                y -= 6;
                y = writeLine(content, regular, 11, margin, y,
                        "Émise le " + DATE_FORMAT.format(invoice.getIssuedAt().atZone(ZoneOffset.UTC)));
                y = writeLine(content, regular, 11, margin, y,
                        "Échéance le " + DATE_FORMAT.format(invoice.getDueDate()));
                y -= 20;
                y = writeLine(content, bold, 11, margin, y, "Membre");
                y = writeLine(content, regular, 11, margin, y, member.getDisplayName());
                y = writeLine(content, regular, 11, margin, y, member.getEmail());
                y -= 20;
                y = writeLine(content, bold, 11, margin, y, "Détail");
                y = writeLine(content, regular, 11, margin, y, invoice.getPlanName());
                y -= 10;
                y = writeLine(content, bold, 13, margin, y,
                        "Total : " + formatChf(invoice.getPriceCentimes()));
                y -= 20;
                y = writeLine(content, regular, 10, margin, y,
                        "Statut : " + statusLabel(invoice.getStatus()));
            }

            ByteArrayOutputStream output = new ByteArrayOutputStream();
            document.save(output);
            return output.toByteArray();
        } catch (IOException e) {
            throw new UncheckedIOException("Échec de la génération du PDF de facture", e);
        }
    }

    private float writeLine(PDPageContentStream content, PDType1Font font, float size, float x, float y, String text)
            throws IOException {
        content.beginText();
        content.setFont(font, size);
        content.newLineAtOffset(x, y);
        content.showText(text);
        content.endText();
        return y - (size + 6);
    }

    private static String formatChf(long priceCentimes) {
        return "%.2f CHF".formatted(priceCentimes / 100.0);
    }

    private static String statusLabel(InvoiceStatus status) {
        return switch (status) {
            case ISSUED -> "En attente de paiement";
            case PAID -> "Payée";
            case CANCELLED -> "Annulée";
        };
    }
}
