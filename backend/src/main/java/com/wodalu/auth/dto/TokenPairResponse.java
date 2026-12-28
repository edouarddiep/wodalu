package com.wodalu.auth.dto;

import com.wodalu.user.UserSummary;

public record TokenPairResponse(String accessToken, String refreshToken, UserSummary user) {
}
