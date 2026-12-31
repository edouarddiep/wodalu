package com.wodalu.user;

public record UserSummary(
        Long id, String email, String displayName, Role role, Sex sex, Unit unit, String phone, String avatarUrl) {

    public static UserSummary from(AppUser user) {
        return new UserSummary(user.getId(), user.getEmail(), user.getDisplayName(), user.getRole(),
                user.getSex(), user.getUnit(), user.getPhone(), user.getAvatarUrl());
    }
}
