package com.paloma.bitcare.auth.application.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequestDto (
    @NotBlank(message = "El email es obligatorio")
    @Email(message = "El email no es valido")
    String email,
    @NotBlank(message = "Falta el password")
    @Size(min= 6, message = "La contraseña debe tener al menos 6 caracteres")
    String password
) { }

