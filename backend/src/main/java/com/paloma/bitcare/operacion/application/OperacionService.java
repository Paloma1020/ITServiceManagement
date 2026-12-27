package com.paloma.bitcare.operacion.application;

import com.paloma.bitcare.auth.application.port.AuthRepositoryPort;
import com.paloma.bitcare.auth.domain.model.Usuario;
import com.paloma.bitcare.auth.infrastructure.persistence.UsuarioRepository;
import com.paloma.bitcare.common.enums.Estado;
import com.paloma.bitcare.empleado.application.port.EmpleadoRepositoryPort;
import com.paloma.bitcare.empleado.domain.model.Empleado;
import com.paloma.bitcare.empleado.infrastructure.persistence.EmpleadoRepository;
import com.paloma.bitcare.operacion.application.dto.DetalleOperacionDto;
import com.paloma.bitcare.operacion.application.dto.OperacionDto;
import com.paloma.bitcare.common.exception.NotFoundException;
import com.paloma.bitcare.operacion.application.mapper.OperacionMapper;
import com.paloma.bitcare.operacion.application.port.OperacionRepositoryPort;
import com.paloma.bitcare.operacion.domain.model.Operacion;
import com.paloma.bitcare.operacion.infrastructure.persistence.OperacionRepository;
import com.paloma.bitcare.ordentrabajo.application.dto.OrdenTrabajoDto;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class OperacionService {
    @Autowired
    private OperacionRepositoryPort operacionRepositoryPort;

    @Autowired
    private EmpleadoRepositoryPort empleadoRepositoryPort;

    @Autowired
    private AuthRepositoryPort authRepositoryPort;

    // Listar operaciones
    public List<OperacionDto> listarOperaciones(){
        return operacionRepositoryPort.findAll().stream()
                .map(OperacionMapper::convertDTO)
                .collect(Collectors.toList());
    }
    // Ver operaciones por id
    public DetalleOperacionDto verOpertacionById(Long id){
        Operacion operacion = operacionRepositoryPort.findById(id).orElseThrow(() -> new NotFoundException("Operación no encontrada"));
        return OperacionMapper.convertDetalleDispositivoDTO(operacion);
    }

    // Actualizar estado operacion
    @Transactional
    public OperacionDto actualizarEstado(Long operacionId, Estado nuevoEstado){
        Operacion operacion = operacionRepositoryPort.findById(operacionId)
                .orElseThrow(()-> new NotFoundException("Operación no encontrada"));
        operacion.setEstado(nuevoEstado);
        Operacion operacionActualizada = operacionRepositoryPort.save(operacion);
        return OperacionMapper.convertDTO(operacionActualizada);
    }

    // Actualizar operacion(descripción, marcar, tipo etc)
    @Transactional
    public OperacionDto actualizarOperacion(Long id, OperacionDto dto){
        Operacion operacion = operacionRepositoryPort.findById(id)
                .orElseThrow(()-> new NotFoundException("Operación no encontrada"));

        Empleado empleado = empleadoRepositoryPort.findById(dto.getEmpleadoId())
                .orElseThrow(() -> new NotFoundException("Empleado no encontrado"));
        operacion.setDescripcion(dto.getDescripcion());
        operacion.setEstado(dto.getEstado());
        operacion.setEmpleado(empleado);
        operacion = operacionRepositoryPort.save(operacion);
        return OperacionMapper.convertDTO(operacion);
    }

    // Listar las propias operaciones
    public List<OperacionDto> listarMisOperaciones(String email) {
        Usuario usuario = authRepositoryPort.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Usuario no encontrado"));
        return operacionRepositoryPort.findByEmpleadoUsuarioId(usuario.getId()).stream()
                .map(OperacionMapper::convertDTO)
                .collect(Collectors.toList());
    }

}
