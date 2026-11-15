package com.paloma.bitcare.auth.application;

import com.paloma.bitcare.auth.application.dto.PerfilDto;
import com.paloma.bitcare.common.exception.NotFoundException;
import com.paloma.bitcare.cliente.domain.model.Cliente;
import com.paloma.bitcare.empleado.domain.model.Empleado;
import com.paloma.bitcare.common.enums.Role;
import com.paloma.bitcare.auth.domain.model.Usuario;
import com.paloma.bitcare.cliente.infrastructure.persistence.ClienteRepository;
import com.paloma.bitcare.empleado.infrastructure.persistence.EmpleadoRepository;
import com.paloma.bitcare.auth.infrastructure.persistence.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UsuarioService {
    @Autowired
    private UsuarioRepository usuarioRepository;
    @Autowired
    private ClienteRepository clienteRepository;
    @Autowired
    private EmpleadoRepository empleadoRepository;

    // Ver perfil
    public PerfilDto obtenerPerfilActual(String email){
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Usuario no encontrado"));

        PerfilDto dto = new PerfilDto();
        dto.setEmail(usuario.getEmail());
        dto.setRole(usuario.getRoles().name());

        switch (usuario.getRoles()){
            case Role.CLIENTE:
                Cliente cliente = clienteRepository.findById(usuario.getId())
                        .orElseThrow(() -> new NotFoundException("Datos de cliente no encontrados"));
                dto.setNombre(cliente.getNombre());
                dto.setApellidos(cliente.getApellidos());
                dto.setTelefono(cliente.getTelefono());
                break;
            case Role.EMPLOYEE:
            case Role.ADMIN:
                Empleado empleado = empleadoRepository.findById(usuario.getId())
                        .orElseThrow(() -> new NotFoundException("Datos de usuario no econtrados"));
                dto.setNombre(empleado.getNombre());
                dto.setApellidos(empleado.getApellidos());
                dto.setTelefono(empleado.getTelefono());
                dto.setDepartamento(empleado.getDepartamento());
                dto.setEspecialidad(empleado.getEspecialidad());
                break;
        }
        return dto;
    }

    // Actualizar perfil
    public PerfilDto actualizarPerfil(Long idUsuario, PerfilDto dto){
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(()-> new NotFoundException("usuario no encontrado"));
        switch (usuario.getRoles()){
            case Role.CLIENTE :
                Cliente cliente = clienteRepository.findById(usuario.getId())
                        .orElseThrow(() -> new NotFoundException("Datos de cliente no encontrados"));
                cliente.setNombre(dto.getNombre());
                cliente.setApellidos((dto.getApellidos()));
                cliente.setTelefono(dto.getTelefono());
                clienteRepository.save(cliente);
                break;
            case Role.EMPLOYEE:
            case Role.ADMIN:
                Empleado empleado = empleadoRepository.findById(usuario.getId())
                        .orElseThrow(()-> new NotFoundException("Datos de usuario no econtrados"));
                empleado.setNombre(dto.getNombre());
                empleado.setApellidos(dto.getApellidos());
                empleado.setTelefono(dto.getTelefono());
                empleado.setDepartamento(dto.getDepartamento());
                empleado.setEspecialidad(dto.getEspecialidad());
                empleadoRepository.save(empleado);
                break;
        }
        return dto;
    }


}
