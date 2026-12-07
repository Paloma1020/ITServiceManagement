package com.paloma.bitcare.operacion.application.mapper;

import com.paloma.bitcare.operacion.application.dto.OperacionDto;
import com.paloma.bitcare.operacion.domain.model.Operacion;

public class OperacionMapper {

    public static OperacionDto convertDTO(Operacion operacion){
        OperacionDto dto = new OperacionDto();
        dto.setIdOperacion(operacion.getId());
        dto.setNumeroOperacion(operacion.getNumeroOperacion());
        dto.setDescripcion(operacion.getDescripcion());
        dto.setEstado(operacion.getEstado());
        dto.setDateCreation(operacion.getDateCreation());
        dto.setDateUpdate(operacion.getDateUpdate());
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
