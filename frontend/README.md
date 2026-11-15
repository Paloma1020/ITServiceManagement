# Bitcare Web

Aplicación frontend de Bitcare para la gestión de clientes, empleados, dispositivos y órdenes de trabajo. La solución está construida con Angular 22 y está diseñada para integrarse con un backend Spring Boot externo.

## Descripción general

Bitcare Web es una SPA (Single Page Application) orientada a la administración del negocio y a la experiencia de usuario por roles:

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

| Comando | Descripción |
| --- | --- |
| `pnpm start` | Inicia el servidor de desarrollo |
| `pnpm build` | Genera build de producción |
| `pnpm check` | Ejecuta build + pruebas |
| `pnpm test` | Ejecuta pruebas unitarias |
| `pnpm test -- --watch=false` | Ejecuta pruebas sin modo observación |
| `pnpm watch` | Compila en modo watch |
| `pnpm audit` | Revisa dependencias con avisos de seguridad |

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

| Área | Ubicación | Responsabilidad |
| --- | --- | --- |
| Presentación | `features/`, `shared/components/` | Páginas y componentes standalone, interacción con el usuario, formularios y estados visuales. Las páginas delegan las consultas y acciones en casos de uso. |
| Aplicación | `application/use-cases/`, `application/ports/` | Coordina operaciones de la aplicación y declara puertos para dependencias como el token o el estado de sesión. |
| Dominio | `domain/entities/`, `domain/models/`, `domain/enums/`, `domain/repositories/` | Define los tipos y contratos centrales del frontend sin acoplarlos a los DTO HTTP. |
| Infraestructura | `infrastructure/` | Implementa repositorios HTTP, DTOs, mappers, configuración de endpoints, interceptor y almacenamiento del token en memoria. |
| Integración Angular | `core/auth/`, `app.config.ts`, `app.routes.ts` | Conecta las piezas mediante DI, configura navegación, sesión, guards y carga diferida de páginas. |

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
ADMIN
EMPLOYEE
CLIENT
```

La app normaliza el valor del backend `CLIENTE` a `CLIENT` para unificar la lógica de UI.

### Roles y rutas

| Rol | Ruta destino |
| --- | --- |
| ADMIN | `/admin/dashboard` |
| EMPLOYEE | `/employee/dashboard` |
| CLIENT | `/client/dashboard` |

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
