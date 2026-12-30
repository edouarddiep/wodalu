package com.wodalu.box;

public record BoxThemeDto(String name, String accentColor) {

    public static BoxThemeDto from(BoxSettings settings) {
        return new BoxThemeDto(settings.getName(), settings.getAccentColor());
    }
}
