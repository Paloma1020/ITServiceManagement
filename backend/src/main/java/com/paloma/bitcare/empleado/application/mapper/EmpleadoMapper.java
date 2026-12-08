package com.paloma.bitcare.empleado.application.mapper;

import com.paloma.bitcare.empleado.application.dto.DetalleEmpleadoDto;
import com.paloma.bitcare.operacion.application.mapper.OperacionMapper;
import com.paloma.bitcare.empleado.domain.model.Empleado;

import java.util.stream.Collectors;

public class EmpleadoMapper {
    public static DetalleEmpleadoDto convertToDTO(Empleado empleado){
        DetalleEmpleadoDto dto = new DetalleEmpleadoDto();
        dto.setIdEmpleado(empleado.getId());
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
