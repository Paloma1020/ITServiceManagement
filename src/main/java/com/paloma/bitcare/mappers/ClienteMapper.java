package com.paloma.bitcare.mappers;

import com.paloma.bitcare.dto.cliente.DetalleClienteDto;
import com.paloma.bitcare.models.Cliente;

public class ClienteMapper {

    public static DetalleClienteDto convertoDTO(Cliente cliente){
        DetalleClienteDto dto = new DetalleClienteDto();

        dto.setId(cliente.getId());
        dto.setNombre(cliente.getNombre());
        dto.setApellidos(cliente.getApellidos());
        dto.setTelefono(cliente.getTelefono());
        dto.setTelefonoEmpresa(cliente.getTelefonoEmpresa());
        dto.setDireccion(cliente.getDireccion());
        dto.setFechaNacimiento(cliente.getFechaNacimiento());
        dto.setDispositivos(cliente.getDispositivos());

        return dto;
    }
}
