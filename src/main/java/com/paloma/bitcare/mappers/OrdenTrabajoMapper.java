package com.paloma.bitcare.mappers;

import com.paloma.bitcare.dto.ordentrabajo.OrdenTrabajoDto;
import com.paloma.bitcare.models.OrdenTrabajo;

public class OrdenTrabajoMapper {
    public static OrdenTrabajoDto convertToDTO(OrdenTrabajo ordenTrabajo){
        OrdenTrabajoDto dto = new OrdenTrabajoDto();

        dto.setNumeroOrden(ordenTrabajo.getNumeroOrden());
        dto.setDescripcion(ordenTrabajo.getDescripcion());
        dto.setFechaEntrega(ordenTrabajo.getFechaEntrega());
        dto.setEstado(ordenTrabajo.getEstado());
        if (ordenTrabajo.getDispositivo() != null) {
            dto.setDispositivo(DispositivoMapper.convertoDispositivoDTO(ordenTrabajo.getDispositivo()));
            if (ordenTrabajo.getDispositivo().getCliente() != null) {
                dto.setNumeroCliente(ordenTrabajo.getDispositivo().getCliente().getNumeroCliente());
                dto.setNombreCliente(ordenTrabajo.getDispositivo().getCliente().getNombre());
            }
        }
        if (ordenTrabajo.getEmpleado() != null) {
            dto.setNumeroEmpleado(ordenTrabajo.getEmpleado().getNumeroEmpleado());
            dto.setNombreEmpleado(ordenTrabajo.getEmpleado().getNombre());
        }
        dto.setOperaciones(ordenTrabajo.getOperaciones().stream()
                .map(OperacionMapper::convertDTO)
                .toList());
        return dto;
    }
}
