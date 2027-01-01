package com.wodalu.auth.dto;

import com.wodalu.user.Role;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record CreateInviteRequest(@NotNull @Min(1) Integer expiresInHours, @NotNull @Min(1) Integer maxUses,
                                   Role role) {
}
