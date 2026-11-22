package com.paloma.bitcare.common.config;

import com.paloma.bitcare.auth.application.port.AuthRepositoryPort;
import com.paloma.bitcare.cliente.application.port.ClienteRepositoryPort;
import com.paloma.bitcare.cliente.domain.model.Cliente;
import com.paloma.bitcare.dispositivo.application.port.DispositivoRepositoryPort;
import com.paloma.bitcare.dispositivo.domain.model.Dispositivo;
import com.paloma.bitcare.empleado.application.port.EmpleadoRepositoryPort;
import com.paloma.bitcare.empleado.domain.model.Empleado;
import com.paloma.bitcare.common.enums.Estado;
import com.paloma.bitcare.operacion.application.port.OperacionRepositoryPort;
import com.paloma.bitcare.operacion.domain.model.Operacion;
import com.paloma.bitcare.ordentrabajo.application.port.OrdenTrabajoRepositoryPort;
import com.paloma.bitcare.ordentrabajo.domain.model.OrdenTrabajo;
import com.paloma.bitcare.common.enums.Role;
import com.paloma.bitcare.auth.domain.model.Usuario;
import com.paloma.bitcare.cliente.infrastructure.persistence.ClienteRepository;
import com.paloma.bitcare.dispositivo.infrastructure.persistence.DispositivoRepository;
import com.paloma.bitcare.empleado.infrastructure.persistence.EmpleadoRepository;
import com.paloma.bitcare.operacion.infrastructure.persistence.OperacionRepository;
import com.paloma.bitcare.ordentrabajo.infrastructure.persistence.OrdenTrabajoRepository;
import com.paloma.bitcare.auth.infrastructure.persistence.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.List;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {
    private final AuthRepositoryPort authRepositoryPort;
    private final EmpleadoRepositoryPort empleadoRepositoryPort;
    private final ClienteRepositoryPort clienteRepositoryPort;
    private final DispositivoRepositoryPort dispositivoRepositoryPort;
    private final OrdenTrabajoRepositoryPort ordenTrabajoRepositoryPort;
    private final OperacionRepositoryPort operacionRepositoryPort;
    private final PasswordEncoder passwordEncoder;

    @Bean
    CommandLineRunner initDatabase() {
        return args -> {

            if (authRepositoryPort.findByEmail("empleado1@bitcare.com").isPresent()) {
                return;
            }

            Empleado empleado1 = crearEmpleado(
                    "empleado1@bitcare.com", "Carlos", "García", "600000001",
                    "Reparación de móviles", "Taller", Role.ADMIN
            );
            Empleado empleado2 = crearEmpleado(
                    "empleado2@bitcare.com", "Lucía", "Martín", "600000002",
                    "Reparación de ordenadores", "Taller", Role.EMPLOYEE
            );

            Cliente cliente1 = crearCliente(
                    "cliente1@bitcare.com", "Ana", "López", "611000001",
                    "Calle Mayor 10"
            );
            Cliente cliente2 = crearCliente(
                    "cliente2@bitcare.com", "David", "Pérez", "611000002",
                    "Avenida Central 25"
            );

            List<Dispositivo> dispositivos = List.of(
                    crearDispositivo(cliente1, "Móvil", "Samsung", "Galaxy S24", "BC-CLI1-001"),
                    crearDispositivo(cliente1, "Portátil", "Apple", "MacBook Air", "BC-CLI1-002"),
                    crearDispositivo(cliente2, "Móvil", "Apple", "iPhone 15", "BC-CLI2-001"),
                    crearDispositivo(cliente2, "Tablet", "Samsung", "Galaxy Tab S9", "BC-CLI2-002")
            );

            for (int i = 0; i < dispositivos.size(); i++) {
                Empleado empleado = i % 2 == 0 ? empleado1 : empleado2;
                crearOrdenYOperacion(dispositivos.get(i), empleado);
            }
        };
    }

    private Empleado crearEmpleado(
            String email,
            String nombre,
            String apellidos,
            String telefono,
            String especialidad,
            String departamento,
            Role role) {
        Usuario usuario = crearUsuario(email, role);
        Empleado empleado = Empleado.builder()
                .nombre(nombre)
                .apellidos(apellidos)
                .telefono(telefono)
                .especialidad(especialidad)
                .departamento(departamento)
                .usuario(usuario)
                .build();
        Empleado empleadoGuardado = empleadoRepositoryPort.save(empleado);
        empleadoGuardado.setNumeroEmpleado(String.format("OT-%05d", empleadoGuardado.getId()));
        return empleadoRepositoryPort.save(empleadoGuardado);
    }

    private Cliente crearCliente(
            String email,
            String nombre,
            String apellidos,
            String telefono,
            String direccion) {
        Usuario usuario = crearUsuario(email, Role.CLIENTE);
        Cliente cliente = Cliente.builder()
                .nombre(nombre)
                .apellidos(apellidos)
                .fechaNacimiento(LocalDate.of(1990, 1, 1))
                .telefono(telefono)
                .direccion(direccion)
                .usuario(usuario)
                .build();
        Cliente clienteGuardado = clienteRepositoryPort.save(cliente);
        clienteGuardado.setNumeroCliente(String.format("OT-%05d", clienteGuardado.getId()));
        return clienteRepositoryPort.save(clienteGuardado);
    }

    private Usuario crearUsuario(String email, Role role) {
        Usuario usuario = Usuario.builder()
                .email(email)
                .password(passwordEncoder.encode("123456"))
                .roles(role)
                .enabled(true)
                .dateRegister(LocalDate.now())
                .build();
        return authRepositoryPort.save(usuario);
    }

    private Dispositivo crearDispositivo(
            Cliente cliente,
            String tipo,
            String marca,
            String modelo,
            String numeroSerie) {
        Dispositivo dispositivo = Dispositivo.builder()
                .tipo(tipo)
                .marca(marca)
                .modelo(modelo)
                .numSerie(numeroSerie)
                .descripcion("Dispositivo de prueba")
                .fechaRegistro(LocalDate.now())
                .cliente(cliente)
                .build();
        Dispositivo dispositivoGuardado = dispositivoRepositoryPort.save(dispositivo);
        dispositivoGuardado.setNumeroDispositivo(String.format("OT-%05d", dispositivoGuardado.getId()));
        return dispositivoRepositoryPort.save(dispositivoGuardado);
    }

    private void crearOrdenYOperacion(Dispositivo dispositivo, Empleado empleado) {
        OrdenTrabajo ordenTrabajo = OrdenTrabajo.builder()
                .descripcion("Revisión y reparación del dispositivo")
                .fechaEntrega(LocalDate.now().plusDays(7))
                .estado(Estado.PENDIENTE)
                .dispositivo(dispositivo)
                .empleado(empleado)
                .build();
        OrdenTrabajo ordenGuardada = ordenTrabajoRepositoryPort.save(ordenTrabajo);
        ordenGuardada.setNumeroOrden(String.format("OT-%05d", ordenGuardada.getId()));
        ordenGuardada = ordenTrabajoRepositoryPort.save(ordenGuardada);

        Operacion operacion = Operacion.builder()
                .descripcion("Diagnóstico inicial")
                .estado(Estado.PENDIENTE)
                .empleado(empleado)
                .ordenTrabajo(ordenGuardada)
                .build();
        Operacion operacionGuardada = operacionRepositoryPort.save(operacion);
        operacionGuardada.setNumeroOperacion(String.format("OP-%05d", operacionGuardada.getId()));
        operacionRepositoryPort.save(operacionGuardada);
    }
}
