package com.paloma.bitcare.service;

import com.paloma.bitcare.dto.auth.PerfilDto;
import com.paloma.bitcare.exception.NotFoundException;
import com.paloma.bitcare.models.Cliente;
import com.paloma.bitcare.models.Empleado;
import com.paloma.bitcare.models.Role;
import com.paloma.bitcare.models.Usuario;
import com.paloma.bitcare.repository.ClienteRepository;
import com.paloma.bitcare.repository.EmpleadoRepository;
import com.paloma.bitcare.repository.UsuarioRepository;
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
    public PerfilDto obtenerPerfilPorId(Long idUsuario){
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(()-> new NotFoundException("Usuario no encontrado"));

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
