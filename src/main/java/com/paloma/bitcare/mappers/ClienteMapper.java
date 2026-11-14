package com.paloma.bitcare.mappers;

import com.paloma.bitcare.dto.cliente.DetalleClienteDto;
import com.paloma.bitcare.models.Cliente;

import java.util.stream.Collectors;

public class ClienteMapper {

    public static DetalleClienteDto convertoDTO(Cliente cliente){
        DetalleClienteDto dto = new DetalleClienteDto();

        dto.setNumeroCliente(cliente.getNumeroCliente());
        dto.setNombre(cliente.getNombre());
        dto.setApellidos(cliente.getApellidos());
        dto.setTelefono(cliente.getTelefono());
        dto.setTelefonoEmpresa(cliente.getTelefonoEmpresa());
        dto.setDireccion(cliente.getDireccion());
        dto.setFechaNacimiento(cliente.getFechaNacimiento());
        dto.setDispositivos(cliente.getDispositivos().stream()
                .map(DispositivoMapper::convertoDispositivoDTO)
                .collect(Collectors.toList()));

        return dto;
    }
}
