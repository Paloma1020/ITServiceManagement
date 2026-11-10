package com.paloma.bitcare.service;

import com.paloma.bitcare.dto.auth.RegisterRequestDto;
import com.paloma.bitcare.dto.cliente.DetalleClienteDto;
import com.paloma.bitcare.dto.cliente.RegistroClienteDto;
import com.paloma.bitcare.dto.dispositivo.DispositivoDto;
import com.paloma.bitcare.dto.empleado.DetalleEmpleadoDto;
import com.paloma.bitcare.exception.EmailAlreadyExistsException;
import com.paloma.bitcare.exception.NotFoundException;
import com.paloma.bitcare.mappers.ClienteMapper;
import com.paloma.bitcare.mappers.EmpleadoMapper;
import com.paloma.bitcare.models.*;
import com.paloma.bitcare.repository.ClienteRepository;
import com.paloma.bitcare.repository.DispositivoRepository;
import com.paloma.bitcare.repository.EmpleadoRepository;
import com.paloma.bitcare.repository.UsuarioRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
@Service
public class ClienteService {

    @Autowired
    private UsuarioRepository usuarioRepository;
    @Autowired
    private ClienteRepository clienteRepository;
    @Autowired
    private DispositivoRepository dispositivoRepository;

    // ListarCLientes
    public List<DetalleClienteDto> findAll(){
        return clienteRepository.findAll().stream()
                .map(ClienteMapper::convertoDTO)
                .collect(Collectors.toList());
    }
    // Ver cliente por id
    public DetalleClienteDto findById(Long id){
        Cliente cliente = clienteRepository.findById(id).orElseThrow(() -> new NotFoundException("Cliente no encontrado"));
        return ClienteMapper.convertoDTO(cliente);
    }
    // Crear cliente
    public DetalleClienteDto registrarCliente(RegistroClienteDto register){
        if (usuarioRepository.findByEmail(register.getEmail()).isPresent()){
            throw new EmailAlreadyExistsException("El email ya está registrado");
        }

        Usuario usuario = new Usuario();
        usuario.setEmail(register.getEmail());
        usuario.setPassword(register.getPassword());
        usuario.setRoles(Role.CLIENTE);
        usuario.setEnabled(true);

        Usuario clienteGuardado = usuarioRepository.save(usuario);

        Cliente cliente = new Cliente();
        cliente.setNombre(register.getNombre());
        cliente.setApellidos(register.getApellidos());
        cliente.setTelefono(register.getTelefono());
        cliente.setTelefonoEmpresa(register.getTelefonoEmpresa());
        cliente.setDireccion(register.getDireccion());

        return ClienteMapper.convertoDTO(clienteRepository.save(cliente));
    }

    // Asignar dispositivo a cliente
    @Transactional
    public DispositivoDto agregarDispositivo(Long idCliente, DispositivoDto request){
        Cliente cliente = clienteRepository.findById(idCliente)
                .orElseThrow(() ->
                        new NotFoundException("No se encuentra este cliente")
                );
        // Crear un dispositivo
        Dispositivo dispositivo = new Dispositivo();
        dispositivo.setMarca(request.getMarca());
        dispositivo.setModelo(request.getModelo());
        dispositivo.setNumSerie(request.getNumSerie());
        dispositivo.setDescripcion(request.getDescripcion());
        // Esctablecer la relación con el cliente
        dispositivo.setCliente(cliente);
        // Añadir dispositivo a la lista del cliente
        cliente.getDispositivos().add(dispositivo);

        dispositivoRepository.save(dispositivo);
        // Devolver el DTO
        DispositivoDto response = new DispositivoDto();
        response.setId(dispositivo.getId());
        response.setMarca(dispositivo.getMarca());
        response.setModelo(dispositivo.getModelo());
        response.setNumSerie(dispositivo.getNumSerie());
        response.setDescripcion(dispositivo.getDescripcion());

        return response;
    }

    // Eliminar dispositivo
    @Transactional
    public void eliminarDispositivo(Long idCliente, Long idDispositivo) {

        Cliente cliente = clienteRepository.findById(idCliente)
                .orElseThrow(() ->
                        new NotFoundException("No se encuentra este cliente")
                );

        Dispositivo dispositivo = dispositivoRepository.findById(idDispositivo)
                .orElseThrow(() ->
                        new NotFoundException("No se encuentra este dispositivo")
                );

        if (!dispositivo.getCliente().getId().equals(idCliente)) {
            throw new NotFoundException(
                    "Este dispositivo no pertenece a este cliente"
            );
        }

        cliente.getDispositivos().remove(dispositivo);
        dispositivoRepository.delete(dispositivo);
    }

    // Actualizar cliente
    @Transactional
    public DetalleClienteDto actualizarCliente(Long id, DetalleClienteDto dto){
        Cliente cliente = clienteRepository.findById(id).orElseThrow(()-> new NotFoundException("El cliente no existe"));
        cliente.setNombre(dto.getNombre());
        cliente.setApellidos(dto.getApellidos());
        cliente.setFechaNacimiento(dto.getFechaNacimiento());
        cliente.setDireccion(dto.getDireccion());
        cliente.setTelefono(dto.getTelefono());
        cliente.setTelefonoEmpresa(dto.getTelefonoEmpresa());
        return ClienteMapper.convertoDTO(clienteRepository.save(cliente));
    }
    // Eliminar cliente
    public void eliminarCliente(Long id){
        Cliente cliente = clienteRepository.findById(id).orElseThrow(()-> new NotFoundException("El cliente no existe"));
        clienteRepository.delete(cliente);
    }

    // Darse de baja como cliente



}
