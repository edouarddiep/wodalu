package com.wodalu.user;

public record MemberDto(Long id, String email, String displayName, Role role, boolean active) {

    public static MemberDto from(AppUser user) {
        return new MemberDto(user.getId(), user.getEmail(), user.getDisplayName(), user.getRole(), user.isActive());
    }
}
