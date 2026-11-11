package com.paloma.bitcare.service;

import com.paloma.bitcare.dto.dispositivo.DispositivoDetalleDto;
import com.paloma.bitcare.dto.dispositivo.DispositivoDto;
import com.paloma.bitcare.exception.NotFoundException;
import com.paloma.bitcare.mappers.DispositivoMapper;
import com.paloma.bitcare.models.Dispositivo;
import com.paloma.bitcare.repository.DispositivoRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DispositivoService {

    @Autowired
    private DispositivoRepository dispositivoRepository;
    // Listar dispositivos
    public List<DispositivoDetalleDto> listarDispositivos() {
        return dispositivoRepository.findAll()
                .stream()
                .map(DispositivoMapper::convertoDispositivoDetalleDTO)
                .collect(Collectors.toList());
    }
    // Ver dispositivo por id/empleado/marca
    public DispositivoDetalleDto verDetalleDispositivoById(Long id) {

        Dispositivo dispositivo = dispositivoRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("No se encuentra este dispositivo")
                );
        return DispositivoMapper.convertoDispositivoDetalleDTO(dispositivo);
    }

    // Actualizar dispositivo
    @Transactional
    public DispositivoDto actualizarDispositivo(Long id, DispositivoDto request) {

        Dispositivo dispositivo = dispositivoRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("No se encuentra este dispositivo")
                );

        dispositivo.setMarca(request.getMarca());
        dispositivo.setModelo(request.getModelo());
        dispositivo.setNumSerie(request.getNumSerie());
        dispositivo.setDescripcion(request.getDescripcion());

        dispositivoRepository.save(dispositivo);

        DispositivoDto dto = new DispositivoDto();

        dto.setMarca(dispositivo.getMarca());
        dto.setModelo(dispositivo.getModelo());
        dto.setNumSerie(dispositivo.getNumSerie());
        dto.setDescripcion(dispositivo.getDescripcion());

        return dto;
    }
}
