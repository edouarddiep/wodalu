package com.wodalu.auth.dto;

import com.wodalu.auth.InviteCode;

import java.time.Instant;

public record InviteResponse(Long id, String code, Instant expiresAt, int maxUses, int uses, String role) {

    public static InviteResponse withCode(InviteCode invite, String plainCode) {
        return new InviteResponse(invite.getId(), plainCode, invite.getExpiresAt(), invite.getMaxUses(),
                invite.getUses(), invite.getRole().name());
    }

    public static InviteResponse withoutCode(InviteCode invite) {
        return new InviteResponse(invite.getId(), null, invite.getExpiresAt(), invite.getMaxUses(), invite.getUses(),
                invite.getRole().name());
    }
}
