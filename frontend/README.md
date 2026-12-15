# Frontend Web

Aplicación frontend de Frontend para la gestión de clientes, empleados, dispositivos y órdenes de trabajo. La solución está construida con Angular 22 y está diseñada para integrarse con un backend Spring Boot externo.

## Descripción general

Frontend Web es una SPA (Single Page Application) orientada a la administración del negocio y a la experiencia de usuario por roles:

- Administrador: gestión de empleados, clientes y órdenes.
- Empleado: consulta y seguimiento de operaciones y órdenes asignadas.
- Cliente: visualización de sus dispositivos asignados y datos de perfil.

La aplicación combina una organización por funcionalidades propia del ecosistema Angular con separación por capas. También utiliza puertos y adaptadores en puntos concretos para desacoplar los casos de uso del acceso HTTP. Es una solución pragmática: no pretende ser una implementación estricta de Clean Architecture ni de arquitectura hexagonal.

## Stack y tecnologías

- Angular 22
- TypeScript 6
- RxJS
- Angular Router
- Formularios reactivos
- CSS nativo (sin Tailwind)
- pnpm como gestor de dependencias
- Vitest + jsdom para pruebas unitarias

## Requisitos previos

Antes de arrancar la app, asegúrate de tener instalado:

```bash
node --version
pnpm --version
```

Recomendado:

- Node.js compatible con Angular 22
- pnpm 11.x o superior
- Backend Spring Boot disponible en `http://localhost:8080` (o la URL real del entorno)

## Instalación y ejecución

Desde la raíz del proyecto:

```bash
pnpm install
pnpm start
```

Por defecto, Angular servirá la app en una URL local como:

```text
http://localhost:4200
```

### Comandos útiles

| Comando                      | Descripción                                 |
| ---------------------------- | ------------------------------------------- |
| `pnpm start`                 | Inicia el servidor de desarrollo            |
| `pnpm build`                 | Genera build de producción                  |
| `pnpm check`                 | Ejecuta build + pruebas                     |
| `pnpm test`                  | Ejecuta pruebas unitarias                   |
| `pnpm test -- --watch=false` | Ejecuta pruebas sin modo observación        |
| `pnpm watch`                 | Compila en modo watch                       |
| `pnpm audit`                 | Revisa dependencias con avisos de seguridad |

## Estructura del proyecto

```text
src/
  main.ts                         Punto de entrada de Angular
  index.html                      Documento HTML de la aplicación
  styles.css                      Estilos globales y variables CSS
  app/
    app.config.ts                 Proveedores de router, HTTP e interceptores
    app.routes.ts                 Rutas y carga diferida de páginas
    domain/
      entities/                   Entidades de cliente, empleado y operaciones
      enums/                      Roles y estados del dominio
      models/                     Modelos de autenticación y comandos
      repositories/               Puertos de repositorio
    application/
      ports/                      Puertos de sesión y token
      use-cases/
        auth/                     Casos de uso de autenticación y perfil
        clientes/                 Casos de uso de consulta de clientes
        dispositivos/             Consulta de dispositivos del cliente actual
        empleados/                Casos de uso de consulta de empleados
        ordenes-trabajo/          Casos de uso de consulta de órdenes
    infrastructure/
      dto/                         Tipos de datos de la API
      http/                        Configuración HTTP e interceptor de autenticación
      mappers/                     Adaptación DTO ↔ dominio
      repositories/                Adaptadores HTTP de repositorios
      security/                    Almacén de token en memoria
    core/auth/                     Sesión, fachada de autenticación y guards de navegación
    features/
      home/                        Página de inicio
      auth/                        Formularios de login y registro
      admin/pages/                 Panel y gestión de empleados
      employee/pages/              Panel de empleado
      client/pages/                 Panel de cliente
      client/components/            Listado de dispositivos del cliente
      clientes/pages/              Listado y detalle de clientes
      ordenes-trabajo/pages/        Listado y detalle de órdenes
    shared/components/
      dashboard/                   Vista compartida de panel
      profile/                     Perfil de usuario
  environments/                   Configuración de API por entorno
public/                            Recursos estáticos
```

Las pruebas unitarias están junto a la funcionalidad correspondiente en archivos `*.spec.ts`.

## Arquitectura de la aplicación

### Enfoque

La estructura sigue dos convenciones que funcionan bien juntas en una aplicación Angular:

- **Organización por funcionalidades (feature-oriented):** las páginas y componentes se agrupan por área del producto, como autenticación, clientes, empleados y órdenes de trabajo.
- **Separación por capas:** responsabilidades compartidas se distinguen en presentación, casos de uso, dominio e infraestructura.

Algunos límites usan la idea de puertos y adaptadores: los casos de uso hablan con contratos de repositorio y la infraestructura proporciona las implementaciones HTTP. Por eso puede describirse como una arquitectura **por funcionalidades y capas, con desacoplamiento pragmático inspirado en puertos y adaptadores**. No es Clean Architecture ni arquitectura hexagonal estricta: la aplicación también utiliza directamente mecanismos de Angular donde aportan valor, como Router, DI, guards e interceptores.

### Capas y responsabilidades

| Área                | Ubicación                                                                     | Responsabilidad                                                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Presentación        | `features/`, `shared/components/`                                             | Páginas y componentes standalone, interacción con el usuario, formularios y estados visuales. Las páginas delegan las consultas y acciones en casos de uso. |
| Aplicación          | `application/use-cases/`, `application/ports/`                                | Coordina operaciones de la aplicación y declara puertos para dependencias como el token o el estado de sesión.                                              |
| Dominio             | `domain/entities/`, `domain/models/`, `domain/enums/`, `domain/repositories/` | Define los tipos y contratos centrales del frontend sin acoplarlos a los DTO HTTP.                                                                          |
| Infraestructura     | `infrastructure/`                                                             | Implementa repositorios HTTP, DTOs, mappers, configuración de endpoints, interceptor y almacenamiento del token en memoria.                                 |
| Integración Angular | `core/auth/`, `app.config.ts`, `app.routes.ts`                                | Conecta las piezas mediante DI, configura navegación, sesión, guards y carga diferida de páginas.                                                           |

### Flujo de una consulta

```mermaid
flowchart LR
    UI["Página o componente Angular"] --> UC["Caso de uso"]
    UC --> PORT["Puerto de repositorio"]
    PORT -. implementación enlazada por DI .-> ADAPTER["Adaptador HTTP"]
    ADAPTER --> HTTP["HttpClient / API Spring Boot"]
    HTTP --> DTO["Respuesta DTO"]
    DTO --> MAPPER["Mapper y validación"]
    MAPPER --> MODEL["Modelo del frontend"]
    MODEL --> UI
```

`app.config.ts` actúa como punto de composición: asocia los puertos con sus adaptadores HTTP y configura los casos de uso. Por ejemplo, las páginas solicitan listados mediante casos de uso; no necesitan conocer las URLs ni interpretar directamente el JSON del backend.

### Fortalezas de esta estructura

- **Las funcionalidades son fáciles de localizar.** El código de cada área de producto vive cerca de sus páginas y rutas, una organización familiar para equipos Angular.
- **La UI no concentra la integración con la API.** Los casos de uso y repositorios separan la interacción de pantalla del transporte HTTP, lo que reduce lógica duplicada en componentes.
- **Los cambios de contrato quedan contenidos.** Los DTOs y mappers adaptan y validan respuestas externas antes de convertirlas a los modelos que usa la aplicación.
- **Las dependencias se pueden sustituir en pruebas.** Los puertos permiten probar casos de uso con implementaciones falsas, y los adaptadores HTTP se prueban por separado.
- **Se aprovecha Angular en vez de ocultarlo.** Router, componentes standalone e inyección de dependencias resuelven navegación, composición y ciclo de vida con las herramientas habituales del framework.
- **La carga diferida limita el trabajo inicial del navegador.** Las rutas pueden cargar páginas bajo demanda y mantener separadas las entradas por rol.
- **El nivel de abstracción es proporcional al frontend.** Hay límites útiles para mantener y probar el código, sin exigir que cada componente, formulario o servicio se modele como una capa empresarial independiente.

### Límites y decisiones conscientes

- Tener carpetas llamadas `domain`, `application` o `infrastructure` no convierte por sí solo el proyecto en Clean Architecture. La arquitectura depende de las dependencias y responsabilidades reales.
- Los casos de uso no dependen directamente de Angular, pero sí usan RxJS para representar operaciones asíncronas.
- La composición de dependencias, guards, navegación y sesión está integrada con Angular; por tanto, el framework no queda completamente fuera de los límites internos.
- El dominio del frontend es ligero porque buena parte de las reglas y la autorización pertenecen al backend Spring Boot. No se busca duplicar su lógica de negocio en el navegador.
- Los guards controlan la navegación y la experiencia de usuario, pero la autorización efectiva y el filtrado de datos deben aplicarse en Spring Security.

Esta elección prioriza claridad, pruebas y facilidad de evolución sin forzar una arquitectura más rígida de la que necesita una SPA. Si la lógica de negocio crece, se pueden endurecer los límites gradualmente —por ejemplo, moviendo reglas estables a casos de uso o al dominio— sin rehacer toda la estructura.

### Navegación y autenticación

Las páginas se cargan de forma diferida con `loadComponent`. El dashboard compartido sirve como carcasa por rol y el componente de dispositivos del cliente mantiene esa consulta y presentación en su funcionalidad. En un login satisfactorio, el token y el rol se guardan en memoria. `RoleNavigationService` dirige a `/admin/dashboard`, `/employee/dashboard` o `/client/dashboard`; el rol `CLIENTE` del backend se normaliza a `CLIENT` y los roles desconocidos se rechazan.

Los contratos actuales no incluyen endpoints confirmados para todos los detalles ni paginación. Algunas pantallas obtienen el detalle a partir de los listados; antes de escalar esos datos, conviene acordar endpoints de detalle, paginación y búsqueda con el backend.

## Gestión de usuario y autenticación

### Flujo actual

1. El usuario hace login con email y contraseña.
2. El backend devuelve un JWT y el rol del usuario.
3. La aplicación guarda el token y el rol en memoria.
4. El interceptor añade el header `Authorization: Bearer ...` a llamadas autorizadas.
5. El guard de navegación redirige según el rol.

### Roles soportados

```ts
ADMIN;
EMPLOYEE;
CLIENT;
```

La app normaliza el valor del backend `CLIENTE` a `CLIENT` para unificar la lógica de UI.

### Roles y rutas

| Rol      | Ruta destino          |
| -------- | --------------------- |
| ADMIN    | `/admin/dashboard`    |
| EMPLOYEE | `/employee/dashboard` |
| CLIENT   | `/client/dashboard`   |

### Reglas importantes

- El token no se guarda en `localStorage` ni `sessionStorage`.
- La sesión se mantiene en memoria durante la navegación.
- Al recargar la página, el usuario debe volver a autenticarse.
- Los guards solo controlan la navegación; la seguridad real debe estar en Spring Security.

## DTOs principales

### Login

```ts
LoginResponseDto {
  token: string;
  role: Role;
}
```

### Registro

Se usa un DTO con campos como:

```ts
email
password
nombre
apellidos
direccion
fechaNacimiento
telefono
telefonoEmpresa?
```

### Perfil de usuario

```ts
PerfilDto {
  nombre
  apellidos
  email
  telefono
  direccion
  fechaNacimiento
  rol
}
```

### Cliente

```ts
DetalleClienteDto {
  numeroCliente
  nombre
  apellidos
  fechaNacimiento
  telefono
  telefonoEmpresa
  direccion
  dispositivos
}
```

### Empleado

```ts
DetalleEmpleadoDto {
  numeroEmpleado
  nombre
  apellidos
  email
  telefono
  roles
  operacion
}
```

### Dispositivo

```ts
DispositivoDetalleDto {
  numeroDispositivo
  tipo
  marca
  modelo
  numSerie
  descripcion
  fechaRegistro
  idCliente
  nombreCliente
}
```

> Nota: el contrato de dispositivo no incluye estado explícito. La interfaz lo deja pendiente de confirmación con el backend.

### Orden de trabajo

```ts
OrdenTrabajoDto {
  numeroOrden
  descripcion
  cliente
  empleado
  dispositivo
  operaciones
}
```

## Reglas de negocio y observaciones

- El backend es la fuente de verdad para permisos, validaciones y alcance de datos.
- Los guards del frontend ayudan a la navegación, pero no sostienen seguridad real.
- Algunas pantallas resuelven detalles desde la propia lista, porque aún no hay endpoint específico de detalle confirmado.
- Las rutas y contratos están diseñados para ser fácilmente ajustables si el backend cambia el payload o la nomenclatura.

## Pruebas

La aplicación incluye pruebas unitarias para:

- formularios de login y registro,
- validaciones de roles,
- interceptor HTTP,
- navegación por rol,
- adaptadores HTTP de clientes, empleados y órdenes,
- servicios de sesión y autenticación.

Ejecutar:

```bash
pnpm test
```

## Limitaciones actuales

- El backend real debe confirmar la URL exacta de cada endpoint.
- Algunos endpoints aún están marcados como pendientes de validación.
- El logout no está configurado aún.
- El control de sesión se mantiene en memoria, no en almacenamiento persistente.

## Siguientes pasos recomendados

1. Confirmar los endpoints reales con Spring Boot.
2. Verificar los DTOs de cliente, empleado, dispositivo y orden.
3. Ajustar la configuración de `environment.ts` y `environment.production.ts`.
4. Validar el flujo completo desde login hasta acceso a rutas y datos protegidos.

# Web — frontend

Aplicación web SPA construida con Angular para presentar las pantallas: acceso, paneles por rol, clientes, empleados, dispositivos, órdenes de trabajo, operaciones y perfil.

## Contenido

- [Tecnologías y versiones](#tecnologías-y-versiones)
- [Requisitos, instalación y comandos](#requisitos-instalación-y-comandos)
- [Estructura](#estructura)
- [Arquitectura frontend](#arquitectura-frontend)
- [Páginas y rutas](#páginas-y-rutas)
- [Componentes reutilizables](#componentes-reutilizables)
- [Sistema de diseño](#sistema-de-diseño)
- [Diseño responsive](#diseño-responsive)
- [Métodos e interacciones](#métodos-e-interacciones)

## Descripción y alcance

Es una interfaz de usuario en español implementada como aplicación Angular de página única. Sus componentes presentan datos, formularios, navegación y estados visuales para los perfiles ADMIN, EMPLOYEE y CLIENT.

La interfaz contiene validación de formularios, filtros y paginación en el navegador, además de lógica de presentación como mostrar errores, confirmar acciones o actualizar temporalmente el estado visible.

Las pantallas que cargan o guardan datos usan casos de uso y adaptadores HTTP existentes en el frontend. Para que esas acciones obtengan datos reales se necesita un servicio externo compatible con la configuración de API. Ejecutar y compilar la SPA no inicia dicho servicio.

## Tecnologías y versiones

- Angular 22
- Angular CLI
- TypeScript
- RxJS
- Vitest
- jsdom
- tslib
- pnpm

## Requisitos, instalación y comandos

### Requisitos

- Node.js compatible con Angular 22.
- pnpm `11.17.0` (versión declarada en `package.json`).
- Navegador moderno.
- No hace falta un backend para arrancar la SPA; las acciones de datos sí dependen de un servicio externo configurado y disponible.

### Instalación

Desde la raíz de este proyecto (`frontend/`):

```bash
pnpm install --frozen-lockfile
```

### Comandos

| Comando      | Resultado                                                                        |
| ------------ | -------------------------------------------------------------------------------- |
| `pnpm start` | Inicia el servidor Angular de desarrollo; por defecto, `http://localhost:4200`.  |
| `pnpm build` | Compila la aplicación. La configuración de build predeterminada es `production`. |
| `pnpm watch` | Ejecuta una compilación de desarrollo en modo watch.                             |
| `pnpm test`  | Ejecuta las pruebas con el builder de pruebas de Angular y Vitest.               |
| `pnpm check` | Ejecuta build y pruebas (`ng build && ng test --watch=false`).                   |

## Estructura

```text
frontend/
├── angular.json                 Configuración de build, serve, assets y tests
├── package.json                 Dependencias y comandos npm/pnpm
├── pnpm-lock.yaml               Versiones resueltas de dependencias
├── README.md                    Esta documentación
├── public/                      Recursos estáticos, incluido favicon
├── src/
│   ├── index.html               Documento HTML anfitrión
│   ├── main.ts                  Bootstrap de Angular
│   ├── styles.css               Tokens, estilos globales y responsive
│   ├── environments/            URLs base por entorno
│   └── app/
│       ├── app.ts               Componente raíz
│       ├── app.config.ts        Router, HTTP, interceptor y composición DI
│       ├── app.routes.ts         Rutas y guards
│       ├── core/auth/           Sesión, autenticación, guards y navegación por rol
│       ├── domain/              Entidades, modelos, enums y contratos del cliente
│       ├── application/         Puertos y casos de uso del frontend
│       ├── infrastructure/      DTO, mappers, HTTP, repositorios y token
│       ├── features/            Páginas y componentes agrupados por funcionalidad
│       └── shared/components/   Layout, cabecera, dashboard, perfil y tabla común
└── tests/                       Pruebas unitarias agrupadas por capa/funcionalidad
```

### Archivos y áreas principales

- `src/app/app.routes.ts`: declara la navegación, carga diferida de páginas y guards.
- `src/app/app.config.ts`: configura Router, `HttpClient`, interceptor y proveedores.
- `src/styles.css`: define las variables de diseño, estilos comunes, tablas, formularios, estados y breakpoints generales.
- `src/app/features/`: contiene las pantallas concretas.
- `src/app/shared/components/`: contiene piezas compartidas entre rutas.
- `src/app/domain/`, `application/` e `infrastructure/`: estructuran los modelos y la integración del lado cliente; no contienen el servidor ni establecen su disponibilidad.
- `tests/`: incluye pruebas de formularios, servicios, guards, casos de uso, mappers y adaptadores HTTP.

## Arquitectura frontend

La aplicación combina componentes Angular standalone organizados por funcionalidad con separación de responsabilidades por capas:

| Área                | Ubicación                                                                     | Responsabilidad en este frontend                                                                                       |
| ------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Presentación        | `features/`, `shared/components/`                                             | Renderizar páginas, formularios, tablas, mensajes y navegación; mantener estado visual local.                          |
| Aplicación          | `application/use-cases/`, `application/ports/`                                | Coordinar llamadas del cliente y expresar dependencias mediante contratos. Los casos de uso no implementan el backend. |
| Modelos del cliente | `domain/entities/`, `domain/models/`, `domain/enums/`, `domain/repositories/` | Tipar los datos y contratos utilizados por la interfaz y los adaptadores.                                              |
| Integración HTTP    | `infrastructure/`                                                             | Configurar peticiones, mapear DTO, implementar adaptadores HTTP e incluir el interceptor de token.                     |
| Integración Angular | `core/auth/`, `app.config.ts`, `app.routes.ts`                                | Componer dependencias, controlar navegación y mantener la sesión de interfaz.                                          |

Flujo habitual de datos:

```text
Página/componente → caso de uso del cliente → contrato de repositorio
                  → adaptador HTTP → servicio externo configurable
                  → DTO/mapper → modelo del cliente → interfaz
```

Las páginas no son un backend y los casos de uso no confieren autoridad sobre datos o permisos. Las reglas de negocio y autorización efectivas corresponden al servicio externo. Los guards solo limitan la navegación de la interfaz.

Los adaptadores `*HttpRepository` implementan los contratos del cliente para autenticación, clientes, empleados, dispositivos, operaciones, órdenes de trabajo y notificaciones. Los DTO y mappers convierten las respuestas del servicio externo a modelos que consume la UI; no ejecutan el servicio ni garantizan que el contrato remoto esté disponible.

### Sesión y acceso

- `AuthService` delega login, registro y logout a sus casos de uso; después del login guarda el token y rol y solicita el perfil.
- `TokenService` mantiene el token en memoria y lo conserva en `sessionStorage`.
- `SessionService` expone señales de perfil y rol; persiste esos datos en `sessionStorage` para restaurar la interfaz dentro de la pestaña.
- `RoleNavigationService` lleva a cada panel según `UserRole`.
- `authGuard` exige token y rol en el cliente y `roleGuard` compara el rol de la sesión con los metadatos de ruta.
- `authInterceptor` adjunta el token solo a peticiones del origen/prefijo de API configurado. Ante 401 limpia la sesión y dirige al login; ante 403 dirige a inicio. Los guards y el interceptor no sustituyen autorización del servidor.

## Páginas y rutas

Las páginas se cargan mediante `loadComponent`. `ADMIN` y `EMPLOYEE` comparten varias áreas; el acceso definido en la tabla es el control de navegación frontend, no una garantía de autorización remota.

| Ruta                            | Acceso de interfaz | Página y contenido                                                                                                                                                                                           |
| ------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                             | Pública            | Inicio promocional con marca, mensaje principal e ilustración CSS; enlaza a login y registro.                                                                                                                |
| `/login`                        | Pública            | Formulario de correo y contraseña, errores de validación/solicitud y acceso a registro.                                                                                                                      |
| `/register`                     | Pública            | Formulario de alta con datos personales, email, contraseña, dirección, fecha de nacimiento y teléfonos; muestra error o confirmación.                                                                        |
| `/admin/dashboard`              | ADMIN              | Panel de administración con saludo y `AdminResumenComponent`: métricas de órdenes, búsqueda, filtros de cliente/estado, tabla y paginación.                                                                  |
| `/employee/dashboard`           | EMPLOYEE           | Panel de empleado con saludo. Las secciones de órdenes, operaciones y clientes están disponibles desde la navegación lateral; esta pantalla no proyecta el resumen de ADMIN.                                 |
| `/client/dashboard`             | CLIENT             | Panel de cliente con tarjetas de dispositivos (tipo, número, marca/modelo, estado, serie, cliente, descripción y fecha) y estados de carga, error y vacío. La cabecera incluye notificaciones para este rol. |
| `/admin/profile`                | ADMIN              | Perfil común: consulta y edición de nombre, apellidos, correo y teléfono; incluye formulario de cambio de contraseña.                                                                                        |
| `/employee/profile`             | EMPLOYEE           | Misma página de perfil compartida.                                                                                                                                                                           |
| `/client/profile`               | CLIENT             | Misma página de perfil compartida.                                                                                                                                                                           |
| `/clientes/listaclientes`       | ADMIN, EMPLOYEE    | Tabla con selección, cliente, número, email y conteo de dispositivos; búsqueda por nombre/apellidos, eliminación en lote, enlace al detalle y paginación.                                                    |
| `/clientes/listaclientes/:id`   | ADMIN, EMPLOYEE    | Detalle del cliente: datos personales editables y lista de dispositivos con sus campos; formulario de alta y acciones de editar/eliminar.                                                                    |
| `/clientes/crear`               | ADMIN, EMPLOYEE    | Formulario de alta de cliente con campos personales y confirmación visual.                                                                                                                                   |
| `/empleados/listaempleados`     | ADMIN              | Tabla con selección, empleado, número, email y conteo de operaciones; búsqueda, eliminación en lote y paginación.                                                                                            |
| `/empleados/listaempleados/:id` | ADMIN              | La misma página muestra datos editables del empleado y sus operaciones asociadas con estado y referencias a la orden.                                                                                        |
| `/empleados/crear`              | ADMIN              | Formulario de alta de empleado con datos de contacto, especialidad y departamento.                                                                                                                           |
| `/ordenes-trabajo`              | ADMIN, EMPLOYEE    | Resumen de seis estados y tabla con selección, orden, cliente, empleado, dispositivo, estado y entrega; búsqueda, eliminación en lote, enlace de alta y paginación.                                          |
| `/ordenes-trabajo/crear`        | ADMIN, EMPLOYEE    | Formulario por pasos/secciones para datos de la orden, búsqueda y selección de cliente, dispositivo asociado y empleado.                                                                                     |
| `/ordenes-trabajo/:id`          | ADMIN, EMPLOYEE    | Detalle dividido en tarjetas para orden, dispositivo y operaciones; permite editar descripción/fecha/empleado, estado, datos editables del dispositivo y operaciones relacionadas.                           |
| `/operaciones`                  | ADMIN, EMPLOYEE    | Resumen de estados y tabla con número, descripción, empleado, estado y orden; búsqueda, acceso al detalle por fila/enlace y paginación.                                                                      |
| `/operaciones/:id`              | ADMIN, EMPLOYEE    | Tarjeta de detalle con empleado, orden, fechas y descripción; selector de estado con guardar/cancelar.                                                                                                       |

Las notificaciones no tienen una ruta independiente: el menú se integra en la cabecera cuando el rol actual es CLIENT. La búsqueda de cabecera ofrece destinos de navegación predefinidos; no busca registros de clientes, órdenes u operaciones.

## Componentes reutilizables

Todos los componentes enumerados son standalone. No hay contratos `Output` en estos componentes compartidos; las acciones se gestionan internamente o mediante navegación.

| Componente                                                  | Contrato público                                                                                                                                             | Responsabilidad y uso                                                                                                                                                                                          |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WorkspaceLayoutComponent` (`app-workspace-layout`)         | Sin `Input`/`Output`. Proyecta el contenido de página y el slot `[workspace-heading]`.                                                                       | Carcasa autenticada con sidebar por rol, navegación y `WorkspaceHeaderComponent`. Usado por dashboards, perfil y páginas de gestión.                                                                           |
| `WorkspaceHeaderComponent` (`app-workspace-header`)         | Sin `Input`/`Output`.                                                                                                                                        | Cabecera oscura con búsqueda de navegación, identidad/rol, menú «Mi perfil», cierre de sesión y notificaciones para CLIENT. Consume la sesión y sus casos de uso.                                              |
| `DashboardPage` (`app-dashboard`)                           | `@Input() title: string` obligatorio; `@Input() section: 'admin' \| 'employee' \| 'client'` obligatorio. Slots `[admin-content]` y contenido por proyección. | Saludo en cabecera y marco de panel. Lo usan las tres páginas dashboard. ADMIN proyecta `AdminResumenComponent`; CLIENT proyecta `ClientDevicesComponent`.                                                     |
| `DataTableComponent` (`app-data-table`)                     | `@Input() ariaLabel: string` obligatorio; sin `Output`.                                                                                                      | Envuelve contenido de tabla en una región accesible con desplazamiento horizontal. Usado por resumen ADMIN y listados de clientes, empleados, órdenes y operaciones. No gestiona filas, filtros ni paginación. |
| `ClientDevicesComponent` (`app-client-devices`)             | Sin `Input`/`Output`.                                                                                                                                        | Carga y presenta tarjetas de dispositivos del cliente actual; incluye actualizar/reintentar y estados de carga, error y lista vacía. Se proyecta en el dashboard CLIENT.                                       |
| `ClientNotificationsComponent` (`app-client-notifications`) | Sin `Input`/`Output`.                                                                                                                                        | Menú desplegable del cliente con lista, fecha, contador, actualización y eliminación de notificaciones. Se monta desde la cabecera para CLIENT.                                                                |
| `AdminResumenComponent` (`app-admin-resumen`)               | Sin `Input`/`Output`.                                                                                                                                        | Métricas y tabla filtrable/paginada de órdenes para el dashboard ADMIN.                                                                                                                                        |
| `ProfilePage`                                               | Sin `Input`/`Output`.                                                                                                                                        | Vista compartida de perfil, edición de datos y cambio de contraseña; se carga para cada ruta de perfil.                                                                                                        |

## Sistema de diseño

Los valores principales se centralizan como custom properties en `src/styles.css`. Las reglas locales de algunas páginas complementan esos tokens con ajustes específicos.

### Paleta y estados

| Uso                          | Color             | HEX       |
| ---------------------------- | ----------------- | --------- |
| Fondo general                | Blanco Perla Frío | `#F5F8FC` |
| Estructura y texto principal | Grafito Azulado   | `#1E2A3A` |
| Acento principal             | Índigo Suave      | `#5B4CB3` |
| Secundario                   | Azul Pizarra      | `#3D5A80` |
| Apoyo                        | Azul Petróleo     | `#1F7A8C` |
| Información                  | Azul Claro        | `#4EA3F1` |
| Alerta / proceso en curso    | Azul Ámbar        | `#E39D4D` |
| Peligro / cancelación        | Rojo Cereza       | `#C94F6D` |

Los seis estados se presentan con badges de fondo claro y texto del color identificativo:

| Estado     | Texto     | Fondo claro usado |
| ---------- | --------- | ----------------- |
| Pendiente  | `#7186A6` | `#EDF1F7`         |
| En curso   | `#E39D4D` | `#FDF2E5`         |
| Finalizada | `#23947B` | `#E7F4F1`         |
| Reparada   | `#7656B5` | `#F0ECF8`         |
| Entregada  | `#3478C8` | `#EAF2FB`         |
| Cancelada  | `#C94F6D` | `#FBEFF3`         |

Las clases compartidas son `status-badge` junto a `status-pending`, `status-progress`, `status-completed`, `status-repaired`, `status-delivered` y `status-cancelled`. Los selectores de formularios muestran los mismos estados como opciones, no como badges.

### Tipografía, superficies y controles

- **Tipografía:** Inter con fallback a `-apple-system`, BlinkMacSystemFont y Segoe UI; no se descarga una fuente mediante una dependencia del proyecto.
- **Fondos:** superficie principal `#F5F8FC`, tarjetas blancas y áreas de apoyo azul muy claro.
- **Cabecera y navegación:** cabecera de workspace en Grafito Azulado; sidebar clara con enlace activo en índigo suave.
- **Botones y enlaces principales:** Índigo Suave. El estilo global actual también presenta los botones `records-delete-button` en índigo; los tokens de peligro se utilizan en avisos y badges de cancelación, con posibles ajustes locales por componente.
- **Tarjetas:** borde fino, radios redondeados y sombras discretas declaradas en `--shadow-card` y `--shadow-soft`.
- **Espaciado y radios:** tokens `--space-1` a `--space-12` (`0.25rem`, `0.5rem`, `0.75rem`, `1rem`, `1.5rem`, `2rem`, `3rem`) y `--radius-sm/md/lg` (`0.65rem`, `1rem`, `1.5rem`).
- **Sombras:** `--shadow-card: 0 16px 48px rgb(30 42 58 / 7%)` y `--shadow-soft: 0 8px 26px rgb(30 42 58 / 6%)`.
- **Formularios:** controles de ancho disponible, etiquetas explícitas, mensajes de validación y foco visible.
- **Tablas:** `DataTableComponent` aporta región accesible y scroll horizontal; la tabla usa encabezados, hover, selección y paginación visual común.
- **Iconografía:** caracteres Unicode en navegación e ilustraciones y SVG inline en el acceso a notificaciones; no hay una biblioteca de iconos.
- **Accesibilidad visual:** uso de `:focus-visible`, etiquetas y nombres accesibles, `role="status"`/`role="alert"` para estados y `aria-live` en indicadores de página donde corresponde.

Los tokens expresan la paleta principal; además se usan blanco, tonos claros de fondo/borde y algunas variaciones locales de ilustración o estados hover.

## Diseño responsive

Los breakpoints generales de `src/styles.css` son:

| Breakpoint         | Comportamiento principal                                                                                                                                                                     |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `max-width: 800px` | Reduce la sidebar de escritorio de 245 a 205 px, ajusta cabecera y espaciado y pasa la cuadrícula de tarjetas a dos columnas.                                                                |
| `max-width: 620px` | La sidebar pasa a una franja superior; su navegación se desplaza horizontalmente. Se ocultan rótulos secundarios, se apilan formularios y tarjetas y se ajustan cabecera, tablas y acciones. |
| `max-width: 420px` | Se oculta el texto de identidad del usuario y se estrecha el buscador y la paginación.                                                                                                       |

Hay reglas adicionales en componentes: `900px` y `600px` en el resumen administrativo; `700px` en formularios/paneles y notificaciones; `640px` en el detalle del cliente. El detalle de orden y el formulario de orden también usan `600px`.

Las áreas principales usan Grid y Flexbox. En pantallas estrechas las tablas mantienen su estructura y se desplazan horizontalmente dentro de su región, en vez de forzar el ancho de toda la página. El documento fija un ancho mínimo de 320 px.

## Métodos e interacciones

Los métodos siguientes son handlers o comportamientos visibles de la interfaz. Los nombres se corresponden con la implementación; no representan una garantía de que un servicio externo esté activo.

| Pantalla/componente            | Métodos y parámetros                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Comportamiento visual                                                                                                                                                                               |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login                          | `submit()`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Valida email/contraseña, muestra carga/error, delega el acceso y navega al dashboard según el rol recibido.                                                                                         |
| Registro                       | `invalid(field)` (`field` es un control del formulario); `submit()`                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Consulta estado de validación y envía el formulario; muestra progreso, error o confirmación y limpia el formulario tras éxito.                                                                      |
| Cabecera                       | `toggleUserMenu()`; `updateSearch(event: Event)`; `logout()`                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Abre/cierra el menú de perfil, filtra destinos locales de navegación por texto y gestiona el indicador de cierre de sesión. `searchResults` calcula sugerencias según el rol.                       |
| Perfil                         | `loadProfile()`; `editProfile(user: UserProfile)`; `cancelProfileEdit(user: UserProfile)`; `saveProfile(user: UserProfile)`; `togglePasswordForm()`; `cancelPasswordChange()`; `passwordFieldInvalid(field)`; `savePassword()`                                                                                                                                                                                                                                                                                          | Carga/reintenta el perfil, prepara o cancela edición, valida y guarda campos y gestiona el formulario de contraseña con mensajes de resultado.                                                      |
| Dashboard ADMIN                | `loadOrders()`; `isCompleted(state: Estado)`; `statusLabel(state: Estado)`; `normalize(value: string)`; `updateSearch(event: Event)`; `updateClientFilter(event: Event)`; `updateStatusFilter(event: Event)`; `clearFilters()`; `previousPage()`; `nextPage()`                                                                                                                                                                                                                                                          | Carga órdenes, calcula métricas, filtra localmente por texto/cliente/estado, reinicia página al cambiar filtros y cambia entre páginas.                                                             |
| Listado de clientes            | `loadClients()`; `updateSearch(event: Event)`; `detailClientId(client: Cliente)`; `previousPage()`; `nextPage()`; `toggleClientSelection(numeroCliente: string)`; `requestDeleteSelected()`; `cancelDeleteSelected()`; `deleteSelectedClients()`                                                                                                                                                                                                                                                                        | Busca por nombre/apellidos sin distinguir diacríticos, pagina localmente, comprueba IDs para navegación/borrado y presenta confirmación y resultados parciales de eliminación.                      |
| Listado/detalle de empleados   | `loadEmployees()`; `updateSearch(event: Event)`; `previousPage()`; `nextPage()`; `toggleEmployeeSelection(numeroEmpleado: string, event: Event)`; `requestDeleteSelected()`; `cancelDeleteSelected()`; `deleteSelectedEmployees()`; `editEmployee(employee: Empleado)`; `cancelEmployeeEdit(employee: Empleado)`; `saveEmployee(employee: Empleado)`                                                                                                                                                                    | Carga lista o detalle según `:id`, filtra/pagina y permite edición y borrado en lote con confirmación, validación y mensajes de resultado.                                                          |
| Alta de cliente/empleado       | `invalid(field)` (control del formulario); `createClient()` / `createEmployee()`                                                                                                                                                                                                                                                                                                                                                                                                                                        | Valida el formulario, marca controles inválidos y muestra carga, error o el número devuelto para confirmación visual.                                                                               |
| Detalle de cliente             | `loadClient()`; `editClient(client: Cliente)`; `cancelEdit(client: Cliente)`; `saveClient(client: Cliente)`; `hasDeviceId(device: Dispositivo)`; `toggleDeviceForm()`; `addDevice()`; `requestDeleteDevice(device: Dispositivo)`; `cancelDeleteDevice()`; `deleteDevice(device: Dispositivo)`; `editDevice(device: Dispositivo)`; `cancelDeviceEdit()`; `saveDevice(device: Dispositivo)`                                                                                                                               | Carga datos, alterna edición del cliente/dispositivo y alta, y pide confirmación antes de borrar. Deshabilita acciones incompatibles durante una operación.                                         |
| Listado de órdenes             | `loadOrders()`; `countByState(state: Estado)`; `detailOrderId(order: OrdenTrabajo)`; `updateSearch(event: Event)`; `previousPage()`; `nextPage()`; `toggleOrderSelection(numeroOrden: string, event: Event)`; `requestDeleteSelected()`; `cancelDeleteSelected()`; `deleteSelectedOrders()`; `stateLabel(state: Estado)`                                                                                                                                                                                                | Resume estados, busca por datos de orden/cliente/empleado/dispositivo/operaciones, pagina y permite eliminación en lote con manejo de resultados parciales.                                         |
| Alta de orden                  | `loadClients()`; `loadEmployees()`; `updateClientSearch(event: Event)`; `updateEmployeeSearch(event: Event)`; `selectClient(client: Cliente)`; `selectEmployee(employee: Empleado)`; `selectDevice(device: Dispositivo)`; `createOrder()`                                                                                                                                                                                                                                                                               | Filtra localmente listas cargadas, presenta resultados para elegir cliente/empleado/dispositivo y comprueba selección/campos antes de enviar. Cambiar cliente reinicia la selección de dispositivo. |
| Detalle de orden               | `loadOrder()`; `loadEmployees()`; `modificar()` / `cancelar()` / `guardar()`; `editarDispositivo()` / `cancelarDispositivo()` / `guardarDispositivo()`; `mostrarFormularioOperacion()` / `cancelarNuevaOperacion()` / `guardarNuevaOperacion()`; `solicitarEliminarOperacion(operation: Operacion)` / `cancelarEliminacionOperacion()` / `eliminarOperacion(operation: Operacion)`; `editarOperacion(operation: Operacion)` / `cancelarOperacion()` / `guardarCambiosOperacion()`; `guardarEstado()`; `estadoChanged()` | Carga la orden y empleados; conmuta formularios de orden/dispositivo/operación; valida IDs y campos; muestra carga, éxito, error y confirmaciones; actualiza el estado visible.                     |
| Listado/detalle de operaciones | `loadOperations()`; `countByState(state: Estado)`; `stateLabel(state: Estado)`; `updateSearch(event: Event)`; `previousPage()`; `nextPage()`; `operationDetailId(operation: Operacion)`; `openOperation(operation: Operacion, event?: Event)`                                                                                                                                                                                                                                                                           | Busca localmente, resume estados, pagina y abre el detalle si puede determinar un ID numérico. La tabla permite activar la fila con teclado.                                                        |
| Detalle de operación           | `loadOperation()`; `stateLabel(state: Operacion['estado'])`; `onStateChange(event: Event)`; `cancelStateChange()`; `saveState()`                                                                                                                                                                                                                                                                                                                                                                                        | Carga detalle, presenta estado seleccionado y acciones de cancelar/guardar solo si hay cambios; mantiene mensajes de éxito, error y aviso de sincronización visual.                                 |
| Dispositivos del cliente       | `loadDevices()`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Carga o vuelve a solicitar el listado y alterna estados de carga, error/reintento y lista vacía.                                                                                                    |
| Notificaciones                 | `toggle()`; `loadNotifications()`; `deleteNotification(notification: Notificacion)`                                                                                                                                                                                                                                                                                                                                                                                                                                     | Abre/cierra el desplegable, actualiza el listado y elimina una notificación; presenta errores y deshabilita acciones mientras se procesa una eliminación.                                           |
