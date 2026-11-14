# Bitcare Web

Aplicación frontend de Bitcare para facilitar el acceso a servicios de cuidado. Incluye una página de inicio, formularios de inicio de sesión y registro, y paneles iniciales para administración, empleados y clientes.

Este repositorio contiene únicamente el frontend Angular. El backend se desarrolla como un servicio externo Spring Boot; sus contratos y disponibilidad deben confirmarse con el equipo responsable antes de integrar o desplegar la aplicación.

## Tecnologías

- Angular 22 con componentes standalone, Angular Router y formularios reactivos.
- TypeScript 6.
- RxJS para operaciones asíncronas y HTTP.
- pnpm 11.17.0 como gestor de paquetes.
- Angular CLI y el builder de pruebas unitarias de Angular, con Vitest y jsdom.
- CSS tradicional con estilos globales y estilos por componente. No se usa Tailwind.

## Requisitos previos

- Node.js compatible con Angular CLI 22 (se recomienda una versión LTS compatible).
- pnpm 11.17.0, definido en `package.json`.
- Acceso al backend Spring Boot para probar las operaciones HTTP de autenticación y registro.

Comprueba las versiones instaladas:

```bash
node --version
pnpm --version
```

## Instalación y ejecución

Desde la raíz del repositorio:

```bash
pnpm install
pnpm start
```

El servidor de desarrollo de Angular muestra en la terminal la URL local disponible; normalmente es `http://localhost:4200`. Para detenerlo, usa `Ctrl+C`.

Comandos disponibles:

| Comando | Descripción |
| --- | --- |
| `pnpm start` | Inicia el servidor de desarrollo (`ng serve`). |
| `pnpm build` | Genera el build de producción (`ng build`). |
| `pnpm watch` | Compila en modo desarrollo y vuelve a compilar al detectar cambios. |
| `pnpm test` | Ejecuta las pruebas unitarias con Angular/Vitest. |
| `pnpm test -- --watch=false` | Ejecuta las pruebas sin dejar el proceso en modo observación. |
| `pnpm ng -- <comando>` | Ejecuta un comando de Angular CLI, por ejemplo `pnpm ng -- version`. |
| `pnpm audit` | Consulta avisos de seguridad conocidos para las dependencias del lockfile. |

El build usa la configuración de producción por defecto. Esta configuración incluye presupuestos para el tamaño del bundle y los estilos de componentes, y aplica hash a los archivos generados.

## Configuración del backend

La configuración inicial está en `src/app/infrastructure/http/api.config.ts`:

| Operación | Base/ruta inicial | Método y respuesta |
| --- | --- | --- |
| API | `http://localhost:8080` | — |
| Login | `/auth/login` | `POST`, JSON |
| Registro | `/auth/register` | `POST`, JSON configurado |
| Listado de clientes | `/cliente/listaclientes` | `GET`, JSON |
| Dispositivos del cliente autenticado | Pendiente (`[CLIENT_DEVICES_ENDPOINT]`) | Método pendiente; respuesta JSON `DispositivoDetalleDto[]` |
| Listado de empleados | `/empleado/listarempleados` (configuración inicial) | `GET`, JSON `DetalleEmpleadoDto[]`; confirmar con backend |
| Órdenes de trabajo | Pendiente (`[WORK_ORDERS_ENDPOINT]`) | Método pendiente; respuesta JSON `OrdenTrabajoDto[]` |
| Logout | Pendiente (`[LOGOUT_ENDPOINT]`) | Método pendiente |
| Perfil actual | `/perfil/actual` | `GET`, JSON; identidad resuelta por el token |

La base URL, rutas y métodos deben validarse contra el backend. El endpoint de clientes está configurado inicialmente como `/cliente/listaclientes` (`GET`). Empleados usa inicialmente `/empleado/listarempleados` (`GET`), pendiente de confirmar, y logout no está configurado por defecto. El `DetalleEmpleadoDto` del punto 8 usa `numeroEmpleado`, `email`, `nombre`, `apellidos`, `telefono`, `especialidad`, `departamento`, `roles` y `operacion`; el listado muestra nombre, número de empleado, email y conteo de operaciones, y el detalle incluye el empleado y sus operaciones. `DetalleClienteDto` usa `numeroCliente`, `nombre`, `apellidos`, `fechaNacimiento`, `telefono`, `telefonoEmpresa`, `direccion` y `dispositivos`; la fecha `LocalDate` se recibe como texto ISO (`yyyy-MM-dd`). El DTO descrito en el punto 8 no define email de cliente: la interfaz lo acepta como campo opcional y muestra `—` si el backend no lo envía. El listado de clientes muestra nombre, número de cliente, email y conteo de dispositivos; su detalle presenta los datos personales y cada dispositivo. La página de perfil solicita los datos al abrirse mediante `GetCurrentUserUseCase.execute()`, que llama a `GET /perfil/actual`; el backend debe resolver la identidad desde el token autenticado.

`API_CONFIG` es un token de inyección configurable. Se puede proporcionar una configuración confirmada en `app.config.ts` o en el inyector apropiado. Los mappers de solicitudes también permiten adaptar los DTO de login y registro al contrato real. No se debe asumir que los valores de ejemplo coinciden con el backend.

Las vistas de cliente y empleado permiten abrir el detalle desde el nombre de la fila, en `/clientes/listaclientes/:numeroCliente` y `/empleados/listaempleados/:numeroEmpleado`, respectivamente. Empleados es exclusivo de ADMIN; clientes está habilitado para ADMIN y EMPLOYEE.

La vista de órdenes está disponible para ADMIN y EMPLOYEE en `/ordenes-trabajo`, con detalle en `/ordenes-trabajo/:numeroOrden`. El endpoint debe derivar el alcance del principal autenticado: ADMIN recibe todas las órdenes y EMPLOYEE solo las órdenes en las que está asignado. El frontend aplica guards de navegación, pero no filtra por nombre ni sustituye la autorización de Spring Security. El endpoint permanece sin configurar hasta confirmar la URL y el método.

El dashboard de CLIENT presenta en “Tu espacio de trabajo” únicamente los dispositivos asignados al cliente autenticado. `DispositivosRepository.getAssignedToCurrentClient()` usa el endpoint configurable `clientDevices`, pendiente de confirmar (`[CLIENT_DEVICES_ENDPOINT]`); el backend debe resolver el principal desde el JWT y devolver solo sus dispositivos, sin aceptar un ID de cliente enviado por el navegador. La vista usa los campos de `DispositivoDetalleDto` del punto 8 (`numeroDispositivo`, `tipo`, `marca`, `modelo`, `numSerie`, `descripcion`, `fechaRegistro`, `idCliente` y `nombreCliente`). El contrato de dispositivo no incluye estado, por lo que la interfaz lo deja pendiente y no deriva estados de órdenes de trabajo.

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
      repositories/               Contratos de acceso a datos
    application/use-cases/         Casos de uso de autenticación y perfil
    infrastructure/
      dto/                         Tipos de datos de la API
      http/                        Configuración y repositorio HTTP
      mappers/                     Adaptación DTO ↔ dominio
      repositories/                Adaptadores HTTP de repositorios
    core/auth/                     Sesión, token, servicio, guards e interceptor
    features/
      home/                        Página de inicio
      auth/                        Formularios de login y registro
      admin/                       Panel de administración
      employee/                    Panel de empleado
      client/                      Panel de cliente
    shared/components/
      dashboard/                   Vista compartida de panel
      profile/                     Perfil de usuario
      clientes/                    Listado de clientes
      ordenes-trabajo/             Listado y detalle de órdenes
    features/admin/pages/           Panel y listado/detalle de empleados, solo ADMIN
public/                            Recursos estáticos
```

Las pruebas unitarias están junto a la funcionalidad correspondiente en archivos `*.spec.ts`.

## Arquitectura y flujo

La aplicación separa responsabilidades con una arquitectura ligera inspirada en Clean Architecture:

1. **Features** contienen las páginas standalone y la interfaz.
2. **Application** coordina acciones mediante casos de uso (login, registro, logout y consulta del usuario actual).
3. **Domain** define entidades, modelos de aplicación, enums y contratos de repositorio, sin depender del transporte HTTP.
4. **Infrastructure** define DTOs según los contratos de Spring Boot, valida sus respuestas y las adapta al dominio con mappers.
5. **Core/auth** mantiene el estado de autenticación del cliente y aplica las políticas de navegación relacionadas con la sesión.

Las páginas se cargan de forma diferida con `loadComponent`. Las rutas privadas usan guards de autenticación y rol; los listados y detalles de clientes están habilitados para ADMIN y EMPLOYEE, mientras que empleados solo está disponible para ADMIN. Los paneles tienen páginas de entrada independientes y reutilizan una vista común configurable.

En un login satisfactorio, el token y el rol se guardan en memoria. `RoleNavigationService` dirige a `/admin/dashboard`, `/employee/dashboard` o `/client/dashboard`. El backend puede devolver el rol `CLIENTE`, que se normaliza al rol frontend `CLIENT`; los roles desconocidos se rechazan.

## Buenas prácticas implementadas

- Separación entre dominio, casos de uso, transporte HTTP y presentación para limitar el acoplamiento.
- Componentes standalone y carga diferida de rutas.
- Tipos explícitos para modelos, DTO, configuración de endpoints y respuestas.
- Mappers para validar y normalizar datos recibidos del backend antes de usarlos en la aplicación.
- Formularios reactivos con validaciones, estados de carga y presentación de errores.
- El JWT no se persiste en `localStorage` ni en `sessionStorage`; la sesión se conserva solo en memoria y se pierde al recargar la página.
- El interceptor adjunta el token solo a solicitudes del origen y prefijo de ruta configurados para la API; las respuestas HTTP 401 y 403 activan la navegación correspondiente y los errores siguen propagándose.
- El logout limpia el estado local incluso si falla la operación remota.
- Los guards limitan la navegación de la interfaz, pero no sustituyen la autorización del backend. La autorización efectiva debe aplicarse en Spring Security.
- Las opciones de navegación que aún no tienen funcionalidad se presentan deshabilitadas, sin crear rutas ficticias.

No hay renovación automática del token ni restauración de sesión al recargar. Los despliegues deben usar HTTPS y el backend debe validar los JWT.

## Pruebas

Las pruebas están configuradas mediante el builder unitario de Angular, Vitest y jsdom. Para ejecutarlas:

```bash
pnpm test
```

Para una ejecución puntual que finalice al terminar:

```bash
pnpm test -- --watch=false
```

La suite existente cubre:

- Renderizado básico de la aplicación.
- Validaciones y comportamiento de formularios de login y registro.
- Casos de uso de login, registro y logout.
- Traducción de DTO/perfil y normalización de roles, incluidos valores desconocidos.
- Configuración y validación de endpoints.
- Adaptador HTTP de autenticación.
- Adaptadores HTTP de clientes, empleados y órdenes de trabajo, con validación de contratos JSON.
- Servicio de autenticación y limpieza de sesión.
- Interceptor, guards y navegación por rol.

## Estilos

Los estilos globales y las variables de diseño están en `src/styles.css`; los estilos específicos se mantienen junto a sus componentes. La interfaz incluye reglas responsive. No se requiere configuración ni dependencia de Tailwind.
