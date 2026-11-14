package com.paloma.bitcare.mappers;

import com.paloma.bitcare.dto.cliente.DetalleClienteDto;
import com.paloma.bitcare.dto.dispositivo.DispositivoDetalleDto;
import com.paloma.bitcare.dto.dispositivo.DispositivoDto;
import com.paloma.bitcare.models.Cliente;
import com.paloma.bitcare.models.Dispositivo;

public class DispositivoMapper {

    public static DispositivoDto convertoDispositivoDTO(Dispositivo dispositivo){
        DispositivoDto dto = new DispositivoDto();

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

        dto.setNumeroDispositivo(dispositivo.getNumeroDispositivo());
        dto.setTipo(dispositivo.getTipo());
        dto.setMarca(dispositivo.getMarca());
        dto.setModelo(dispositivo.getModelo());
        dto.setNumSerie(dispositivo.getNumSerie());
        dto.setDescripcion(dispositivo.getDescripcion());
        dto.setFechaRegistro(dispositivo.getFechaRegistro());
        dto.setIdCliente(dispositivo.getCliente().getId());
        dto.setNombreCliente(dispositivo.getCliente().getNombre());

        return dto;
    }
}
