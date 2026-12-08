package com.paloma.bitcare.auth.application;

import com.paloma.bitcare.auth.application.dto.PerfilDto;
import com.paloma.bitcare.auth.application.mapper.UsuarioMapper;
import com.paloma.bitcare.auth.application.port.AuthRepositoryPort;
import com.paloma.bitcare.cliente.application.port.ClienteRepositoryPort;
import com.paloma.bitcare.common.exception.NotFoundException;
import com.paloma.bitcare.cliente.domain.model.Cliente;
import com.paloma.bitcare.empleado.application.port.EmpleadoRepositoryPort;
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
    private AuthRepositoryPort authRepositoryPort;
    @Autowired
    private ClienteRepositoryPort clienteRepositoryPort;
    @Autowired
    private EmpleadoRepositoryPort empleadoRepositoryPort;

    // Ver perfil
    public PerfilDto obtenerPerfilActual(String email){
        Usuario usuario = authRepositoryPort.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Usuario no encontrado"));

        PerfilDto dto = new PerfilDto();
        dto.setEmail(usuario.getEmail());
        dto.setRole(usuario.getRoles());

        switch (usuario.getRoles()){
            case Role.CLIENTE:
                Cliente cliente = clienteRepositoryPort.findById(usuario.getId())
                        .orElseThrow(() -> new NotFoundException("Datos de cliente no encontrados"));
                return UsuarioMapper.convertirDTOCliente(usuario, cliente);
            case Role.EMPLOYEE:
            case Role.ADMIN:
                Empleado empleado = empleadoRepositoryPort.findById(usuario.getId())
                        .orElseThrow(() -> new NotFoundException("Datos de usuario no econtrados"));
                return UsuarioMapper.convertirDTOEmpleado(usuario, empleado);
            default:
                throw new IllegalArgumentException("Rol no válido");
        }
    }

    // Actualizar perfil
    public PerfilDto actualizarPerfil(String email, PerfilDto dto){
        Usuario usuario = authRepositoryPort.findByEmail(email)
                .orElseThrow(()-> new NotFoundException("usuario no encontrado"));
        switch (usuario.getRoles()){
            case Role.CLIENTE :
                Cliente cliente = clienteRepositoryPort.findById(usuario.getId())
                        .orElseThrow(() -> new NotFoundException("Datos de cliente no encontrados"));
                cliente.setNombre(dto.getNombre());
                cliente.setApellidos((dto.getApellidos()));
                cliente.setTelefono(dto.getTelefono());
                return UsuarioMapper.convertirDTOCliente(usuario, clienteRepositoryPort.save(cliente));
            case Role.EMPLOYEE:
            case Role.ADMIN:
                Empleado empleado = empleadoRepositoryPort.findById(usuario.getId())
                        .orElseThrow(()-> new NotFoundException("Datos de usuario no econtrados"));
                empleado.setNombre(dto.getNombre());
                empleado.setApellidos(dto.getApellidos());
                empleado.setTelefono(dto.getTelefono());
                empleado.setDepartamento(dto.getDepartamento());
                empleado.setEspecialidad(dto.getEspecialidad());
                return UsuarioMapper.convertirDTOEmpleado(usuario, empleadoRepositoryPort.save(empleado));
            default:
                throw new IllegalArgumentException("Rol no válido");
        }

    }


}
