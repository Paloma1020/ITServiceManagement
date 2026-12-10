package com.paloma.bitcare.cliente.application;

import com.paloma.bitcare.auth.application.port.AuthRepositoryPort;
import com.paloma.bitcare.auth.domain.model.Usuario;
import com.paloma.bitcare.cliente.application.dto.DetalleClienteDto;
import com.paloma.bitcare.cliente.application.dto.RegistroClienteDto;
import com.paloma.bitcare.cliente.application.port.ClienteRepositoryPort;
import com.paloma.bitcare.cliente.domain.model.Cliente;
import com.paloma.bitcare.common.enums.Role;
import com.paloma.bitcare.dispositivo.application.dto.DispositivoDto;
import com.paloma.bitcare.common.exception.EmailAlreadyExistsException;
import com.paloma.bitcare.common.exception.NotFoundException;
import com.paloma.bitcare.cliente.application.mapper.ClienteMapper;
import com.paloma.bitcare.dispositivo.application.mapper.DispositivoMapper;
import com.paloma.bitcare.dispositivo.application.port.DispositivoRepositoryPort;
import com.paloma.bitcare.dispositivo.domain.model.Dispositivo;
import com.paloma.bitcare.cliente.infrastructure.persistence.ClienteRepository;
import com.paloma.bitcare.dispositivo.infrastructure.persistence.DispositivoRepository;
import com.paloma.bitcare.auth.infrastructure.persistence.UsuarioRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;
@Service
@RequiredArgsConstructor
public class ClienteService {

    private final AuthRepositoryPort authRepositoryPort;
    private final ClienteRepositoryPort clienteRepositoryPort;
    private final DispositivoRepositoryPort dispositivoRepositoryPort;
    private final PasswordEncoder passwordEncoder;

    // ListarCLientes
    public List<DetalleClienteDto> listarClientes(){
        return clienteRepositoryPort.findAll().stream()
                .map(ClienteMapper::convertoDTO)
                .collect(Collectors.toList());
    }
    // Ver cliente por id
    public DetalleClienteDto verClienteById(Long id){
        Cliente cliente = clienteRepositoryPort.findById(id).orElseThrow(() -> new NotFoundException("Cliente no encontrado"));
        return ClienteMapper.convertoDTO(cliente);
    }
    // Crear cliente
    @Transactional
    public DetalleClienteDto registrarCliente(RegistroClienteDto register){
        if (authRepositoryPort.findByEmail(register.getEmail()).isPresent()){
            throw new EmailAlreadyExistsException("El email ya está registrado");
        }
        Usuario usuario = new Usuario();
        usuario.setEmail(register.getEmail());
        usuario.setPassword(passwordEncoder.encode(register.getPassword()));
        usuario.setRoles(Role.CLIENTE);
        usuario.setEnabled(true);

        Usuario usuarioGuardado = authRepositoryPort.save(usuario);

        Cliente cliente = new Cliente();
        cliente.setUsuario(usuarioGuardado);
        cliente.setNombre(register.getNombre());
        cliente.setApellidos(register.getApellidos());
        cliente.setTelefono(register.getTelefono());
        cliente.setTelefonoEmpresa(register.getTelefonoEmpresa());
        cliente.setFechaNacimiento(register.getFechaNacimiento());
        cliente.setDireccion(register.getDireccion());
        cliente.setNumeroCliente(
                String.format("OT-%05d", usuarioGuardado.getId())
        );
        return ClienteMapper.convertoDTO(clienteRepositoryPort.save(cliente));
    }

    // Asignar dispositivo a cliente
    @Transactional
    public DispositivoDto agregarDispositivo(Long idCliente, DispositivoDto request){
        Cliente cliente = clienteRepositoryPort.findById(idCliente)
                .orElseThrow(() ->
                        new NotFoundException("No se encuentra este cliente")
                );
        // Crear un dispositivo
        Dispositivo dispositivo = new Dispositivo();
        dispositivo.setTipo(request.getTipo());
        dispositivo.setMarca(request.getMarca());
        dispositivo.setModelo(request.getModelo());
        dispositivo.setNumSerie(request.getNumSerie());
        dispositivo.setDescripcion(request.getDescripcion());
        // Esctablecer la relación con el cliente
        dispositivo.setCliente(cliente);
        // Añadir dispositivo a la lista del cliente
        cliente.getDispositivos().add(dispositivo);

        Dispositivo dispositivoGuardado = dispositivoRepositoryPort.save(dispositivo);
        dispositivoGuardado.setNumeroDispositivo(
                String.format("OT-%05d", dispositivoGuardado.getId())
        );
        return DispositivoMapper.convertoDispositivoDTO(dispositivoGuardado);
    }

    // Eliminar dispositivo
    @Transactional
    public void eliminarDispositivo(Long idCliente, Long idDispositivo) {
        Cliente cliente = clienteRepositoryPort.findById(idCliente).orElseThrow(() ->
                        new NotFoundException("No se encuentra este cliente")
                );
        Dispositivo dispositivo = dispositivoRepositoryPort.findById(idDispositivo).orElseThrow(() ->
                        new NotFoundException("No se encuentra este dispositivo")
                );

        if (!dispositivo.getCliente().getId().equals(idCliente)) {
            throw new NotFoundException("Este dispositivo no pertenece a este cliente");
        }

        cliente.getDispositivos().remove(dispositivo);
    }

    // Actualizar cliente
    @Transactional
    public DetalleClienteDto actualizarCliente(Long id, DetalleClienteDto dto){
        Cliente cliente = clienteRepositoryPort.findById(id).orElseThrow(()-> new NotFoundException("El cliente no existe"));
        cliente.setNombre(dto.getNombre());
        cliente.setApellidos(dto.getApellidos());
        cliente.setFechaNacimiento(dto.getFechaNacimiento());
        cliente.setDireccion(dto.getDireccion());
        cliente.setTelefono(dto.getTelefono());
        cliente.setTelefonoEmpresa(dto.getTelefonoEmpresa());
        return ClienteMapper.convertoDTO(clienteRepositoryPort.save(cliente));
    }
    // Eliminar cliente
    @Transactional
    public void eliminarCliente(Long id){
        Cliente cliente = clienteRepositoryPort.findById(id).orElseThrow(()-> new NotFoundException("El cliente no existe"));
        Usuario usuario = cliente.getUsuario();
        clienteRepositoryPort.delete(cliente);
        authRepositoryPort.delete(usuario);
    }

    // Darse de baja como cliente



}
