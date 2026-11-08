package com.paloma.bitcare.security;

import com.paloma.bitcare.dto.auth.*;
import com.paloma.bitcare.exception.BadRequestException;
import com.paloma.bitcare.exception.EmailAlreadyExistsException;
import com.paloma.bitcare.exception.InvalidCredentialsException;
import com.paloma.bitcare.exception.NotFoundException;
import com.paloma.bitcare.models.Cliente;
import com.paloma.bitcare.models.Empleado;
import com.paloma.bitcare.models.Role;
import com.paloma.bitcare.models.Usuario;
import com.paloma.bitcare.repository.ClienteRepository;
import com.paloma.bitcare.repository.EmpleadoRepository;
import com.paloma.bitcare.repository.UsuarioRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;
    private final EmpleadoRepository empleadoRepository;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    public LoginResponseDto login (LoginRequestDto loginRequest){
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.email(), loginRequest.password())
            );

            String token = jwtService.generateToken(authentication);
            return new LoginResponseDto(token);

        } catch (BadCredentialsException e) {
            throw new InvalidCredentialsException("Credenciales incorrectas");
        }
    }
    @Transactional
    public RegisterResponseDto register(RegisterRequestDto registerRequest){
        if (usuarioRepository.findByEmail(registerRequest.email()).isPresent()) {
            throw new EmailAlreadyExistsException("El email ya está registrado");
        }
        Usuario usuario = new Usuario();
        usuario.setEmail(registerRequest.email());
        usuario.setPassword(passwordEncoder.encode(registerRequest.password()));
        usuario.setRoles(Role.CLIENTE);
        usuario.setEnabled(true);
        usuario.setDateRegister(LocalDate.now());
        Usuario usuarioGuardado =  usuarioRepository.save(usuario);

        Cliente cliente = new Cliente();
        cliente.setNombre(registerRequest.nombre());
        cliente.setApellidos(registerRequest.apellidos());
        cliente.setDireccion(registerRequest.direccion());
        cliente.setFechaNacimiento(registerRequest.fechaNacimiento());
        cliente.setTelefono(registerRequest.telefono());
        cliente.setTelefonoEmpresa(registerRequest.telefonoEmpresa());
        cliente.setUsuario(usuarioGuardado);

        clienteRepository.save(cliente);

        return new RegisterResponseDto("Usuario registrado correctamente");

    }

    // Ver perfil
    public PerfilDto obtenerPerfilPorEmail(String email){
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(()-> new NotFoundException("Usuario no encontrado"));

        PerfilDto dto = new PerfilDto();
        dto.setEmail(usuario.getEmail());
        dto.setRole(usuario.getRoles().name());

        switch (usuario.getRoles()){
            case Role.CLIENTE:
                Cliente cliente = clienteRepository.findById(usuario.getId())
                        .orElseThrow(() -> new NotFoundException("Datos de cliente no encontrados"));
                dto.setNombre(cliente.getNombre());
                dto.setApellidos(cliente.getApellidos());
                dto.setTelefono(cliente.getTelefono());
                break;
            case Role.EMPLOYEE:
            case Role.ADMIN:
                Empleado empleado = empleadoRepository.findById(usuario.getId())
                        .orElseThrow(() -> new NotFoundException("Datos de usuario no econtrados"));
                dto.setNombre(empleado.getNombre());
                dto.setApellidos(empleado.getApellidos());
                dto.setTelefono(empleado.getTelefono());
                dto.setDepartamento(empleado.getDepartamento());
                dto.setEspecialidad(empleado.getEspecialidad());
                break;
        }
        return dto;
    }

    // Cambiar la contraseña
    public void cambiarPassword(String email, CambiarPasswordRequestDto dto){
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Usuario no econtrado"));

        if(!passwordEncoder.matches(dto.getCurrentPassword(), usuario.getPassword())){
            throw new BadRequestException("La contraseña actual es incorrecta");
        }

        usuario.setPassword(passwordEncoder.encode(dto.getNewPassword()));
        usuarioRepository.save(usuario);
    }
}
