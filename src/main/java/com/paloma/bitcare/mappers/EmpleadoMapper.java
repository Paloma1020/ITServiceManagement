package com.paloma.bitcare.mappers;

import com.paloma.bitcare.dto.empleado.DetalleEmpleadoDto;
import com.paloma.bitcare.models.Empleado;

public class EmpleadoMapper {
    public static DetalleEmpleadoDto convertToDTO(Empleado empleado){
        DetalleEmpleadoDto dto = new DetalleEmpleadoDto();

        dto.setId(empleado.getId());
        dto.setEmail(empleado.getUsuario().getEmail());
        dto.setNombre(empleado.getNombre());
        dto.setApellidos(empleado.getApellidos());
        dto.setTelefono(empleado.getTelefono());
        dto.setDepartamento(empleado.getDepartamento());
        dto.setEspecialidad(empleado.getEspecialidad());
        dto.setOperacion(empleado.getOperaciones());

        return dto;
    }
}
