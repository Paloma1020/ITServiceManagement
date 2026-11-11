package com.paloma.bitcare.service;

import com.paloma.bitcare.dto.operacion.OperacionDto;
import com.paloma.bitcare.exception.NotFoundException;
import com.paloma.bitcare.mappers.OperacionMapper;
import com.paloma.bitcare.models.Operacion;
import com.paloma.bitcare.repository.OperacionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class OperacionService {
    @Autowired
    private OperacionRepository operacionRepository;

    // Listar operaciones
    public List<OperacionDto> listarOperaciones(){
        return operacionRepository.findAll().stream()
                .map(OperacionMapper::convertDTO)
                .collect(Collectors.toList());
    }
    // Ver operaciones por id
    public OperacionDto verOpertacionById(Long id){
        Operacion operacion = operacionRepository.findById(id).orElseThrow(() -> new NotFoundException("Operación no encontrada"));
        return OperacionMapper.convertDTO(operacion);
    }

    // Actualizar estado operacion

    // Actualizar operacion(descripción, marcar, tipo etc)

}
