package com.paloma.bitcare.dispositivo.application.mapper;

import com.paloma.bitcare.common.enums.Estado;
import com.paloma.bitcare.dispositivo.application.dto.DispositivoDetalleDto;
import com.paloma.bitcare.dispositivo.application.dto.DispositivoDto;
import com.paloma.bitcare.dispositivo.domain.model.Dispositivo;
import com.paloma.bitcare.ordentrabajo.domain.model.OrdenTrabajo;

public class DispositivoMapper {

    public static DispositivoDto convertoDispositivoDTO(Dispositivo dispositivo){
        DispositivoDto dto = new DispositivoDto();
        dto.setIdDispositivo(dispositivo.getId());
        dto.setNumeroDispositivo(dispositivo.getNumeroDispositivo());
        dto.setTipo(dispositivo.getTipo());
        dto.setMarca(dispositivo.getMarca());
        dto.setModelo(dispositivo.getModelo());
        dto.setNumSerie(dispositivo.getNumSerie());
        dto.setDescripcion(dispositivo.getDescripcion());
        dto.setFechaRegistro(dispositivo.getFechaRegistro());

        return dto;
    }

    public static DispositivoDetalleDto convertoDispositivoDetalleDTO(Dispositivo dispositivo){
        DispositivoDetalleDto dto = new DispositivoDetalleDto();
        dto.setIdDispositivo(dispositivo.getId());
        dto.setNumeroDispositivo(dispositivo.getNumeroDispositivo());
        dto.setTipo(dispositivo.getTipo());
        dto.setMarca(dispositivo.getMarca());
        dto.setModelo(dispositivo.getModelo());
        dto.setNumSerie(dispositivo.getNumSerie());
        dto.setDescripcion(dispositivo.getDescripcion());
        dto.setFechaRegistro(dispositivo.getFechaRegistro());
        dto.setEstado(dispositivo.getOrdenTrabajos()
                .stream()
                .filter(orden ->
                                orden.getEstado() == Estado.PENDIENTE ||
                                orden.getEstado() == Estado.EN_PROCESO
                )
                .map(OrdenTrabajo::getEstado)
                .findFirst()
                .orElse(null)
        );
        dto.setIdCliente(dispositivo.getCliente().getId());
        dto.setNombreCliente(dispositivo.getCliente().getNombre());

        return dto;
    }
}
