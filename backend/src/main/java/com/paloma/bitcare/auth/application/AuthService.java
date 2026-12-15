package com.paloma.bitcare.auth.application;

import com.paloma.bitcare.auth.application.dto.*;
import com.paloma.bitcare.auth.application.port.AuthRepositoryPort;
import com.paloma.bitcare.cliente.application.port.ClienteRepositoryPort;
import com.paloma.bitcare.common.exception.BadRequestException;
import com.paloma.bitcare.common.exception.EmailAlreadyExistsException;
import com.paloma.bitcare.common.exception.InvalidCredentialsException;
import com.paloma.bitcare.common.exception.NotFoundException;
import com.paloma.bitcare.cliente.domain.model.Cliente;
import com.paloma.bitcare.common.enums.Role;
import com.paloma.bitcare.auth.domain.model.Usuario;
import com.paloma.bitcare.cliente.infrastructure.persistence.ClienteRepository;
import com.paloma.bitcare.empleado.infrastructure.persistence.EmpleadoRepository;
import com.paloma.bitcare.auth.infrastructure.persistence.UsuarioRepository;
import com.paloma.bitcare.common.security.JwtService;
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
    private final AuthRepositoryPort authRepositoryPort;
    private final ClienteRepositoryPort clienteRepositoryPort;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    public LoginResponseDto login (LoginRequestDto loginRequest){
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.email(), loginRequest.password())
            );

            String token = jwtService.generateToken(authentication);
            Role role = authentication.getAuthorities()
                    .stream()
                    .findFirst()
                    .map(authority -> Role.valueOf(
                            authority.getAuthority().replace("ROLE_", "")
                    ))
                    .orElseThrow(() -> new IllegalStateException("Usuario sin rol asignado"));
            return new LoginResponseDto(token, role);

        } catch (BadCredentialsException e) {
            throw new InvalidCredentialsException("Credenciales incorrectas");
        }
    }
    @Transactional
    public RegisterResponseDto register(RegisterRequestDto registerRequest){
        if (authRepositoryPort.findByEmail(registerRequest.email()).isPresent()) {
            throw new EmailAlreadyExistsException("El email ya está registrado");
        }
        Usuario usuario = new Usuario();
        usuario.setEmail(registerRequest.email());
        usuario.setPassword(passwordEncoder.encode(registerRequest.password()));
        usuario.setRoles(Role.CLIENTE);
        usuario.setEnabled(true);
        usuario.setDateRegister(LocalDate.now());
        Usuario usuarioGuardado =  authRepositoryPort.save(usuario);

        Cliente cliente = new Cliente();
        cliente.setNombre(registerRequest.nombre());
        cliente.setApellidos(registerRequest.apellidos());
        cliente.setDireccion(registerRequest.direccion());
        cliente.setFechaNacimiento(registerRequest.fechaNacimiento());
        cliente.setTelefono(registerRequest.telefono());
        cliente.setTelefonoEmpresa(registerRequest.telefonoEmpresa());
        cliente.setUsuario(usuarioGuardado);
        cliente.setNumeroCliente(
                String.format("OT-%05d", usuarioGuardado.getId())
        );

        clienteRepositoryPort.save(cliente);

        return new RegisterResponseDto("Usuario registrado correctamente");

    }
    // Cambiar la contraseña
    public void cambiarPassword(String email, CambiarPasswordRequestDto dto){
        Usuario usuario = authRepositoryPort.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Usuario no econtrado"));

        if(!passwordEncoder.matches(dto.getCurrentPassword(), usuario.getPassword())){
            throw new BadRequestException("La contraseña actual es incorrecta");
        }
        // Comprobar que las nuevas contraseñas coinciden
        if (!dto.getNewPassword().equals(dto.getRepeatPassword())) {
            throw new BadRequestException("Las nuevas contraseñas no coinciden");
        }

        usuario.setPassword(passwordEncoder.encode(dto.getNewPassword()));
        authRepositoryPort.save(usuario);
    }


}
