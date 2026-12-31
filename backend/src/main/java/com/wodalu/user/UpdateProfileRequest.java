package com.wodalu.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record UpdateProfileRequest(@NotBlank String displayName, @NotBlank @Email String email, String phone) {
}
