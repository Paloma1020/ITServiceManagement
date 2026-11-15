# BitCare

API REST para gestionar clientes, empleados, dispositivos, órdenes de trabajo y operaciones de un servicio técnico. Está desarrollada con Java y Spring Boot y utiliza PostgreSQL para persistir los datos.

## Tecnologías

- Java 21
- Spring Boot 4.1.1
- Spring Web MVC
- Spring Data JPA e Hibernate
- Spring Security y JWT
- PostgreSQL
- Maven
- Lombok

## Estructura del proyecto

El código de la aplicación está en `src/main/java/com/paloma/bitcare`:

| Paquete | Responsabilidad |
|---|---|
| `config` | Seguridad, CORS e inicialización de datos |
| `controllers` | Endpoints REST |
| `dto` | Datos de entrada y salida de la API |
| `exception` | Excepciones y manejador global de errores |
| `mappers` | Conversión entre entidades y DTOs |
| `models` | Entidades JPA y enums |
| `repository` | Acceso a datos con Spring Data JPA |
| `security` | Autenticación, carga de usuarios y JWT |
| `service` | Lógica de negocio |

Las pruebas se encuentran en `src/test`.

## Requisitos

- JDK 21
- PostgreSQL
- Maven Wrapper incluido en el repositorio

## Configuración y ejecución

1. Crea una base de datos PostgreSQL llamada `tech_db`.
2. Configura usuario y contraseña de PostgreSQL en `src/main/resources/application.properties` (`spring.datasource.username` y `spring.datasource.password`).
3. Inicia la aplicación desde la raíz del proyecto:

```bash
./mvnw spring-boot:run
```

La aplicación utiliza `spring.jpa.hibernate.ddl-auto=update`; Hibernate actualiza el esquema al arrancar. La URL de conexión configurada por defecto es `jdbc:postgresql://localhost:5432/tech_db`.

Para ejecutar las pruebas:

```bash
./mvnw test
```

### Arquitectura
```plaintext
├── common
│   ├── config/                             # CONFIGURACIÓN GLOBAL (Unificada aquí)
│   │   ├── SecurityConfig.java
│   │   ├── CorsConfig.java
│   │   └── OpenApiConfig.java              # (Swagger/Documentación si lo usas)
│   ├── exception/                          # Manejo global de errores
│   │   ├── ApiException.java
│   │   ├── NotFoundException.java
│   │   ├── BadRequestException.java
│   │   ├── ConflictException.java
│   │   └── GlobalExceptionHandler.java
│   ├── security/                           # Clases transversales de seguridad/JWT
│   │   ├── JwtService.java
│   │   ├── CurrentUserProvider.java
│   │   └── UserPrincipal.java
│   ├── validation/
│   │   └── ...
│   └── utils/
│       └── ...
│
├── auth/                                   # Módulo de Autenticación
│   ├── application/
│   │   ├── dto/
│   │   │   ├── LoginRequest.java
│   │   │   ├── LoginResponse.java
│   │   │   ├── RegisterRequest.java
│   │   │   └── RegisterResponse.java
│   │   ├── mapper/
│   │   │   └── AuthMapper.java
│   │   └── AuthService.java                # Servicio directo (sin AuthServiceImpl)
│   ├── domain/
│   │   ├── model/
│   │   │   └── User.java
│   │   └── port/
│   │       └── UserRepository.java         # Puerto (interfaz que Infrastructure implementa)
│   └── infrastructure/
│       ├── persistence/
│       │   └── JpaUserRepository.java      # Spring Data JPA Repository
│       └── web/
│           └── AuthController.java
│
├── cliente/                                # Módulo de Clientes (Ejemplo de dominio de negocio)
│   ├── application/
│   │   ├── dto/
│   │   │   ├── CreateClienteRequest.java
│   │   │   ├── ClienteResponse.java
│   │   │   └── UpdateClienteRequest.java
│   │   ├── mapper/
│   │   │   └── ClienteMapper.java
│   │   └── ClienteService.java
│   ├── domain/
│   │   ├── model/
│   │   │   └── Cliente.java
│   │   └── port/
│   │       └── ClienteRepository.java
│   └── infrastructure/
│       ├── persistence/
│       │   └── JpaClienteRepository.java
│       └── web/
│           └── ClienteController.java
│
├── empleado/                               # Módulo de Empleados
│   ├── application/
│   ├── domain/
│   └── infrastructure/
│
├── dispositivo/                            # Módulo de Dispositivos
│   ├── application/
│   ├── domain/
│   └── infrastructure/
│
├── ordentrabajo/                           # Módulo de Órdenes de Trabajo
│   ├── application/
│   ├── domain/
│   └── infrastructure/
│
├── operacion/                              # Módulo de Operaciones
│   ├── application/
│   ├── domain/
│   └── infrastructure/
│
└── notification/                           # Módulo de Notificaciones
    ├── application/
    ├── domain/
    └── infrastructure/
```




## Datos de prueba

En el primer arranque, `DataInitializer` crea cuatro usuarios con contraseña `123456`:

| Email | Rol |
|---|---|
| `empleado1@bitcare.com` | `ADMIN` |
| `empleado2@bitcare.com` | `EMPLOYEE` |
| `cliente1@bitcare.com` | `CLIENTE` |
| `cliente2@bitcare.com` | `CLIENTE` |

También crea dos dispositivos para cada cliente y una orden de trabajo con una operación para cada dispositivo. Estas credenciales son únicamente para desarrollo local; cambia o elimina los datos de prueba antes de usar la aplicación en un entorno real.

## Autenticación y autorización

Las rutas `/auth/**` son públicas. El resto de solicitudes requiere autenticación mediante JWT. Para iniciar sesión, envía `email` y `password` a `POST /auth/login` y utiliza el token recibido en las solicitudes protegidas:

```http
Authorization: Bearer <token>
```

El registro público crea usuarios con rol `CLIENTE`. Las comprobaciones de rol se aplican tanto en la configuración de seguridad como en los métodos marcados con `@PreAuthorize`; por ejemplo, la gestión de empleados requiere permisos de administrador para registrar, actualizar o eliminar.

## Endpoints disponibles

Las rutas listadas se combinan con el prefijo indicado en cada sección. Salvo las rutas de autenticación, requieren un token JWT.

### Autenticación — `/auth`

| Método | Ruta | Descripción | Respuesta de éxito |
|---|---|---|---|
| `POST` | `/login` | Inicia sesión y devuelve un JWT y el rol | `200 OK` |
| `POST` | `/register` | Registra un cliente | `201 Created` |
| `PUT` | `/cambiarpassword/{id}` | Cambia la contraseña del usuario indicado | `200 OK` |

### Clientes — `/cliente`

| Método | Ruta | Descripción | Respuesta de éxito |
|---|---|---|---|
| `GET` | `/listaclientes` | Lista clientes (ADMIN o EMPLOYEE) | `200 OK` |
| `GET` | `/vercliente/{id}` | Consulta un cliente por ID | `200 OK` |
| `POST` | `/registrarcliente` | Crea un cliente | `201 Created` |
| `PUT` | `/actualizarcliente/{id}` | Actualiza los datos del cliente | `200 OK` |
| `DELETE` | `/eliminarcliente/{id}` | Elimina un cliente | `204 No Content` |
| `POST` | `/registrardispositivo/{idCliente}/dispositivo` | Añade un dispositivo al cliente | `201 Created` |
| `DELETE` | `/eliminardispositivo/{idCliente}/dispositivo/{idDispositivo}` | Elimina un dispositivo del cliente | `204 No Content` |

### Empleados — `/empleado`

| Método | Ruta | Descripción | Respuesta de éxito |
|---|---|---|---|
| `GET` | `/listarempleados` | Lista empleados (ADMIN o EMPLOYEE) | `200 OK` |
| `GET` | `/verempleado/{id}` | Consulta un empleado (ADMIN o EMPLOYEE) | `200 OK` |
| `POST` | `/registarempleado` | Registra un empleado (ADMIN) | `201 Created` |
| `PUT` | `/actualizarempleado/{id}` | Actualiza un empleado (ADMIN) | `200 OK` |
| `DELETE` | `/eliminarempleado/{id}` | Elimina un empleado (ADMIN) | `204 No Content` |

### Dispositivos — `/dispositivo`

| Método | Ruta | Descripción | Respuesta de éxito |
|---|---|---|---|
| `GET` | `/listardispositivos` | Lista dispositivos | `200 OK` |
| `GET` | `/verdispositivo/{id}` | Consulta el detalle de un dispositivo | `200 OK` |
| `PUT` | `/actualizardispositivo/{id}` | Actualiza un dispositivo | `200 OK` |

### Perfil — `/perfil`

| Método | Ruta | Descripción | Respuesta de éxito |
|---|---|---|---|
| `GET` | `/actual` | Consulta el perfil del usuario autenticado | `200 OK` |
| `PUT` | `/actualizarperfil/{idUsuario}` | Actualiza los datos de perfil | `200 OK` |

### Órdenes de trabajo — `/ordenTrabajo`

| Método | Ruta | Descripción | Respuesta de éxito |
|---|---|---|---|
| `GET` | `/listarordentrabajo` | Lista órdenes de trabajo | `200 OK` |
| `GET` | `/verordentrabajo/{id}` | Consulta una orden por ID | `200 OK` |
| `POST` | `/crearordentrabajo?clienteId={id}&dispositivoId={id}&empleadoId={id}` | Crea una orden asociada a un cliente, dispositivo y empleado | `201 Created` |
| `PATCH` | `/{id}/estado` | Actualiza el estado de una orden | `200 OK` |
| `POST` | `/registraropertacion/{idOrdenTrabajo}/operacion` | Añade una operación a una orden | `201 Created` |
| `DELETE` | `/{idOrdenTrabajo}/operacion/{idOperacion}` | Elimina una operación de una orden | `204 No Content` |

El cuerpo de `PATCH /{id}/estado` es un JSON con la propiedad `estado`, cuyo valor debe ser `PENDIENTE`, `EN_PROCESO`, `FINALIZADA` o `CANCELADA`.

### Operaciones — `/operacion`

| Método | Ruta | Descripción | Respuesta de éxito |
|---|---|---|---|
| `GET` | `/listaroperaciones` | Lista operaciones | `200 OK` |
| `GET` | `/veroperacion/{id}` | Consulta una operación por ID | `200 OK` |

## Modelos y estados

Los modelos principales son `Usuario`, `Cliente`, `Empleado`, `Dispositivo`, `OrdenTrabajo` y `Operacion`. Los roles disponibles son `CLIENTE`, `EMPLOYEE` y `ADMIN`. Las órdenes y operaciones comparten los estados `PENDIENTE`, `EN_PROCESO`, `FINALIZADA` y `CANCELADA`.

## Errores

El manejador global transforma errores de validación en `400 Bad Request`, recursos inexistentes en `404 Not Found`, credenciales incorrectas en `401 Unauthorized` y excepciones no específicas en `500 Internal Server Error`.

## Funcionalidad pendiente

Existe el modelo y DTO de notificación, pero actualmente no hay endpoints REST ni lógica de servicio implementada para gestionarlas. Tampoco se implementa todavía la actualización automática del estado de una orden al finalizar sus operaciones.
