package com.paloma.bitcare.config;

import com.paloma.bitcare.models.Empleado;
import com.paloma.bitcare.models.Role;
import com.paloma.bitcare.models.Usuario;
import com.paloma.bitcare.repository.EmpleadoRepository;
import com.paloma.bitcare.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {
    private final UsuarioRepository usuarioRepository;
    private final EmpleadoRepository empleadoRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    CommandLineRunner initDatabase() {
        return args -> {

            // Comprobar si ya existe un administrador
            if (usuarioRepository.existsByRoles(Role.ADMIN)) {
                return;
            }

            // Crear usuario administrador
            Usuario usuario = Usuario.builder()
                    .email("admin@admin.com")
                    .password(passwordEncoder.encode("123456"))
                    .roles(Role.ADMIN)
                    .enabled(true)
                    .dateRegister(LocalDate.now())
                    .build();

            usuarioRepository.save(usuario);

            // Crear empleado asociado al administrador
            Empleado empleado = Empleado.builder()
                    .nombre("Administrador")
                    .apellidos("Sistema")
                    .telefono("600000000")
                    .especialidad("Administración")
                    .departamento("Sistemas")
                    .usuario(usuario)
                    .build();

            empleadoRepository.save(empleado);
        };
    }
}

