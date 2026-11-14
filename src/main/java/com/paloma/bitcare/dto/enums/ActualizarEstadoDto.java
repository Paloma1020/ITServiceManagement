package com.paloma.bitcare.dto.enums;

import com.paloma.bitcare.models.Estado;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ActualizarEstadoDto {
    private Estado estado;
}
