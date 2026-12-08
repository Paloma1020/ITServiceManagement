package com.paloma.bitcare.ordentrabajo.application;

import com.paloma.bitcare.auth.application.port.AuthRepositoryPort;
import com.paloma.bitcare.cliente.application.port.ClienteRepositoryPort;
import com.paloma.bitcare.auth.domain.model.Usuario;
import com.paloma.bitcare.auth.infrastructure.persistence.UsuarioRepository;
import com.paloma.bitcare.cliente.domain.model.Cliente;
import com.paloma.bitcare.cliente.infrastructure.persistence.ClienteRepository;
import com.paloma.bitcare.common.enums.Estado;
import com.paloma.bitcare.dispositivo.application.port.DispositivoRepositoryPort;
import com.paloma.bitcare.dispositivo.domain.model.Dispositivo;
import com.paloma.bitcare.dispositivo.infrastructure.persistence.DispositivoRepository;
import com.paloma.bitcare.empleado.application.port.EmpleadoRepositoryPort;
import com.paloma.bitcare.notificacion.application.NotificacionService;
import com.paloma.bitcare.notificacion.application.port.NotificacionRepositoryPort;
import com.paloma.bitcare.operacion.application.dto.OperacionDto;
import com.paloma.bitcare.operacion.application.port.OperacionRepositoryPort;
import com.paloma.bitcare.ordentrabajo.application.dto.OrdenTrabajoDto;
import com.paloma.bitcare.common.exception.NotFoundException;
import com.paloma.bitcare.empleado.domain.model.Empleado;
import com.paloma.bitcare.empleado.infrastructure.persistence.EmpleadoRepository;
import com.paloma.bitcare.operacion.application.mapper.OperacionMapper;
import com.paloma.bitcare.ordentrabajo.application.dto.OrdenTrabajoResponse;
import com.paloma.bitcare.ordentrabajo.application.dto.OrdenTrabajoUpdateDto;
import com.paloma.bitcare.ordentrabajo.application.mapper.OrdenTrabajoMapper;
import com.paloma.bitcare.operacion.domain.model.Operacion;
import com.paloma.bitcare.operacion.infrastructure.persistence.OperacionRepository;
import com.paloma.bitcare.ordentrabajo.application.port.OrdenTrabajoRepositoryPort;
import com.paloma.bitcare.ordentrabajo.domain.model.OrdenTrabajo;
import com.paloma.bitcare.ordentrabajo.infrastructure.persistence.OrdenTrabajoRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;


@Service
@RequiredArgsConstructor
public class OrdenTrabajoService {

    private final OrdenTrabajoRepositoryPort ordenTrabajoRepositoryPort;
    private final OperacionRepositoryPort operacionRepositoryPort;
    private final DispositivoRepositoryPort dispositivoRepositoryPort;
    private final ClienteRepositoryPort clienteRepositoryPort;
    private final EmpleadoRepositoryPort empleadoRepositoryPort;
    private final NotificacionService notificacionService;
    private final AuthRepositoryPort authRepositoryPort;

    //Listar OrdenesTrabajo
    public List<OrdenTrabajoResponse> listarOrdenTrabajo() {
        return ordenTrabajoRepositoryPort.findAll().stream()
                .map(OrdenTrabajoMapper::convertToDTO_OrdenTrabajo)
                .collect(Collectors.toList());
    }
    // Ver OrdenTrabajo
    public OrdenTrabajoResponse verOrdenTrabajoId(Long id) {
        OrdenTrabajo ordenTrabajo = ordenTrabajoRepositoryPort.findById(id).orElseThrow(() -> new NotFoundException("Orden no econtrado"));
        return OrdenTrabajoMapper.convertToDTO_OrdenTrabajo(ordenTrabajo);
    }

    @Transactional
    public OrdenTrabajoResponse crearOrdenTrabajo(OrdenTrabajoDto ordenTrabajoDto) {
        // 1. Buscar cliente
        Cliente cliente = clienteRepositoryPort.findById(ordenTrabajoDto.getClienteId())
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));
        // 2. Buscar dispositivo
        Dispositivo dispositivo = dispositivoRepositoryPort.findById(ordenTrabajoDto.getDispositivoId())
                .orElseThrow(() -> new RuntimeException("Dispositivo no encontrado"));

        // 3. Comprobar que el dispositivo pertenece al cliente
        if (!dispositivo.getCliente().getId().equals(ordenTrabajoDto.getClienteId())) {
            throw new RuntimeException("El dispositivo no pertenece al cliente seleccionado");
        }
        // 4. Comprobamos si el dispositivo ta tiene una orden abierta
        List<Estado> estadosAbiertos = List.of(
                Estado.PENDIENTE,
                Estado.EN_PROCESO
        );

        Optional<OrdenTrabajo> ordenAbierta =
                ordenTrabajoRepositoryPort.findFirstByDispositivoIdAndEstadoIn(
                        dispositivo.getId(),
                        estadosAbiertos
                );

        if (ordenAbierta.isPresent()) {
            throw new RuntimeException(
                    "El dispositivo ya tiene una orden de trabajo abierta. " +
                            "Número de orden: " +
                            ordenAbierta.get().getNumeroOrden() +
                            " - Estado: " +
                            ordenAbierta.get().getEstado()
            );
        }

        // 5. Buscar empleado
        Empleado empleado = empleadoRepositoryPort.findById(ordenTrabajoDto.getEmpleadoId())
                .orElseThrow(() -> new RuntimeException("Empleado no encontrado"));

        // 5. Crear orden de trabajo
        OrdenTrabajo ordenTrabajo = new OrdenTrabajo();
        ordenTrabajo.setDescripcion(ordenTrabajoDto.getDescripcion());
        ordenTrabajo.setFechaEntrega(ordenTrabajoDto.getFechaEntrega());
        ordenTrabajo.setEstado(ordenTrabajoDto.getEstado());

        // 6. Asociar dispositivo y empleado
        ordenTrabajo.setDispositivo(dispositivo);
        ordenTrabajo.setEmpleado(empleado);

        // 7. Guardar orden para obtener ID
        ordenTrabajo = ordenTrabajoRepositoryPort.save(ordenTrabajo);

        // 8. Generar número de orden
        ordenTrabajo.setNumeroOrden(
                String.format("OT-%05d", ordenTrabajo.getId())
        );

        // 9. Guardar nuevamente
        ordenTrabajo = ordenTrabajoRepositoryPort.save(ordenTrabajo);

        // 10. Devolver DTO
        return OrdenTrabajoMapper.convertToDTO_OrdenTrabajo(ordenTrabajo);
    }


    @Transactional
    public OrdenTrabajoResponse actualizarEstado(Long ordenId, Estado nuevoEstado) {
        OrdenTrabajo ordenTrabajo = ordenTrabajoRepositoryPort.findById(ordenId)
                .orElseThrow(() -> new RuntimeException("Orden de trabajo no encontrada"));

        ordenTrabajo.setEstado(nuevoEstado);
        OrdenTrabajo ordenActualizada =
                ordenTrabajoRepositoryPort.save(ordenTrabajo);
        notificacionService.crearNotificacion(ordenActualizada);
        return OrdenTrabajoMapper.convertToDTO_OrdenTrabajo(ordenActualizada);
    }


    // AñadirOperación HECHAR UN VISTAZO, NO TERMINA DE ESTAR BIEN 
    @Transactional
    public OperacionDto crearOperacionOrdenTrabajo(Long idOrdenTrabajo, OperacionDto dto){
        OrdenTrabajo ordenTrabajo = ordenTrabajoRepositoryPort.findById(idOrdenTrabajo)
                .orElseThrow(()-> new NotFoundException("No se ha encontrado Orden de Trabajo"));
        // Crear operación
        Operacion operacion = new Operacion();
        operacion.setDescripcion(dto.getDescripcion());
        operacion.setEstado(dto.getEstado());
        if (dto.getEmpleadoId() != null) {
            Empleado empleado = empleadoRepositoryPort.findById(dto.getEmpleadoId())
                    .orElseThrow(() -> new NotFoundException("Empleado no encontrado"));
            operacion.setEmpleado(empleado);
        }
        operacion.setOrdenTrabajo(ordenTrabajo);

        // Establecer relación con la orden de trabajo
        operacion.setOrdenTrabajo(ordenTrabajo);
        ordenTrabajo.getOperaciones().add(operacion);

        // Guardar operación
        Operacion operacionGuardada = operacionRepositoryPort.save(operacion);
        operacion.setNumeroOperacion(
                String.format("OT-%05d", operacion.getId())
        );

        return OperacionMapper.convertDTO(operacionGuardada);
    }

    // EliminarOperacion
    @Transactional
    public void eliminarOperacionOrdenTrabajo(Long idOrdenTrabajo, Long idOperacion){
        OrdenTrabajo ordenTrabajo = ordenTrabajoRepositoryPort.findById(idOrdenTrabajo)
                .orElseThrow(()-> new NotFoundException("No se encuentró Orden de Trabajo"));

        Operacion operacion = operacionRepositoryPort.findById(idOperacion)
                .orElseThrow(() -> new NotFoundException("No se econtró Operación"));

        if(!operacion.getOrdenTrabajo().getId().equals(idOrdenTrabajo)){
            throw new NotFoundException("Esta operación no pertenece a la orden de trabajo seleccionada");
        }

        ordenTrabajo.getOperaciones().remove(operacion);
        operacionRepositoryPort.delete(operacion);
    }
    // Eliminar Orden de Trabajo
    @Transactional
    public void eliminarOrdenTrabajo(Long id) {

        OrdenTrabajo ordenTrabajo = ordenTrabajoRepositoryPort.findById(id)
                .orElseThrow(() -> new NotFoundException("Orden de trabajo no encontrada"));
       ordenTrabajoRepositoryPort.delete(ordenTrabajo);
    }

    // Actualizar Orden de trabajo
    @Transactional
    public OrdenTrabajoResponse actualizarOrdenTrabajo(
            Long id, OrdenTrabajoUpdateDto dto) {

        OrdenTrabajo ordenTrabajo = ordenTrabajoRepositoryPort.findById(id)
                .orElseThrow(() -> new NotFoundException("Orden de trabajo no encontrada"));

        Empleado empleado = empleadoRepositoryPort.findById(dto.getIdEmpleado())
                .orElseThrow(() -> new NotFoundException("Empleado no encontrado"));

        ordenTrabajo.setDescripcion(dto.getDescripcion());
        ordenTrabajo.setFechaEntrega(dto.getFechaEntrega());
        ordenTrabajo.setEmpleado(empleado);

        ordenTrabajo = ordenTrabajoRepositoryPort.save(ordenTrabajo);

        return OrdenTrabajoMapper.convertToDTO_OrdenTrabajo(ordenTrabajo);
    }

    //Listar OrdenesTrabajo por usuario
    public List<OrdenTrabajoResponse> listarMisOrdenTrabajo(String email) {
        Usuario usuario = authRepositoryPort.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Usuario no encontrado"));
        return ordenTrabajoRepositoryPort.findByEmpleadoUsuarioId(usuario.getId()).stream()
                .map(OrdenTrabajoMapper::convertToDTO_OrdenTrabajo)
                .collect(Collectors.toList());
    }



}
