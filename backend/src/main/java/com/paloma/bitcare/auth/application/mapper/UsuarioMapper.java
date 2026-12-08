package com.paloma.bitcare.auth.application.mapper;

import com.paloma.bitcare.auth.application.dto.PerfilDto;
import com.paloma.bitcare.auth.domain.model.Usuario;
import com.paloma.bitcare.cliente.domain.model.Cliente;
import com.paloma.bitcare.empleado.domain.model.Empleado;

public class UsuarioMapper {

    public static PerfilDto convertirDTOCliente(Usuario usuario, Cliente cliente) {
        PerfilDto dto = new PerfilDto();

        dto.setEmail(usuario.getEmail());
        dto.setRole(usuario.getRoles());
        dto.setNombre(cliente.getNombre());
        dto.setApellidos(cliente.getApellidos());
        dto.setTelefono(cliente.getTelefono());

        return dto;
    }
    public static PerfilDto convertirDTOEmpleado(Usuario usuario, Empleado empleado) {
        PerfilDto dto = new PerfilDto();

        dto.setEmail(usuario.getEmail());
        dto.setRole(usuario.getRoles());
        dto.setNombre(empleado.getNombre());
        dto.setApellidos(empleado.getApellidos());
        dto.setTelefono(empleado.getTelefono());
        dto.setDepartamento(empleado.getDepartamento());
        dto.setEspecialidad(empleado.getEspecialidad());

        return dto;
    }
}
