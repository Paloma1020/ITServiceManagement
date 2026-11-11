package com.paloma.bitcare.dto.operacion;

import com.paloma.bitcare.models.Empleado;
import com.paloma.bitcare.models.Estado;
import com.paloma.bitcare.models.OrdenTrabajo;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OperacionDto {
    private String descripcion;
    private Empleado empleado;
    private Estado estado;
    private OrdenTrabajo ordenTrabajo;

}
