package com.paloma.bitcare.empleado.application;

import com.paloma.bitcare.auth.application.port.AuthRepositoryPort;
import com.paloma.bitcare.empleado.application.dto.DetalleEmpleadoDto;
import com.paloma.bitcare.empleado.application.dto.RegistroEmpleadoDto;
import com.paloma.bitcare.common.exception.EmailAlreadyExistsException;
import com.paloma.bitcare.common.exception.NotFoundException;
import com.paloma.bitcare.empleado.application.mapper.EmpleadoMapper;
import com.paloma.bitcare.empleado.application.port.EmpleadoRepositoryPort;
import com.paloma.bitcare.empleado.domain.model.Empleado;
import com.paloma.bitcare.auth.domain.model.Usuario;
import com.paloma.bitcare.empleado.infrastructure.persistence.EmpleadoRepository;
import com.paloma.bitcare.auth.infrastructure.persistence.UsuarioRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EmpleadoService {

    private final EmpleadoRepositoryPort empleadoRepositoryPort;
    private final AuthRepositoryPort authRepositoryPort;
    private final PasswordEncoder passwordEncoder;

    // Listar empleados
    public List<DetalleEmpleadoDto> listarEmpleados(){
        return empleadoRepositoryPort.findAll().stream()
                .map(EmpleadoMapper::convertToDTO)
                .collect(Collectors.toList());
    }
    // Ver empleado por id
    public DetalleEmpleadoDto verEmpleadoById(Long id){
        Empleado empleado = empleadoRepositoryPort.findById(id).orElseThrow(() -> new NotFoundException("Empleado no encontrado"));
        return EmpleadoMapper.convertToDTO(empleado);
    }

    // Agregar empleado
    @Transactional
    public DetalleEmpleadoDto registrarEmpleado(RegistroEmpleadoDto register){
        // Validar que el usuario no exista
        if(authRepositoryPort.findByEmail(register.getEmail()).isPresent()){
            throw new EmailAlreadyExistsException("El email ya está registrado");
        }
        Usuario usuario = new Usuario();
        usuario.setEmail(register.getEmail());
        usuario.setPassword(passwordEncoder.encode(register.getPassword()));
        usuario.setRoles(register.getRoles());
        usuario.setEnabled(true);

        Usuario usuarioGuardado = authRepositoryPort.save(usuario);

        Empleado empleado = new Empleado();
        empleado.setUsuario(usuarioGuardado);
        empleado.setNombre(register.getNombre());
        empleado.setApellidos(register.getApellidos());
        empleado.setTelefono(register.getTelefono());
        empleado.setEspecialidad(register.getEspecialidad());
        empleado.setDepartamento(register.getDepartamento());
        empleado.setUsuario(usuarioGuardado);
        empleado.setNumeroEmpleado(
                String.format("OT-%05d", usuarioGuardado.getId())
        );

        return EmpleadoMapper.convertToDTO(empleadoRepositoryPort.save(empleado));
    }

    // Actualizar empleado, perfil de empleado
    public DetalleEmpleadoDto actualizarEmpleado(Long id, DetalleEmpleadoDto dto){
        Empleado empleado = empleadoRepositoryPort.findById(id).orElseThrow(()-> new NotFoundException(("Empleado no encontrado")));
        empleado.setNombre(dto.getNombre());
        empleado.setApellidos(dto.getApellidos());
        empleado.setTelefono(dto.getTelefono());
        empleado.setEspecialidad(dto.getEspecialidad());
        empleado.setDepartamento(dto.getDepartamento());
        return EmpleadoMapper.convertToDTO(empleadoRepositoryPort.save(empleado));
    }

    // Eliminar empleado
    @Transactional
    public void eliminarEmpleado(Long id){
        Empleado empleado = empleadoRepositoryPort.findById(id).orElseThrow(()-> new NotFoundException("Empleado no encontrado"));

        Usuario usuario = empleado.getUsuario();
        empleadoRepositoryPort.delete(empleado);
        authRepositoryPort.delete(usuario);
    }

}
