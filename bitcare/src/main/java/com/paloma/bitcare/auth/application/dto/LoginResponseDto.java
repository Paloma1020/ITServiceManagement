package com.paloma.bitcare.auth.application.dto;

import com.paloma.bitcare.common.enums.Role;

public record LoginResponseDto(
        String token,
        Role role
) {
}
