# Backend

API REST para gestionar clientes, empleados, dispositivos, órdenes de trabajo y operaciones de un servicio técnico. Está desarrollada con Java y Spring Boot y utiliza PostgreSQL para persistir los datos.

## Tabla de Contenidos

- [Descripción](#descripción)
- [Tecnologías](#tecnologías)
- [Requisitos](#requisitos)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Autenticación](#autenticación-y-autorización)
- [Endpoints](#endpoints-disponibles)

## Descripción

Este proyecto utiliza una arquitecturar modular basada en los principios de Clean Architecture y la separación de responsabilidades por dominios.
El objetivo es mantener el código organizado, desacoplado, mantenible y escalable, permitiendo que cada modulo gestione su propia logia sin depender directamente de los detallas de
implementación de otros módulos.

La estructura se divide principalmente en dos grandes bloques:

- **Common**: contiene los componentes compartidos y transversales de toda la aplicación.
- **Módulos de negocio**: contienen la logica y funcionalidades específicas de cada dominio.

## Tecnologías

- Java 21
- Spring Boot 4.1.1
- Spring Web MVC
- Spring Data JPA e Hibernate
- Spring Security y JWT
- PostgreSQL
- Maven
- Lombok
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

## Datos de prueba

En el primer arranque, `DataInitializer` crea cuatro usuarios con contraseña `123456`:

| Email                   | Rol        |
| ----------------------- | ---------- |
| `empleado1@bitcare.com` | `ADMIN`    |
| `empleado2@bitcare.com` | `EMPLOYEE` |
| `cliente1@bitcare.com`  | `CLIENTE`  |
| `cliente2@bitcare.com`  | `CLIENTE`  |

También crea dos dispositivos para cada cliente y una orden de trabajo con una operación para cada dispositivo. Estas credenciales son únicamente para desarrollo local; cambia o elimina los datos de prueba antes de usar la aplicación en un entorno real.

## Estructura del proyecto

El código de la aplicación está en `src/main/java/com/paloma/bitcare`:

```
src/main/java/com/paloma/bitcare
│
├── common/                       # Configuraciones globales de Spring Boot, seguridad y CORS.
│   ├── config/
│   ├── exception/
│   └── security/

├── auth/                         # Autenticación y registro de usuario.
│   ├── application/
│   ├── domain/
│   └── infrastructure/
│
├── cliente/                      # Gestión de clientes.
│   ├── application/
│   ├── domain/
│   └── infrastructure/
│
├── empleado/                     # Gestión de empleados.
│   ├── application/
│   ├── domain/
│   └── infrastructure/
│
├── dispositivo/                  # Gestión de dipositivos.
│   ├── application/
│   ├── domain/
│   └── infrastructure/
│
├── ordentrabajo/                 # Gestión de orden de trabajo
│   ├── application/
│   ├── domain/
│   └── infrastructure/
│
├── operacion/                    # Gestion de operaciones
│   ├── application/
│   ├── domain/
│   └── infrastructure/
│
└── notification/                 # Gestión y envío de notificaciones
    ├── application/
    ├── domain/
    └── infrastructure/
```

## Common

### config/

| Clase           | Responsabilidad                                                                   |
| --------------- | --------------------------------------------------------------------------------- |
| CorsConfig      | Define las políticas CORS para permitir o restringir peticiones.                  |
| DataInitializer | Injecta datos a la base de datos cuando inicia por primera vez la app.            |
| SecurityConfig  | Configura la seguridad de Spring Security, autenticación, autorización y filtros. |

### exception/

Centraliza el tratamiento de errores y excepciones

| Clase                       | Responsabilidad                                                                        | Respuesta        |
| --------------------------- | -------------------------------------------------------------------------------------- | ---------------- |
| BadRequestException         | Se utiliza cuando una petición contiene datos incorrectos                              | 400 Bad Request  |
| EmailAlreadyExistsException | Se utiliza cuando un email ya exite en una base de datos                               | 400 Bad Request  |
| InvalidCredentialsException | Se utiliza cuando las credenciales emitidas no son correctas                           | 401 Unauthorized |
| NotFoundException           | Se utiliza cuando no se encuentra el recurso introducido                               | 404 Not Found    |
| GlobalExceptionHandler      | Captura y transforma las excepciones en respuestas HTTP mediante @RestControllerAdvice |                  |

### security/

Contiene las funcionalidades de seguridad compartidas

| Clase               | Responsabilidad                                     |
| ------------------- | --------------------------------------------------- |
| JWTService          | Generación, validación y lectura de tokens JWT.     |
| CurrentUserProvider | Permite obtener información del usuario autenticado |

## Estructura de los modulos

### Application

Esta capa contiene la logica del negocio y coordina las operaciones necesarias para ejecutar las funcionalidades del sistema.
Se encarga de:

- Recibir las solicitudes de los controladores.
- Ejecutar la lógica de la aplicación
- Coordinar las operaciones del dominio.
- Utilizar los puertos para acceder a los datos.
- Transformar los resultados en DTOs.

Su estructura:

```
application/
├── dto/
│   ├── DetalleClienteDto.java
│   └── RegistroClienteDto.java
│
├── mapper/
│   └── ClienteMapper.java
│
└── ClienteService.java
```

### Domain

Es el núcleo de la arquitectura.
Contiene los modelos y las reglas de negocio.
Su estructura:

```
domain/
├── model/
│   └── Cliente.java
│
└── port/
    └── ClienteRepository.java
```

Nota: Falta incorporar el correcto desacoplamiento de la persistencia con el puerto.

### Infrasctructure

Contiene los detalles técnicos necesarios para conectar la aplicación con elementos externos.

Se divide principalmente en dos partes:

```
infrastructure/
├── persistence/
│   └── JpaClienteRepository.java
│
└── web/
    └── ClienteController.java
```

- Persistence
  Contiene las implementaciones relacionadas con el almacenamiento de datos.
- Web
  Contiene los controladores REST que exponen las funcionalidades del módulo.

Estructura resultante:

```
cliente/
│
├── application/
│   ├── dto/
│   │   ├── CreateClienteRequest.java
│   │   ├── ClienteResponse.java
│   │   └── UpdateClienteRequest.java
│   │
│   ├── mapper/
│   │   └── ClienteMapper.java
│   │
│   └── ClienteService.java
│
├── domain/
│   ├── model/
│   │   └── Cliente.java
│   │
│   └── port/
│       └── ClienteRepository.java
│
└── infrastructure/
    ├── persistence/
    │   └── JpaClienteRepository.java
    │
    └── web/
        └── ClienteController.java
```

## Autenticación y autorización

Las rutas `/auth/**` son públicas. El resto de solicitudes requiere autenticación mediante JWT. Para iniciar sesión, envía `email` y `password` a `POST /auth/login` y utiliza el token recibido en las solicitudes protegidas:

```http
Authorization: Bearer <token>
```

El registro público crea usuarios con rol `CLIENTE`. Las comprobaciones de rol se aplican tanto en la configuración de seguridad como en los métodos marcados con `@PreAuthorize`; por ejemplo, la gestión de empleados requiere permisos de administrador para registrar, actualizar o eliminar.

## Endpoints disponibles

Las rutas listadas se combinan con el prefijo indicado en cada sección. Salvo las rutas de autenticación, requieren un token JWT.

### Autenticación — `/auth`

| Método | Ruta                    | Descripción                               | Respuesta de éxito |
| ------ | ----------------------- | ----------------------------------------- | ------------------ |
| `POST` | `/login`                | Inicia sesión y devuelve un JWT y el rol  | `200 OK`           |
| `POST` | `/register`             | Registra un cliente                       | `201 Created`      |
| `PUT`  | `/cambiarpassword/{id}` | Cambia la contraseña del usuario indicado | `200 OK`           |

### Usuario - `/perfil`

| Método | Ruta                            | Descripción                             | Respuesta de éxito |
| ------ | ------------------------------- | --------------------------------------- | ------------------ |
| `GET`  | `/actual`                       | Ver la información del perfil conectado | `200 OK`           |
| `PUT`  | `/actualizarperfil/{idUsuario}` | Actualizar datos del perfil             | `200 OK`           |

### Clientes — `/cliente`

| Método   | Ruta                                                           | Descripción                        | Respuesta de éxito |
| -------- | -------------------------------------------------------------- | ---------------------------------- | ------------------ |
| `GET`    | `/listaclientes`                                               | Lista clientes (ADMIN o EMPLOYEE)  | `200 OK`           |
| `GET`    | `/vercliente/{id}`                                             | Consulta un cliente por ID         | `200 OK`           |
| `POST`   | `/registrarcliente`                                            | Crea un cliente                    | `201 Created`      |
| `PUT`    | `/actualizarcliente/{id}`                                      | Actualiza los datos del cliente    | `200 OK`           |
| `DELETE` | `/eliminarcliente/{id}`                                        | Elimina un cliente                 | `204 No Content`   |
| `POST`   | `/registrardispositivo/{idCliente}/dispositivo`                | Añade un dispositivo al cliente    | `201 Created`      |
| `DELETE` | `/eliminardispositivo/{idCliente}/dispositivo/{idDispositivo}` | Elimina un dispositivo del cliente | `204 No Content`   |

### Empleados — `/empleado`

| Método   | Ruta                       | Descripción                             | Respuesta de éxito |
| -------- | -------------------------- | --------------------------------------- | ------------------ |
| `GET`    | `/listarempleados`         | Lista empleados (ADMIN o EMPLOYEE)      | `200 OK`           |
| `GET`    | `/verempleado/{id}`        | Consulta un empleado (ADMIN o EMPLOYEE) | `200 OK`           |
| `POST`   | `/registarempleado`        | Registra un empleado (ADMIN)            | `201 Created`      |
| `PUT`    | `/actualizarempleado/{id}` | Actualiza un empleado (ADMIN)           | `200 OK`           |
| `DELETE` | `/eliminarempleado/{id}`   | Elimina un empleado (ADMIN)             | `204 No Content`   |

### Dispositivos — `/dispositivo`

| Método | Ruta                          | Descripción                                  | Respuesta de éxito |
| ------ | ----------------------------- | -------------------------------------------- | ------------------ |
| `GET`  | `/listardispositivos`         | Lista dispositivos                           | `200 OK`           |
| `GET`  | `/verdispositivo/{id}`        | Consulta el detalle de un dispositivo        | `200 OK`           |
| `PUT`  | `/actualizardispositivo/{id}` | Actualiza un dispositivo                     | `200 OK`           |
| `GET`  | `/misdispositivos`            | Listar los dispositivos asignados al cliente | `200 OK`           |

### Órdenes de trabajo — `/ordenTrabajo`

| Método   | Ruta                                              | Descripción                                                          | Respuesta de éxito |
| -------- | ------------------------------------------------- | -------------------------------------------------------------------- | ------------------ |
| `GET`    | `/listarordentrabajo`                             | Lista órdenes de trabajo                                             | `200 OK`           |
| `GET`    | `/verordentrabajo/{id}`                           | Consulta una orden por ID                                            | `200 OK`           |
| `POST`   | `/crearordentrabajo`                              | Crea una orden asociada a un cliente, dispositivo y empleado (ADMIN) | `201 Created`      |
| `PATCH`  | `/{id}/estado`                                    | Actualiza el estado de una orden(ADMIN)                              | `200 OK`           |
| `POST`   | `/registraropertacion/{idOrdenTrabajo}/operacion` | Añade una operación a una orden (ADMIN)                              | `201 Created`      |
| `DELETE` | `/{idOrdenTrabajo}/operacion/{idOperacion}`       | Elimina una operación de una orden (ADMIN)                           | `204 No Content`   |
| `DELETE` | `/eliminarorden/{id}`                             | Elimina una orden (ADMIN)                                            | `204 No Content`   |
| `PUT`    | `/actualizarorden/{id}`                           | Actualizar una orden (ADMIN)                                         | `200 OK`           |
| `GET`    | `/mis-ordenestrabajo`                             | Consulta las ordenes por usuario loggeado                            | `200 OK`           |

El cuerpo de `PATCH /{id}/estado` es un JSON con la propiedad `estado`, cuyo valor debe ser `PENDIENTE`, `EN_PROCESO`, `FINALIZADA` o `CANCELADA`.

### Operaciones — `/operacion`

| Método  | Ruta                        | Descripción                                      | Respuesta de éxito |
| ------- | --------------------------- | ------------------------------------------------ | ------------------ |
| `GET`   | `/listaroperaciones`        | Lista operaciones(ADMIN o EMPLOYEE)              | `200 OK`           |
| `GET`   | `/veroperacion/{id}`        | Consulta una operación por ID (ADMIN o EMPLOYEE) | `200 OK`           |
| `PUT`   | `/actualizaroperacion/{id}` | Actualizar por ID (ADMIN)                        | `200 OK`           |
| `PATCH` | `/{id}/estado`              | Actualizar estado por ID (ADMIN o EMPLOYEE)      | `200 OK`           |
| `GET`   | `/mis-operaciones`          | Consulta de las operaciones por usuario loggeado | `200 OK`           |

### Notificaciones — `/notificacion`

| Método   | Ruta                                     | Descripción                       | Respuesta de éxito |
| -------- | ---------------------------------------- | --------------------------------- | ------------------ |
| `GET`    | `/listar`                                | Listar todas las notificaciones   | `200 OK`           |
| `GET`    | `/verNotificacion/{idNotificacion}`      | Consultar notificación por id     | `200 OK`           |
| `DELETE` | `/eliminarNotificacion/{idNotificacion}` | Eliminar la notificación          | `204 No Content`   |
| `GET`    | `/listarmisnotificaciones`               | Listar notificaciones por usuario | `200 OK`           |

## Modelos y estados

Los modelos principales son:

- `Usuario`
- `Cliente`
- `Empleado`
- `Dispositivo`
- `OrdenTrabajo`
- `Operacion`
- `Notificación`
  Los roles disponibles son:
- `CLIENTE`
- `EMPLOYEE`
- `ADMIN`.

Las órdenes y operaciones comparten los estados:

- `PENDIENTE`
- `EN_PROCESO`
- `FINALIZADO`
- `REPARADO`
- `ENTREGADO`
- `CANCELADA`
