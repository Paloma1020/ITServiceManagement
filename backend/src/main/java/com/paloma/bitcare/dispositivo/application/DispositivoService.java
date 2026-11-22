package com.paloma.bitcare.dispositivo.application;

import com.paloma.bitcare.cliente.application.port.ClienteRepositoryPort;
import com.paloma.bitcare.dispositivo.application.dto.DispositivoDetalleDto;
import com.paloma.bitcare.dispositivo.application.dto.DispositivoDto;
import com.paloma.bitcare.common.exception.NotFoundException;
import com.paloma.bitcare.dispositivo.application.mapper.DispositivoMapper;
import com.paloma.bitcare.cliente.domain.model.Cliente;
import com.paloma.bitcare.dispositivo.application.port.DispositivoRepositoryPort;
import com.paloma.bitcare.dispositivo.domain.model.Dispositivo;
import com.paloma.bitcare.cliente.infrastructure.persistence.ClienteRepository;
import com.paloma.bitcare.dispositivo.infrastructure.persistence.DispositivoRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DispositivoService {

    private final DispositivoRepositoryPort dispositivoRepositoryPort;
    private final ClienteRepositoryPort clienteRepositoryPort;

    // Listar dispositivos
    public List<DispositivoDetalleDto> listarDispositivos() {
        return dispositivoRepositoryPort.findAll()
                .stream()
                .map(DispositivoMapper::convertoDispositivoDetalleDTO)
                .collect(Collectors.toList());
    }
    // Ver dispositivo por id/empleado/marca
    public DispositivoDetalleDto verDetalleDispositivoById(Long id) {

        Dispositivo dispositivo = dispositivoRepositoryPort.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("No se encuentra este dispositivo")
                );
        return DispositivoMapper.convertoDispositivoDetalleDTO(dispositivo);
    }

    // Actualizar dispositivo
    @Transactional
    public DispositivoDto actualizarDispositivo(Long id, DispositivoDto request) {

        Dispositivo dispositivo = dispositivoRepositoryPort.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("No se encuentra este dispositivo")
                );
        dispositivo.setMarca(request.getMarca());
        dispositivo.setModelo(request.getModelo());
        dispositivo.setNumSerie(request.getNumSerie());
        dispositivo.setDescripcion(request.getDescripcion());

        return DispositivoMapper.convertoDispositivoDTO(dispositivoRepositoryPort.save(dispositivo));
    }

    public List<DispositivoDetalleDto> obtenerDispositivosPorCliente(
            String email) {

        // Buscamos el cliente asociado al usuario autenticado
        Cliente cliente = clienteRepositoryPort.findByUsuarioEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Cliente no encontrado"));

        // Buscamos sus dispositivos
        List<Dispositivo> dispositivos =
                dispositivoRepositoryPort.findByCliente_Id(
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
