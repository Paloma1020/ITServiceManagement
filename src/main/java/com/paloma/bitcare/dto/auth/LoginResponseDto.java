package com.paloma.bitcare.dto.auth;

import com.paloma.bitcare.models.Role;

public record LoginResponseDto(
        String token,
        Role role
) {
}
