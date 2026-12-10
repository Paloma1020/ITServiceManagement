package com.paloma.bitcare.cliente.application.mapper;

import com.paloma.bitcare.cliente.application.dto.DetalleClienteDto;
import com.paloma.bitcare.dispositivo.application.mapper.DispositivoMapper;
import com.paloma.bitcare.cliente.domain.model.Cliente;

import java.util.stream.Collectors;

public class ClienteMapper {

    public static DetalleClienteDto convertoDTO(Cliente cliente){
        DetalleClienteDto dto = new DetalleClienteDto();
        dto.setIdCliente(cliente.getId());
        dto.setNumeroCliente(cliente.getNumeroCliente());
        dto.setNombre(cliente.getNombre());
        dto.setApellidos(cliente.getApellidos());
        dto.setEmail(cliente.getUsuario().getEmail());
        dto.setTelefono(cliente.getTelefono());
        dto.setTelefonoEmpresa(cliente.getTelefonoEmpresa());
        dto.setDireccion(cliente.getDireccion());
        dto.setFechaNacimiento(cliente.getFechaNacimiento());
        dto.setDispositivos(cliente.getDispositivos().stream()
                .map(DispositivoMapper::convertoDispositivoDetalleDTO)
                .collect(Collectors.toList()));
        return dto;
    }
}
