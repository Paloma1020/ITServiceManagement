package com.paloma.bitcare.service;

import com.paloma.bitcare.dto.operacion.OperacionDto;
import com.paloma.bitcare.dto.ordentrabajo.OrdenTrabajoDto;
import com.paloma.bitcare.exception.NotFoundException;
import com.paloma.bitcare.mappers.OrdenTrabajoMapper;
import com.paloma.bitcare.models.Operacion;
import com.paloma.bitcare.models.OrdenTrabajo;
import com.paloma.bitcare.repository.OperacionRepository;
import com.paloma.bitcare.repository.OrdenTrabajoRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;


@Service
public class OrdenTrabajoService {

    @Autowired
    private OrdenTrabajoRepository ordenTrabajoRepository;

    @Autowired
    private OperacionRepository operacionRepository;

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
    public OrdenTrabajoDto crearOrdenTrabajo (OrdenTrabajoDto dto){

        OrdenTrabajo ordenTrabajo = new OrdenTrabajo();
        ordenTrabajo.setDescripcion(dto.getDescipcion());
        ordenTrabajo.setFechaEntrega(dto.getFechaEntrega());
        ordenTrabajo.setEstado(dto.getEstado());
        ordenTrabajo.setDispositivo(ordenTrabajo.getDispositivo());

        return OrdenTrabajoMapper.convertToDTO(ordenTrabajoRepository.save(ordenTrabajo));

    }
    // AñadirOperación
    @Transactional
    public OperacionDto crearOperacionOrdenTrabajo(Long idOrdenTrabajo, OperacionDto dto){
        OrdenTrabajo ordenTrabajo = ordenTrabajoRepository.findById(idOrdenTrabajo)
                .orElseThrow(()-> new NotFoundException("No se ha encontrado Orden de Trabajo"));
        // Crear operación
        Operacion operacion = new Operacion();
        operacion.setDescripcion(dto.getDescripcion());
        operacion.setEstado(dto.getEstado());
        operacion.setEmpleado(dto.getEmpleado());
        operacion.setOrdenTrabajo(ordenTrabajo);

        ordenTrabajo.getOperaciones().add(operacion);
        operacionRepository.save(operacion);
        return OrdenTrabajoMapper.convertToDTO(ordenTrabajo);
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
