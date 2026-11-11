package com.paloma.bitcare.mappers;

import com.paloma.bitcare.dto.operacion.OperacionDto;
import com.paloma.bitcare.models.Operacion;

public class OperacionMapper {

    public static OperacionDto convertDTO(Operacion operacion){
        OperacionDto dto = new OperacionDto();
        dto.setDescripcion(operacion.getDescripcion());
        dto.setEstado(operacion.getEstado());
        dto.setEmpleado(operacion.getEmpleado());
        dto.setOrdenTrabajo(operacion.getOrdenTrabajo());

        return dto;
    }
}
