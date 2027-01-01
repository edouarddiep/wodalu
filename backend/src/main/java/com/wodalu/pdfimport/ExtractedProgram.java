package com.wodalu.pdfimport;

import com.fasterxml.jackson.annotation.JsonPropertyDescription;

import java.math.BigDecimal;
import java.util.List;

public record ExtractedProgram(List<ExtractedDay> days) {

    public record ExtractedDay(
            @JsonPropertyDescription("Date du jour au format ISO yyyy-MM-dd si elle est indiquée dans le document, sinon null")
            String date,
            List<ExtractedBlock> blocks) {
    }

    public record ExtractedBlock(
            @JsonPropertyDescription("Titre court du bloc, par exemple \"Fran\" ou \"Échauffement\"")
            String title,
            @JsonPropertyDescription("Type de bloc : WARMUP (échauffement), STRENGTH_SKILL (force/technique), WOD_METCON (le WOD du jour) ou FINISHER")
            String type,
            @JsonPropertyDescription("Format du bloc : FREE, FOR_TIME, AMRAP, EMOM ou TABATA")
            String format,
            @JsonPropertyDescription("Façon dont le score de ce bloc se mesure : FOR_TIME, AMRAP, LOAD, REPS, CALORIES ou NONE")
            String scoreType,
            String description,
            @JsonPropertyDescription("Si ce bloc correspond à un benchmark WOD connu (ex. Fran, Murph, Cindy), son nom exact ; sinon null")
            String benchmarkName,
            @JsonPropertyDescription("Temps limite du bloc en secondes si indiqué, sinon null")
            Integer timeCapSeconds,
            List<ExtractedItem> items,
            @JsonPropertyDescription("Extrait exact du texte source du document correspondant à ce bloc")
            String sourceText,
            @JsonPropertyDescription("Numéro de page du document où ce bloc apparaît, à partir de 1")
            Integer page,
            @JsonPropertyDescription("Informations ambiguës ou incertaines repérées pour ce bloc ; liste vide si aucune")
            List<String> ambiguities) {
    }

    public record ExtractedItem(
            @JsonPropertyDescription("Nom du mouvement tel qu'écrit dans le document")
            String movementName,
            Integer reps,
            @JsonPropertyDescription("Première charge Rx en kg si deux charges sont indiquées (ex. 24/16 kg : la première valeur), sinon la charge unique ; jamais une supposition de sexe")
            BigDecimal rxLoadA,
            @JsonPropertyDescription("Seconde charge Rx en kg si deux charges sont indiquées (ex. 24/16 kg : la seconde valeur), sinon null")
            BigDecimal rxLoadB,
            List<ExtractedSet> prescribedSets) {
    }

    public record ExtractedSet(
            int setNumber,
            int reps,
            @JsonPropertyDescription("Pourcentage du 1RM pour cette série si indiqué, sinon null")
            BigDecimal percent1rm) {
    }
}
