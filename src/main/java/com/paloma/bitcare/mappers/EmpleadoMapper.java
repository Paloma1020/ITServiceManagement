package com.paloma.bitcare.mappers;

import com.paloma.bitcare.dto.empleado.DetalleEmpleadoDto;
import com.paloma.bitcare.models.Empleado;

import java.util.stream.Collectors;

public class EmpleadoMapper {
    public static DetalleEmpleadoDto convertToDTO(Empleado empleado){
        DetalleEmpleadoDto dto = new DetalleEmpleadoDto();

        dto.setNumeroEmpleado(empleado.getNumeroEmpleado());
        dto.setEmail(empleado.getUsuario().getEmail());
        dto.setNombre(empleado.getNombre());
        dto.setApellidos(empleado.getApellidos());
        dto.setTelefono(empleado.getTelefono());
        dto.setDepartamento(empleado.getDepartamento());
        dto.setEspecialidad(empleado.getEspecialidad());
        dto.setRoles(empleado.getUsuario().getRoles());
        dto.setOperacion(empleado.getOperaciones().stream()
                .map(OperacionMapper::convertDTO)
                .collect(Collectors.toList()));

        return dto;
    }
}
