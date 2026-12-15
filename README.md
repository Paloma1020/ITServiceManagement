# ItServiceManagement

## Descripción

**ItServiceManagement** es una aplicación web destinada a la gestión integral de servicios técnicos. Permite administrar clientes, empleados, dispositivos, órdenes de trabajo y operaciones, facilitando el seguimiento y la organización de las actividades de un servicio técnico.

El proyecto está compuesto por dos aplicaciones independientes que trabajan conjuntamente:

- **Frontend:** aplicación web desarrollada con Angular 22, encargada de la interfaz gráfica, la navegación y la interacción con los usuarios.
- **Backend:** API REST desarrollada con Java 21 y Spring Boot, responsable de la lógica de negocio, la autenticación, la autorización y la gestión de los datos.
- **Base de datos:** PostgreSQL, encargada de almacenar la información de la aplicación.

Ambas aplicaciones se comunican mediante peticiones HTTP utilizando una arquitectura cliente-servidor.

## Arquitectura general

La aplicación sigue una arquitectura cliente-servidor, separando la presentación y la interacción con el usuario de la lógica de negocio y el acceso a los datos.

La solución está organizada en tres componentes principales:

| Componente    | Tecnología                  | Responsabilidad                                                  |
| ------------- | --------------------------- | ---------------------------------------------------------------- |
| Frontend      | Angular 22 y TypeScript     | Interfaz de usuario, navegación y comunicación con la API.       |
| Backend       | Java 21 y Spring Boot 4.1.1 | Lógica de negocio, autenticación, autorización y servicios REST. |
| Base de datos | PostgreSQL                  | Persistencia y gestión de la información.                        |

## Tecnologías utilizadas

### Frontend

- Angular 22.
- TypeScript 6.
- RxJS.
- Angular Router.
- Formularios reactivos.
- CSS nativo.
- pnpm.
- Vitest y jsdom para pruebas unitarias.

### Backend

- Java 21.
- Spring Boot 4.1.1.
- Spring Web MVC.
- Spring Data JPA.
- Hibernate.
- Spring Security.
- JWT.
- PostgreSQL.
- Maven.
- Lombok.

### Infraestructura y herramientas

- Git para el control de versiones.
- Docker como herramienta de contenerización.

## Funcionalidades principales

La aplicación ofrece funcionalidades diferenciadas según el rol del usuario.

### Administrador (ADMIN)

- Gestión de clientes.
- Gestión de empleados.
- Gestión de dispositivos.
- Creación y administración de órdenes de trabajo.
- Gestión y seguimiento de operaciones.
- Consulta de información y estados de las órdenes.

### Empleado (EMPLOYEE)

- Consulta de órdenes de trabajo.
- Seguimiento de operaciones asignadas.
- Consulta de clientes.
- Gestión de información relacionada con las tareas de servicio técnico.

### Cliente (CLIENT)

- Consulta de su perfil.
- Visualización de dispositivos asociados.
- Consulta de información personal.
- Acceso a notificaciones.

## Flujo de datos entre Frontend y Backend

La comunicación entre ambas aplicaciones se realiza mediante una API REST. El frontend no accede directamente a la base de datos, sino que delega las operaciones de consulta y modificación al backend.

### Diagrama del flujo de la aplicación

```mermaid
sequenceDiagram
    actor U as Usuario

    box FRONTEND - Angular
        participant UI as Página / Componente Angular
        participant UC as Caso de uso
        participant PORT as Repositorio
        participant HTTP as HttpClient
        participant FM as Mapper frontend
    end

    box BACKEND - Spring Boot
        participant S as Spring Security + JWT
        participant CTRL as Controller
        participant DTO as Request DTO
        participant SERVICE as Service
        participant MAPPER as Mapper backend
        participant DOMAIN as Entidad de dominio
        participant REPO as Puerto Repository
        participant JPA as JpaRepository
    end

    participant DB as PostgreSQL

    U->>UI: Realiza una acción
    UI->>UC: Ejecuta el caso de uso
    UC->>PORT: Solicita operación
    PORT-->>HTTP: Resuelve implementación mediante inyección de dependencias
    HTTP->>S: Envía HTTP Request / JSON + JWT

    S->>S: Valida autenticación y permisos

    alt Usuario autorizado
        S->>CTRL: Autoriza el acceso
        CTRL->>DTO: Recibe Request DTO
        DTO->>SERVICE: Transfiere los datos
        SERVICE->>MAPPER: Solicita conversión
        MAPPER->>DOMAIN: Convierte DTO a entidad de dominio
        DOMAIN->>REPO: Solicita operación
        REPO->>JPA: Delega operación en JpaRepository
        JPA->>DB: Consulta o modifica datos
        DB-->>JPA: Devuelve datos persistidos
        JPA-->>REPO: Devuelve resultados
        REPO-->>DOMAIN: Devuelve entidades
        DOMAIN-->>MAPPER: Proporciona datos de dominio
        MAPPER-->>SERVICE: Convierte entidad a Response DTO
        SERVICE-->>CTRL: Devuelve Response DTO
        CTRL-->>HTTP: HTTP Response / JSON
        HTTP-->>PORT: HTTP envia los datos al Repositorio
        PORT-->>UC: Pasa los datos
        UC-->>UI: Muestra actualiza los datos en la interfaz
        UI-->>U: Muestra los datos

        HTTP->>FM: Entrega respuesta
        FM->>DB: Convierte DTO a modelo frontend
        DB-->>UI: Devuelve modelo adaptado
        UI-->>U: Actualiza la interfaz

    else Usuario no autenticado o sin permisos
        S-->>HTTP: Rechaza la petición
        alt No autenticado
            HTTP-->>FM: HTTP 401 Unauthorized
        else Sin permisos
            HTTP-->>FM: HTTP 403 Forbidden
        end
        FM-->>UI: Gestiona el error
        UI-->>U: Muestra el estado correspondiente
    end

```

### Descripción del flujo

1. **Interacción del usuario:** el usuario realiza una acción desde la interfaz Angular, como consultar un cliente, crear una orden de trabajo o acceder a su perfil.

2. **Procesamiento en el frontend:** el componente correspondiente delega la operación en un caso de uso de la capa de aplicación.

3. **Comunicación HTTP:** el caso de uso utiliza el contrato de un repositorio, cuya implementación HTTP envía la petición al backend mediante `HttpClient`.

4. **Autenticación y autorización:** Spring Security comprueba el JWT recibido y aplica las reglas de seguridad y permisos correspondientes.

5. **Lógica de negocio:** el backend procesa la operación mediante las capas de aplicación y dominio del módulo correspondiente.

6. **Acceso a los datos:** los repositorios del backend utilizan Spring Data JPA e Hibernate para consultar o modificar la información almacenada en PostgreSQL.

7. **Respuesta del backend:** el servidor devuelve el resultado de la operación mediante una respuesta HTTP, habitualmente en formato JSON.

8. **Procesamiento de la respuesta:** el frontend recibe los DTO, los adapta mediante sus mappers a los modelos de la aplicación y devuelve el resultado a la interfaz.

9. **Actualización de la interfaz:** Angular presenta los datos actualizados al usuario.

### Comunicación y seguridad

- La comunicación entre frontend y backend se realiza mediante HTTP/HTTPS.
- Los datos se intercambian principalmente en formato JSON.
- La autenticación se realiza mediante JWT.
- El frontend incorpora un interceptor HTTP que añade el token a las peticiones correspondientes.
- El backend es responsable de aplicar las reglas reales de autenticación y autorización.
- Los guards de Angular controlan la navegación de la interfaz, pero no sustituyen la seguridad del servidor.
- La configuración CORS del backend permite controlar los orígenes desde los que se aceptan peticiones.

## Estructura general del proyecto

El proyecto está dividido en dos repositorios independientes:

```text
ItServiceManagement/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/paloma/bitcare/
│   │   │   │       ├── common/
│   │   │   │       ├── auth/
│   │   │   │       ├── cliente/
│   │   │   │       ├── empleado/
│   │   │   │       ├── dispositivo/
│   │   │   │       ├── ordentrabajo/
│   │   │   │       ├── operacion/
│   │   │   │       └── notification/
│   │   │   └── resources/
│   │   └── test/
│   ├── mvnw
│   └── README.md
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── app/
    │   │   ├── core/
    │   │   ├── domain/
    │   │   ├── application/
    │   │   ├── infrastructure/
    │   │   ├── features/
    │   │   └── shared/
    │   ├── environments/
    │   ├── main.ts
    │   └── styles.css
    ├── package.json
    ├── pnpm-lock.yaml
    └── README.md
```

### Organización del Backend

El backend utiliza una arquitectura modular basada en separación de responsabilidades y principios de Clean Architecture.

Cada módulo de negocio contiene tres capas principales:

- **Application:** coordina los casos de uso y la lógica de aplicación.
- **Domain:** contiene las entidades y reglas propias del dominio.
- **Infrastructure:** implementa los controladores, repositorios y mecanismos de acceso a recursos externos.

Los principales módulos son:

| Módulo       | Responsabilidad                                                       |
| ------------ | --------------------------------------------------------------------- |
| common       | Configuración global, seguridad, DataInitializer, CORS y excepciones. |
| auth         | Autenticación y registro de usuarios.                                 |
| cliente      | Gestión de clientes.                                                  |
| empleado     | Gestión de empleados.                                                 |
| dispositivo  | Gestión de dispositivos.                                              |
| ordentrabajo | Gestión de órdenes de trabajo.                                        |
| operacion    | Gestión de operaciones.                                               |
| notification | Gestión y envío de notificaciones.                                    |

### Organización del Frontend

El frontend utiliza Angular con una organización por funcionalidades y separación por capas.

| Directorio     | Responsabilidad                                      |
| -------------- | ---------------------------------------------------- |
| core           | Servicios centrales, autenticación, sesión y guards. |
| domain         | Entidades, modelos, enumeraciones y contratos.       |
| application    | Casos de uso y puertos.                              |
| infrastructure | DTO, mappers, repositorios HTTP e interceptores.     |
| features       | Páginas y funcionalidades de la aplicación.          |
| shared         | Componentes reutilizables.                           |
| environments   | Configuración de los entornos y URL de la API.       |

Esta estructura permite mantener separadas las responsabilidades de presentación, aplicación, dominio e infraestructura, facilitando el mantenimiento y las pruebas.

## Requisitos previos

Para ejecutar la aplicación completa es necesario disponer de:

- JDK 21.
- Node.js compatible con Angular 22.
- pnpm 11.x.
- PostgreSQL.
- Git.
- Maven Wrapper (incluido en el backend).

## Instalación y configuración

Para ejecutar el proyecto es necesario clonar ambos repositorios y configurar sus respectivos entornos.

### 1. Clonar los repositorios

```bash
git clone <https://github.com/Paloma1020/ITServiceManagement>
```

### 2. Configurar el Backend

Acceder al directorio del backend:

```bash
cd backend
```

Crear una base de datos PostgreSQL:

```sql
CREATE DATABASE tech_db;
```

Configurar las credenciales de conexión en:

```text
src/main/resources/application.properties
```

### 3. Configurar el Frontend

Acceder al directorio del frontend:

```bash
cd frontend
```

Instalar las dependencias:

```bash
pnpm install
```

La ruta base concreta de la API debe coincidir con la configuración de los adaptadores HTTP del frontend y los endpoints del backend.

## Ejecución del proyecto

Para iniciar la aplicación completa, primero debe estar disponible PostgreSQL, después el backend y finalmente el frontend.

### Backend

Desde la raíz del repositorio:

```bash
mvn spring-boot:run
```

### Frontend

Desde la raíz del repositorio:

```bash
pnpm start
```

```bash
ng serve
```

Una vez iniciados ambos servicios, se podrá acceder a la aplicación desde el navegador y realizar operaciones que requieran comunicación con el backend.

## Autenticación y gestión de roles

La aplicación dispone de autenticación mediante JWT y contempla tres perfiles principales:

| Rol Backend | Rol Frontend | Acceso                                       |
| ----------- | ------------ | -------------------------------------------- |
| ADMIN       | ADMIN        | Administración y gestión general.            |
| EMPLOYEE    | EMPLOYEE     | Gestión y seguimiento de operaciones.        |
| CLIENTE     | CLIENT       | Consulta de perfil y dispositivos asociados. |

Tras iniciar sesión:

1. El usuario envía sus credenciales desde el frontend.
2. El backend valida las credenciales.
3. El backend devuelve el token JWT y el rol correspondiente.
4. El frontend mantiene la información de sesión y utiliza el token en las peticiones protegidas.
5. La navegación dirige al usuario al panel correspondiente a su rol.

El backend es la autoridad definitiva para validar permisos y proteger los recursos.

## Pruebas

Ambos repositorios disponen de sus propios mecanismos de pruebas.

### Backend

Ejecutar las pruebas unitarias mediante Maven:

```bash
mvn test
```

### Frontend

Ejecutar las pruebas mediante Vitest:

```bash
pnpm test
```

También se puede ejecutar la comprobación de compilación y pruebas:

```bash
pnpm check
```

## Documentación específica

Para consultar información más detallada sobre la arquitectura interna, las funcionalidades, los componentes y los comandos disponibles, consultar los README individuales:

- **Backend:** documentación de la API REST, módulos, seguridad, persistencia y lógica de negocio.
- **Frontend:** documentación de las funcionalidades, rutas, componentes, arquitectura Angular y diseño de la interfaz.
