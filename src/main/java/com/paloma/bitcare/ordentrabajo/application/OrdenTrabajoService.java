package com.paloma.bitcare.ordentrabajo.application;

import com.paloma.bitcare.cliente.domain.model.Cliente;
import com.paloma.bitcare.cliente.infrastructure.persistence.ClienteRepository;
import com.paloma.bitcare.common.enums.Estado;
import com.paloma.bitcare.dispositivo.domain.model.Dispositivo;
import com.paloma.bitcare.dispositivo.infrastructure.persistence.DispositivoRepository;
import com.paloma.bitcare.operacion.application.dto.OperacionDto;
import com.paloma.bitcare.ordentrabajo.application.dto.OrdenTrabajoDto;
import com.paloma.bitcare.common.exception.NotFoundException;
import com.paloma.bitcare.empleado.domain.model.Empleado;
import com.paloma.bitcare.empleado.infrastructure.persistence.EmpleadoRepository;
import com.paloma.bitcare.operacion.application.mapper.OperacionMapper;
import com.paloma.bitcare.ordentrabajo.application.mapper.OrdenTrabajoMapper;
import com.paloma.bitcare.operacion.domain.model.Operacion;
import com.paloma.bitcare.operacion.infrastructure.persistence.OperacionRepository;
import com.paloma.bitcare.ordentrabajo.domain.model.OrdenTrabajo;
import com.paloma.bitcare.ordentrabajo.infrastructure.persistence.OrdenTrabajoRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;


@Service
@RequiredArgsConstructor
public class OrdenTrabajoService {

    private final OrdenTrabajoRepository ordenTrabajoRepository;
    private final OperacionRepository operacionRepository;
    private final DispositivoRepository dispositivoRepository;
    private final ClienteRepository clienteRepository;
    private final EmpleadoRepository empleadoRepository;

    //Listar OrdenesTrabajo
    public List<OrdenTrabajoDto> listarOrdenTrabajo() {
        return ordenTrabajoRepository.findAll().stream()
                .map(OrdenTrabajoMapper::convertToDTO)
                .collect(Collectors.toList());
    }
    // Ver OrdenTrabajo
    public OrdenTrabajoDto verOrdenTrabajoId(Long id) {
        OrdenTrabajo ordenTrabajo = ordenTrabajoRepository.findById(id).orElseThrow(() -> new NotFoundException("Orden no econtrado"));
        return OrdenTrabajoMapper.convertToDTO(ordenTrabajo);
    }

    // CrearOrdenTrabajo, Cliente
    @Transactional
    public OrdenTrabajoDto crearOrdenTrabajo(
            OrdenTrabajoDto ordenTrabajoDto,
            Long dispositivoId,
            Long clienteId,
            Long empleadoId) {

        // 1. Buscar cliente
        Cliente cliente = clienteRepository.findById(clienteId)
                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));

        // 2. Buscar dispositivo
        Dispositivo dispositivo = dispositivoRepository.findById(dispositivoId)
                .orElseThrow(() -> new RuntimeException("Dispositivo no encontrado"));

        // 3. Comprobar que el dispositivo pertenece al cliente
        if (!dispositivo.getCliente().getId().equals(clienteId)) {
            throw new RuntimeException("El dispositivo no pertenece al cliente seleccionado");
        }

        // 4. Buscar empleado
        Empleado empleado = empleadoRepository.findById(empleadoId)
                .orElseThrow(() -> new RuntimeException("Empleado no encontrado"));

        // 5. Crear orden de trabajo
        OrdenTrabajo ordenTrabajo = new OrdenTrabajo();

        ordenTrabajo.setDescripcion(ordenTrabajoDto.getDescripcion());
        ordenTrabajo.setFechaEntrega(ordenTrabajoDto.getFechaEntrega());
        ordenTrabajo.setEstado(ordenTrabajoDto.getEstado());

        // Asociar dispositivo y empleado
        ordenTrabajo.setDispositivo(dispositivo);
        ordenTrabajo.setEmpleado(empleado);

        // 6. Guardar orden para obtener ID
        ordenTrabajo = ordenTrabajoRepository.save(ordenTrabajo);

        // 7. Generar número de orden
        ordenTrabajo.setNumeroOrden(
                String.format("OT-%05d", ordenTrabajo.getId())
        );

        // 8. Guardar nuevamente
        ordenTrabajo = ordenTrabajoRepository.save(ordenTrabajo);

        // 9. Devolver DTO
        return OrdenTrabajoMapper.convertToDTO(ordenTrabajo);
    }

    @Transactional
    public OrdenTrabajoDto actualizarEstado(Long ordenId, Estado nuevoEstado) {
        // 1. Buscar orden de trabajo
        OrdenTrabajo ordenTrabajo = ordenTrabajoRepository.findById(ordenId)
                .orElseThrow(() -> new RuntimeException("Orden de trabajo no encontrada"));

        // 2. Actualizar estado
        ordenTrabajo.setEstado(nuevoEstado);
        // 3. Guardar cambios
        OrdenTrabajo ordenActualizada =
                ordenTrabajoRepository.save(ordenTrabajo);
        // 4. Devolver DTO
        return OrdenTrabajoMapper.convertToDTO(ordenActualizada);
    }


    // AñadirOperación HECHAR UN VISTAZO, NO TERMINA DE ESTAR BIEN 
    @Transactional
    public OperacionDto crearOperacionOrdenTrabajo(Long idOrdenTrabajo, OperacionDto dto){
        OrdenTrabajo ordenTrabajo = ordenTrabajoRepository.findById(idOrdenTrabajo)
                .orElseThrow(()-> new NotFoundException("No se ha encontrado Orden de Trabajo"));
        // Crear operación
        Operacion operacion = new Operacion();
        operacion.setDescripcion(dto.getDescripcion());
        operacion.setEstado(dto.getEstado());
        if (dto.getEmpleadoId() != null) {
            Empleado empleado = empleadoRepository.findById(dto.getEmpleadoId())
                    .orElseThrow(() -> new NotFoundException("Empleado no encontrado"));
            operacion.setEmpleado(empleado);
        }
        operacion.setOrdenTrabajo(ordenTrabajo);

        // Establecer relación con la orden de trabajo
        operacion.setOrdenTrabajo(ordenTrabajo);
        ordenTrabajo.getOperaciones().add(operacion);
        // Generamos un número de operación
        ordenTrabajo.setNumeroOrden(
                String.format("OT-%05d", ordenTrabajo.getId())
        );
        // Guardar operación
        Operacion operacionGuardada = operacionRepository.save(operacion);

        return OperacionMapper.convertDTO(operacionGuardada);
    }

    // EliminarOperacion
    @Transactional
    public void eliminarOperacionOrdenTrabajo(Long idOrdenTrabajo, Long idOperacion){
        OrdenTrabajo ordenTrabajo = ordenTrabajoRepository.findById(idOrdenTrabajo)
                .orElseThrow(()-> new NotFoundException("No se encuentró Orden de Trabajo"));

        Operacion operacion = operacionRepository.findById(idOperacion)
                .orElseThrow(() -> new NotFoundException("No se econtró Operación"));

        if(!operacion.getOrdenTrabajo().getId().equals(idOrdenTrabajo)){
            throw new NotFoundException("Esta operación no pertenece a la orden de trabajo seleccionada");
        }

        ordenTrabajo.getOperaciones().remove(operacion);
        operacionRepository.delete(operacion);
    }

    // Actualizar estado de OrdenTrabajo

    // Actualizar OrdenTrabajo


}
