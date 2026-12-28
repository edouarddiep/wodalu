package com.wodalu.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Email String email,
        @NotBlank @Size(min = 12, message = "12 caractères minimum") String password,
        @NotBlank String displayName,
        @NotBlank String inviteCode) {
}
