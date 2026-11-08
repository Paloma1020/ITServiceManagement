# Gestion de servicios Informaticos

Backend de una aplicacón de gestión integral de servicios informáricos, desarrollado con Java y Spring Boot.
El proyecto proporciona una API RESTs encargada de gestionar los diferentes recursos y procesos de una empresas de servicios informáticos,
centralizando la administración de clientes, empleados, dispositivos, ordenes de trabajo, operaciones y notificaciones.
Su objetivos es optimizar la eficiencia operativa, mejorar la comunicación entre los diferentes actores y garantizar un seguimiento efectivo de los servicios prestados.

## Funcionalidades
- Gestión de usuarios y roles (Cliente, Empleado, Admin)
- Registro y autenticación de usuarios con JWT.
- Gestión de clientes, incluyendo información personal y dispositivos asociados.
- Gestión de empleados, incluyendo información personal, especialidades y departamentos.
- Gestión de dispositivos, incluyendo información técnica y estado.
- Gestion de ordenes de trabajo, incluyendo descripción, fecha de entrega y estado.
- Gestión de operaciones, asignadas a empleados y asociadas a ordenes de trabajo.
- Gestión de notificaciones para informar a los clientes sobre el estado de sus dispositivos y servicios.

## Tecnologías utilizadas
- Java 21
- Spring Boot 4.1.1
- Spring Security, JWT (JSON Web Tokens)
- Spring Data JPA
- Hibernate
- PostgreSQL
- Maven
- Lombok
- JUnit 5
## Arquitectura


## Código HTTP
--------
| Código HTTP | Descripción                                                                       |
|-------------|-----------------------------------------------------------------------------------|
|     200     | OK - Operación correcta                                                           |
|     201     | Created - Recurso creado correctamente                                            |
|     204     | No Content - Recurso eliminado correctamente                                      |
|     400     | Bad Request - Solicitud incorrecta o datos inválidos                              |
|     401     | Unauthorized - No autorizado, credenciales inválidas o token JWT no válido        |
|     403     | Forbidden - Acceso denegado, el usuario no tiene permisos para realizar la acción |
|     404     | Not Found - Recuso no encontrado                                                  |
|     500     | Internal Server Error - Error interno del servidor.                               |

## Models
### Usuario
El modelo usuario representa a los usuarios del sistema, que pueden ser clientes, empleados o administradores.
Es responsable de almacenar la información de autenticación y autorización, incluyendo el correo electrónico, la contraseña, el rol y el estado de habilitación.
```java
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "usuarios")
@EntityListeners(AuditingEntityListener.class)
public class Usuario implements UserDetails {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true, nullable = false)
    private String email;
    @Column(nullable = false)
    private String password;

    @CreatedDate
    @Column(nullable = false, updatable = false)
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate dateRegister;

    @UpdateTimestamp
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate dateUpdate;
    @Enumerated(EnumType.STRING)
    private Role roles;
    private Boolean enabled;

    @OneToOne(mappedBy = "usuario")
    private Cliente cliente;

    @OneToOne(mappedBy = "usuario")
    private Empleado empleado;

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority(roles.name()));
    }

    @Override
    public String getUsername() {return email;}

    @Override
    public boolean isAccountNonExpired() {return true;}

    @Override
    public boolean isAccountNonLocked() {return true;}

    @Override
    public boolean isCredentialsNonExpired() {return true;}

    @Override
    public boolean isEnabled() {
        return enabled;
    }
}
```

- Enum: Role
Utilizamos un enum para definir los roles de usuario en el sistema, que son CLIENTE, EMPLOYEE y ADMIN. De esta manera, podemos asignar diferentes permisos y funcionalidades a cada tipo de usuario según su rol. 
```java
public enum Role {
    CLIENTE,
    EMPLOYEE,       
    ADMIN
}
```

### Cliente
La clase Cliente representa a los clientes del sistema, que son los usuarios que solicitan servicios informáticos.
Cada cliente tiene información personal, como nombre, apellidos, fecha de nacimiento, teléfono y dirección, asi como una relación con la clase Usuario, que almacena sus credenciales de acceso y rol.
```java
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "cliente")
public class Cliente {
  @Id
  private Long id;
  @Column(nullable = false)
  private String nombre;
  @Column(nullable = false)
  private String apellidos;
  @Column(nullable = false)
  @JsonFormat(pattern = "yyyy-MM-dd")
  private LocalDate fechaNacimiento;
  private String telefono;
  private String telefonoEmpresa;
  private String direccion;
  @OneToOne
  @MapsId
  @JoinColumn(name = "usuario_id", referencedColumnName = "id", nullable = false, unique = true)
  private Usuario usuario;

  @OneToMany(mappedBy = "cliente")
  private List<Dispositivo> dispositivos = new ArrayList<>();

}

```
### Empleado
La clase Empleado representa a los empleados del sistema, que son los usuarios que realizan las operaciones y gestionan las ordenes de trabajo.
Cada empleado tiene información personal, como nombre, apellidos, teléfono, especialidad y departamento, asi como una relación con la clase Usuario, que almacena sus credenciales de acceso y rol.
```java
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "empleado")
public class Empleado {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(nullable = false)
  private String nombre;
  @Column(nullable = false)
  private String apellidos;
  private String telefono;
  private String especialidad;
  private String departamento;

  @OneToOne
  @MapsId
  @JoinColumn(name = "usuario_id", referencedColumnName = "id", nullable = false, unique = true)
  private Usuario usuario;

  @OneToMany(mappedBy = "empleado")
  private List<Operacion> operaciones = new ArrayList<>();

}
```
### Dispositivo
La clase Dispositivo representa a los dispositivos que los clientes traen para ser reparados o mantenidos.
Cada dispositivo tiene información técnica, como tipo, marca, modelo, número de serie y descripción.
```java
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "dispositivo")
public class Dispositivo {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(nullable = false)
  private String tipo;
  private String marca;
  private String modelo;
  @Column(unique = true)
  private String numSerie;
  private String descripcion;
  @CreatedDate
  @Column(nullable = false, updatable = false)
  private LocalDate fechaRegistro;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "cliente_id", nullable = false)
  private Cliente cliente;
  // Un dispositivo puede tener múltiples órdenes de trabajo históricas
  @OneToMany(mappedBy = "dispositivo", cascade = CascadeType.ALL, orphanRemoval = true)
  private List<OrdenTrabajo> ordenTrabajos = new ArrayList<>();
}

```
### OrdenTrabajo
La clase OrdenTrabajo representa a las ordenes de trabajo que se generan para reparar o mantener los dipositivos de los clientes.
Cada orden de trabajo tiene información como descripción, fecha de entrega, estado y una relación con la clase Dispositivo.
Un orden de trabajo puede tener varias operaciones que son asignadas a cada empleado.
Si todas las operaciones que tiene abiertas pasan ha estar finalizadas, el estado de orden trabajo pasa a estar finalizado,
y manda una notificación al cliente informando que ya se encuentra el dispositivos arregaldo y listo para recoger. 
```java
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "ordenTrabajo")
public class OrdenTrabajo {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(nullable = false)
  private String descripcion;
  private LocalDate fechaEntrega;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  private Estado estado;
  // Dispositivo
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "dispositivo_id", nullable = false)
  private Dispositivo dispositivo;

  @OneToMany(mappedBy = "ordenTrabajo", cascade = CascadeType.ALL, orphanRemoval = true)
  private List<Operacion> operaciones = new ArrayList<>();

  // Notificacion
}
```
- Enum: Estado
El enum Estado representa los posibles estados de una orden de trabajo o una operación, que son PENDIENTE, EN_PROCESO, FINALIZADA y CANCELADA.
```java
public enum Estado {
    PENDIENTE,
    EN_PROCESO,
    FINALIZADA,
    CANCELADA
}
```

### Operación
La clase Operación representa a las operaciones que se realizan sobre los dispositivos de los clientes, dentro de una orden de trabajo.
Cada operación tiene información como descripción, estado y una relación con la clase Empleado que la realiza. 
```java
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "operacion")
public class Operacion {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(nullable = false)
  private String descripcion;
  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  private Estado estado;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "empleado_id")
  private Empleado empleado;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "orden_trabajo_id", nullable = false)
  private OrdenTrabajo ordenTrabajo;

  // Estado
}
```

### Notificación
La clase Notificación representa a las notificaciones que se envian a los clientes para informarles sobre el estado de sus dipositivos y servicios.
Cada notificación tiene información como mensaje, fecha y si ha sido leida o no. 
```java
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "notificacion")
public class Notificacion {
    private Long id;
    private String mensaje;
    private LocalDate fecha;
    private boolean leida; // (true,false)
}
```
## Repository
- ClienteRepository
- DispositivoRepository
- EmpleadoRepository
- NotificacionRepository
- OperacionRepository
- OrdenTrabajoRepository
- UsuarioRepository 
## Service
### ClienteService
- Admin o Employee
  - Puede ver listar a todos los cliente
  - Puede ver los datos de un cliente con detalle( incluido los dispositivos que tiene y en que estado están)
  - Registrar cliente
  - Asignar dispositivo al cliente
  - Actualizar cliente
  - Eliminar cliente
- Cliente
  - Darse de baja como cliente
  - AgregarDispositivo
### DispotivoService
- Admin
  - Listar dispositivos (segun su estado)
  - Ver dispositivo por id( Sale de que cliente es)
  - Eliminar dispositivo
  - Actualizar dispositivo
- Cliente
  - Listar sus dispositivos
  - Ver con detalle cada uno
  - Eliminar dispositivo
  - Actualizar dispositivo

### EmpleadoService
- Admin
  - Listar empleados
  - Encontrar usuarios por id, nombre, etc
  - Registar Empleado
  - Actualizar perfil empleado
  - Eliminar empleado

### NotificacionService
- Lo tengo pendiente, la notificación sirve para mandar mensajes de actualización de estado al cliente. 

### OperacionService
- Admin
  - Listar operaciones
  - Ver operaciones por id
  - Crear operación 
  - Asignar a un empleado a la operación(esto puede realizarse mientras se crea la operación o despúes, incluso se puede cambiar)
  - Actualizar operación
  - Eliminar operación
- Employee
  - Listar sus operaciones unicamente.
  - Ver con detalle la operación ( Cuando ves una operación puede ver a que Orden de trabajo esta asignada)
  - Cambiar estado de la operación
### OrdenTrabajoService
- Admin
  - Listar Ordenes de trabajo
  - Ver orden de trabajo
  - Crear Orden de trabajo
  - Añadir Operación a Orden de trabajo (por lo tanto se añade al modulo operación)
  - Eliminar Operaciónd e Orden de trabajo(por lo tanto tambien se elimina en el modulo operacion)
  - Actualizar Orden de trabajo
  - Actualizar estado de Orden de trabajo(cuando todas las operaciones esta en estado finalizado, cambia a estado finalizado y manda notificación al cliente)

## Exception
Por ahora tengo estas excepciones personalizadas, si se puede incluir alguna más para que quede más limpio no pasa nada. 
| Excepción Personalizada     | Código HTTP       | Descripción | Caso de Uso   |
| ----------------------------| ------------------|-------------| --------------|
| BadRequestException         | `400 Bad Request` |             |               |
| EmailAlreadyExistsException | `400 Bad Request` |             |               |
| InvalidCredentialsException | `401 Unauthorized`|             |               |
| NotFoundException           | `404 Not Found`   |             |               |

## DTOs
### Auth
- LoginRequestDto
- LoginResponseDto
- RegisterRequestDto
- RegisterResponseDto
- PerfilDto
- CambiarPasswordRequestDto
- RemoveProfileRequestDto
### Cliente
- DetalleClienteDto
- RegistroClienteDto
### Dispositivo
- DispositivoDto
### Empleado
- DetalleEmpleadoDto
- RegistroEmpleadoDto
### Error
- ErrorResponseDto
### Notificación
- NotificacionDto
### Operación
- OperacionDto
### OrdenTrabajo
- OrdenTrabajoDto
## Mappers
- AuthMapper
- ClienteMapper
- EmpleadoMapper
- UsuarioMapper

## Security
### AuthService
- Login
Puede ser tanto empleado, admin, cliente, dependiendo de su rol podrá ver una view diferentes.
```java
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
```
- Register
Solo se puede registar el cliente, los empleados son añadidos por el administador. 
Cuando se registra un cliente, se añade al modulo usuario y al cliente. 
```java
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
```

- ObtenerPerfilPorEmail
Dependiento del rol, te sale unos datos u otros.
```java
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
```
- Cambiar la contraseña.
```java
public void cambiarPassword(String email, CambiarPasswordRequestDto dto){
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Usuario no econtrado"));

        if(!passwordEncoder.matches(dto.getCurrentPassword(), usuario.getPassword())){
            throw new BadRequestException("La contraseña actual es incorrecta");
        }

        usuario.setPassword(passwordEncoder.encode(dto.getNewPassword()));
        usuarioRepository.save(usuario);
    }
```

## Controllers
### AuthController
| Método |   Endpoint       | Descripción | Parámetros | Respuesta |
|--------|------------------|-------------|------------|-----------|
| POST   | `/auth/login`    |             |            | `200 OK`  |
| POST   | `/auth/register` |             |            | `200 OK`  |
|        |                  |             |            |           |
|        |                  |             |            |           |
### ClienteController
| Método | Endpoint | Descripción | Parámetros | Respuesta |
|--------|----------|-------------|------------|-----------|
|        |          |             |            |           |
|        |          |             |            |           |
|        |          |             |            |           |
|        |          |             |            |           |
### EmpleadoController
| Método | Endpoint | Descripción | Parámetros | Respuesta |
|--------|----------|-------------|------------|-----------|
|        |          |             |            |           |
|        |          |             |            |           |
|        |          |             |            |           |
|        |          |             |            |           |
### DispositivoController
| Método | Endpoint | Descripción | Parámetros | Respuesta |
|--------|----------|-------------|------------|-----------|
|        |          |             |            |           |
|        |          |             |            |           |
|        |          |             |            |           |
|        |          |             |            |           |
### OrdenTrabajoController
| Método | Endpoint | Descripción | Parámetros | Respuesta |
|--------|----------|-------------|------------|-----------|
|        |          |             |            |           |
|        |          |             |            |           |
|        |          |             |            |           |
|        |          |             |            |           |
### OperacionController
| Método | Endpoint | Descripción | Parámetros | Respuesta |
|--------|----------|-------------|------------|-----------|
|        |          |             |            |           |
|        |          |             |            |           |
|        |          |             |            |           |
|        |          |             |            |           |
### NotificacionController
| Método | Endpoint | Descripción | Parámetros | Respuesta |
|--------|----------|-------------|------------|-----------|
|        |          |             |            |           |
|        |          |             |            |           |
|        |          |             |            |           |
|        |          |             |            |           |





