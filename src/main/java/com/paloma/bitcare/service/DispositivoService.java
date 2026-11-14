package com.paloma.bitcare.service;

import com.paloma.bitcare.dto.dispositivo.DispositivoDetalleDto;
import com.paloma.bitcare.dto.dispositivo.DispositivoDto;
import com.paloma.bitcare.exception.NotFoundException;
import com.paloma.bitcare.mappers.DispositivoMapper;
import com.paloma.bitcare.models.Cliente;
import com.paloma.bitcare.models.Dispositivo;
import com.paloma.bitcare.repository.ClienteRepository;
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
    @Autowired
    private ClienteRepository clienteRepository;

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

        return DispositivoMapper.convertoDispositivoDTO(dispositivoRepository.save(dispositivo));
    }

    public List<DispositivoDetalleDto> obtenerDispositivosPorCliente(
            String email) {

        // Buscamos el cliente asociado al usuario autenticado
        Cliente cliente = clienteRepository.findByUsuarioEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Cliente no encontrado"));

        // Buscamos sus dispositivos
        List<Dispositivo> dispositivos =
                dispositivoRepository. findByCliente_Id(
                        cliente.getId()
                );

        // Convertimos las entidades en DTO
        return dispositivos.stream()
                .map(dispositivo -> {
                    DispositivoDetalleDto dto =
                            new DispositivoDetalleDto();

                    dto.setNumeroDispositivo(
                            dispositivo.getNumeroDispositivo());
                    dto.setTipo(dispositivo.getTipo());
                    dto.setMarca(dispositivo.getMarca());
                    dto.setModelo(dispositivo.getModelo());
                    dto.setNumSerie(dispositivo.getNumSerie());
                    dto.setDescripcion(dispositivo.getDescripcion());
                    dto.setFechaRegistro(dispositivo.getFechaRegistro());

                    dto.setIdCliente(cliente.getId());
                    dto.setNombreCliente(cliente.getNombre());

                    return dto;
                })
                .toList();
    }


}
