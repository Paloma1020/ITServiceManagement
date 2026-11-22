package com.paloma.bitcare.operacion.application;

import com.paloma.bitcare.operacion.application.dto.OperacionDto;
import com.paloma.bitcare.common.exception.NotFoundException;
import com.paloma.bitcare.operacion.application.mapper.OperacionMapper;
import com.paloma.bitcare.operacion.application.port.OperacionRepositoryPort;
import com.paloma.bitcare.operacion.domain.model.Operacion;
import com.paloma.bitcare.operacion.infrastructure.persistence.OperacionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class OperacionService {
    @Autowired
    private OperacionRepositoryPort operacionRepositoryPort;

    // Listar operaciones
    public List<OperacionDto> listarOperaciones(){
        return operacionRepositoryPort.findAll().stream()
                .map(OperacionMapper::convertDTO)
                .collect(Collectors.toList());
    }
    // Ver operaciones por id
    public OperacionDto verOpertacionById(Long id){
        Operacion operacion = operacionRepositoryPort.findById(id).orElseThrow(() -> new NotFoundException("Operación no encontrada"));
        return OperacionMapper.convertDTO(operacion);
    }

    // Actualizar estado operacion

    // Actualizar operacion(descripción, marcar, tipo etc)

}
