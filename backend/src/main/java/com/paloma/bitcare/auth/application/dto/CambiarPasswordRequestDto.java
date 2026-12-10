package com.paloma.bitcare.auth.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CambiarPasswordRequestDto {
    @NotBlank(message = "La contraseña es obligatioria")
    @Size(min = 6, message = "La contraseña debe tener minimo 6 caracteres")
    String currentPassword;
    @NotBlank(message = "La contraseña es obligatioria")
    @Size(min = 6, message = "La nueva contraseña debe tener minimo 6 caracteres")
    String newPassword;
    @NotBlank(message = "Debes repetir la nueva contraseña")
    @Size(min = 6, message = "La contraseña debe tener minimo 6 caracteres")
    String repeatPassword;

}
