package com.paloma.bitcare.mappers;

import com.paloma.bitcare.dto.ordentrabajo.OrdenTrabajoDto;
import com.paloma.bitcare.models.OrdenTrabajo;

public class OrdenTrabajoMapper {
    public static OrdenTrabajoDto convertToDTO(OrdenTrabajo ordenTrabajo){
        OrdenTrabajoDto dto = new OrdenTrabajoDto();

        dto.setId(ordenTrabajo.getId());
        dto.setDescipcion(ordenTrabajo.getDescripcion());
        dto.setFechaEntrega(ordenTrabajo.getFechaEntrega());
        dto.setEstado(ordenTrabajo.getEstado());
        dto.setDispositivo(ordenTrabajo.getDispositivo());
        dto.setOperaciones(ordenTrabajo.getOperaciones());
        return dto;
    }
}
