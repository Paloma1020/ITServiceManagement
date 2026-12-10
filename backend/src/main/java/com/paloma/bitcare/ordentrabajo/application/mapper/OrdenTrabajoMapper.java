package com.paloma.bitcare.ordentrabajo.application.mapper;

import com.paloma.bitcare.dispositivo.application.mapper.DispositivoMapper;
import com.paloma.bitcare.ordentrabajo.application.dto.OrdenTrabajoDto;
import com.paloma.bitcare.ordentrabajo.application.dto.OrdenTrabajoResponse;
import com.paloma.bitcare.ordentrabajo.application.dto.OrdenTrabajoUpdateDto;
import com.paloma.bitcare.ordentrabajo.domain.model.OrdenTrabajo;
import com.paloma.bitcare.operacion.application.mapper.OperacionMapper;

public class OrdenTrabajoMapper {
    public static OrdenTrabajoResponse convertToDTO_OrdenTrabajo(OrdenTrabajo ordenTrabajo){
        OrdenTrabajoResponse dto = new OrdenTrabajoResponse();

        dto.setIdOrdenTrabajo(ordenTrabajo.getId());
        dto.setNumeroOrden(ordenTrabajo.getNumeroOrden());
        dto.setDescripcion(ordenTrabajo.getDescripcion());
        dto.setFechaEntrega(ordenTrabajo.getFechaEntrega());
        dto.setEstado(ordenTrabajo.getEstado());
        dto.setDateCreation(ordenTrabajo.getDateCreation());
        dto.setDateUpdate(ordenTrabajo.getDateUpdate());
        if (ordenTrabajo.getDispositivo() != null) {
            dto.setDispositivo(DispositivoMapper.convertoDispositivoDetalleDTO(ordenTrabajo.getDispositivo()));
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
