package com.wodalu.pdfimport;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

@Component
public class PdfTextExtractor {

    private static final Pattern WHITESPACE = Pattern.compile("\\s+");
    private static final Pattern DIACRITICS = Pattern.compile("\\p{M}");

    public String extractText(byte[] pdfBytes) {
        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            return new PDFTextStripper().getText(document);
        } catch (IOException e) {
            throw new IllegalArgumentException("Document PDF illisible", e);
        }
    }

    public boolean containsNormalized(String fullText, String excerpt) {
        if (excerpt == null || excerpt.isBlank()) {
            return true;
        }
        return normalize(fullText).contains(normalize(excerpt));
    }

    private String normalize(String text) {
        String withoutDiacritics = DIACRITICS.matcher(Normalizer.normalize(text, Normalizer.Form.NFD)).replaceAll("");
        return WHITESPACE.matcher(withoutDiacritics.toLowerCase(Locale.FRENCH)).replaceAll(" ").trim();
    }
}
