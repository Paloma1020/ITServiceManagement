package com.paloma.bitcare.mappers;

import com.paloma.bitcare.dto.operacion.OperacionDto;
import com.paloma.bitcare.models.Operacion;

public class OperacionMapper {

    public static OperacionDto convertDTO(Operacion operacion){
        OperacionDto dto = new OperacionDto();
        dto.setNumeroOperacion(operacion.getNumeroOperacion());
        dto.setDescripcion(operacion.getDescripcion());
        dto.setEstado(operacion.getEstado());
        if (operacion.getEmpleado() != null) {
            dto.setEmpleadoId(operacion.getEmpleado().getId());
            dto.setNumeroEmpleado(operacion.getEmpleado().getNumeroEmpleado());
            dto.setNombreEmpleado(operacion.getEmpleado().getNombre());
        }
        if (operacion.getOrdenTrabajo() != null) {
            dto.setOrdenTrabajoId(operacion.getOrdenTrabajo().getId());
            dto.setNumeroOrden(operacion.getOrdenTrabajo().getNumeroOrden());
        }

        return dto;
    }
}
