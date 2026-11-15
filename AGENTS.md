# Registro de decisiones y cambios

Este documento resume las decisiones técnicas y los cambios realizados en Bitcare durante la implementación del frontend y los ajustes posteriores. Es un registro del estado del proyecto, no un archivo de instrucciones operativas para agentes.

## Contexto del proyecto

- Aplicación frontend standalone con Angular 22 y TypeScript 6.
- Gestor de paquetes: pnpm.
- Pruebas existentes: Angular/Vitest.
- El backend es un proyecto externo Spring Boot. Su contrato completo no está disponible en este repositorio.
- No se añadieron dependencias ni se incorporó Tailwind.

## Arquitectura

La aplicación es una SPA frontend monolítica con arquitectura hexagonal pragmática: casos de uso independientes de Angular, puertos de aplicación/dominio y adaptadores concretos en infraestructura y presentación.

- `src/app/domain/`: entidades, modelos, enums y puertos de repositorio; no depende de Angular.
- `src/app/application/ports/`: puertos para estado de sesión y acceso al token.
- `src/app/application/use-cases/`: casos de uso puros, agrupados por funcionalidad; no dependen de Angular.
- `src/app/infrastructure/`: DTO, mappers, adaptadores HTTP, interceptor y almacenamiento del token.
- `src/app/core/auth/`: estado de sesión, fachada de autenticación y guards de navegación.
- `src/app/features/`: páginas standalone organizadas por funcionalidad.
- `src/app/app.config.ts`: composición de adaptadores HTTP y puertos, además de proveedores de los casos de uso.

Las rutas cargan páginas de forma diferida con `loadComponent`. Los paneles tienen entradas independientes para ADMIN, EMPLOYEE y CLIENT, y componen una vista común configurable con su título y menú.

## Experiencia y navegación

- Se reemplazó la pantalla placeholder de Angular por una página de inicio en español, con acceso a login y registro.
- Se añadieron formularios reactivos de login y registro con validación, mensajes de error, carga y confirmación de registro.
- El registro incluye email, contraseña, nombre, apellidos, dirección, fecha de nacimiento, teléfono y teléfono empresarial opcional.
- Se añadieron dashboards diferenciados para administración, empleados y clientes. ADMIN y EMPLOYEE conservan tarjetas de navegación; el dashboard de CLIENT presenta directamente los dispositivos que tiene asignados.
- Se aplicaron estilos CSS responsive y variables globales para colores, espacios, radios y sombras.
- Se actualizaron el idioma y título del documento HTML.

## Autenticación y autorización

- `TokenService` mantiene el JWT en memoria; no se persiste en `localStorage` ni `sessionStorage`.
- `AccessTokenPort` y `SessionStatePort` abstraen el acceso al token y la limpieza del estado para que interceptor y fachada no dependan de implementaciones concretas.
- `SessionService` conserva el perfil solo durante la sesión en memoria. Tras recargar la página se requiere iniciar sesión otra vez; no hay recuperación ni renovación automática.
- `AuthService` obtiene token y rol de `LoginResponseDto` durante el login; guarda JWT y rol en memoria. No requiere el endpoint de perfil para autenticarse ni decidir la vista.
- `LoginPage` usa `RoleNavigationService` para navegar a Admin, Employee o Client según el rol devuelto por el login.
- El interceptor añade el header `Authorization: Bearer …` solo a solicitudes del origen y prefijo de ruta configurados como API. No debe adjuntar el JWT a peticiones de otros orígenes.
- El interceptor gestiona respuestas 401 y 403; los errores continúan propagándose para que la interfaz pueda mostrarlos.
- El interceptor único está en `src/app/infrastructure/http/auth.interceptor.ts`; los guards únicos están en `src/app/core/auth/guards/auth.guards.ts`.
- `authGuard` exige token y rol en memoria; `roleGuard` compara el rol de login con el requerido por la ruta, sin depender del perfil.
- La autorización real es responsabilidad de Spring Security. Los guards solo controlan la navegación de la interfaz.
- El backend usa `CLIENTE`; el frontend normaliza ese valor a `UserRole.CLIENT`. Roles no reconocidos generan un error y no habilitan acceso.
- `RoleNavigationService` lleva los roles a `/admin/dashboard`, `/employee/dashboard` y `/client/dashboard`.

## Contrato de login y configuración HTTP

El contrato de respuesta confirmado incluye token y rol:

```java
public record LoginResponseDto(String token, Role role) {}
```

El mapper `LOGIN_RESPONSE_MAPPER` valida ambas propiedades, transforma el rol de backend al `UserRole` frontend y rechaza roles desconocidos. `CLIENTE` y `CLIENT` se normalizan a `UserRole.CLIENT`. El token y rol son suficientes para navegar por rol; los datos personales del usuario siguen requiriendo un endpoint de perfil.

La solicitud de login conserva un mapper inyectable (`LOGIN_REQUEST_MAPPER`). El registro envía los campos indicados en el formulario (`email`, `password`, `nombre`, `apellidos`, `direccion`, `fechaNacimiento`, `telefono` y `telefonoEmpresa`) mediante el mapper predeterminado, que omite el teléfono empresarial vacío y se puede ajustar si cambia el DTO esperado por backend. La respuesta se consume como texto para aceptar respuestas vacías o textuales.

La configuración central está en `src/app/infrastructure/http/api.config.ts`. En el estado actual:

- API base: `http://localhost:8080`.
- Login: `/auth/login`, método POST y respuesta JSON `{ token, role }`.
- Registro: `/auth/register`, método POST.
- Clientes: `/cliente/listaclientes`, método GET; confirmar con backend.
- Dispositivos del cliente actual: `/dispositivo/misdispositivos`, método GET; confirmar con backend.
- Empleados: `/empleado/listarempleados`, método GET; confirmar con backend.
- Órdenes de trabajo: `/ordenTrabajo/listarordentrabajo`, método GET; confirmar con backend.
- Perfil actual: `/perfil/actual`, método GET y respuesta JSON. El backend resuelve la identidad desde el token de la sesión; el frontend no envía un ID.
- Logout sigue pendiente de configurar.

La base URL se obtiene de `src/environments/environment.ts`; el build de producción sustituye el archivo por `environment.production.ts`, que contiene un marcador para el host real. Las rutas y métodos son valores iniciales que deben confirmarse contra el backend. `GetCurrentUserUseCase.execute()` solicita el perfil sin ID; la página compartida de perfil lo invoca al abrirse, mantiene estado de carga y permite reintentar si falla. La petición usa el interceptor de autenticación; Spring Security debe derivar el usuario actual del principal autenticado. El perfil no bloquea autenticación ni la redirección por rol. No se implementó refresh token.

- Debajo de los datos del perfil se muestran los botones “Cambiar contraseña” y “Actualizar datos”. Se dejan deshabilitados y marcados “Disponible próximamente” hasta implementar sus respectivos flujos; no ejecutan acciones.

`endpointUrl` une rutas relativas al API base y conserva su prefijo de ruta. Acepta rutas con o sin barra inicial y parámetros query; valida esquema HTTP(S), método y marcadores pendientes, y rechaza URLs de endpoint absolutas, credenciales en la base y rutas que escapen del prefijo o cambien de origen.

## Listado compartido de clientes

- Se añadió la página standalone `src/app/features/clientes/pages/clientes.page.ts`, accesible en `/clientes/listaclientes` y enlazada desde los paneles de ADMIN y EMPLOYEE.
- El detalle se abre en `/clientes/listaclientes/:numeroCliente`; la ruta exige autenticación y admite únicamente `UserRole.ADMIN` y `UserRole.EMPLOYEE`.
- La tabla tiene las columnas Cliente, Número cliente, Email y Dispositivos. El nombre enlaza con el detalle y la columna Dispositivos muestra solo el número asociado.
- El detalle muestra los datos personales del cliente y todos sus dispositivos, con número, tipo, marca, modelo, número de serie, fecha de registro y descripción.
- La búsqueda local por nombre y apellidos ignora mayúsculas y diacríticos. La tabla y el detalle conservan estados de carga, error/reintento y lista vacía.
- El contrato `DetalleClienteDto` del punto 8 de `PROMPT.md` no define email. El tipo y mapper del frontend aceptan `email` opcional para la columna solicitada; si el backend no lo envía la interfaz muestra `—`. Confirmar el campo con Spring Boot si debe mostrarse un email real.
- `roleGuard` acepta tanto una propiedad singular `role` como una lista `roles`; las comprobaciones del frontend solo controlan navegación y no sustituyen a la autorización del backend.
- Se añadió el contrato de dominio `ClientesRepository` y el adaptador `ClientesHttpRepository`, registrado en `app.config.ts`. El mapper valida la lista y los dispositivos del JSON, conserva las fechas `LocalDate` como texto ISO (`yyyy-MM-dd`) y valida las fechas antes de convertirlas al dominio.
- El DTO de cliente del punto 8 usa `numeroCliente` y los datos personales `nombre`, `apellidos`, `fechaNacimiento`, `telefono`, `telefonoEmpresa`, `direccion` y `dispositivos`. No se espera un `id` numérico ni `usuarioId`.
- Se añadieron pruebas del adaptador HTTP y del permiso multirol; se actualizaron el README y los enlaces de navegación de los paneles. No se añadieron dependencias.
- Las páginas de clientes, empleados, órdenes y dashboard cliente invocan casos de uso de aplicación, no repositorios directamente. Los detalles aún se derivan de las listas porque el contrato backend no confirma endpoints por identificador.
- El DTO puede enviar campos opcionales, como `telefonoEmpresa`, con valor `null`. El adaptador acepta `null` en los datos opcionales de cliente y dispositivo y los omite al mapearlos al modelo frontend; la prueba cubre la respuesta real donde `telefonoEmpresa` es `null`.

## Listado de empleados para administración

- La página standalone está en `src/app/features/admin/pages/empleados.page.ts`. El listado se sirve en `/empleados/listaempleados` y el detalle en `/empleados/listaempleados/:numeroEmpleado`; ambas rutas requieren autenticación y rol `UserRole.ADMIN`.
- La tabla tiene las columnas Empleado, Número empleado, Email y Operaciones. El nombre enlaza al detalle y la última columna muestra solo el conteo de operaciones asignadas.
- El detalle muestra los datos del empleado y cada operación con su número, descripción, estado, empleado y orden de trabajo asociados.
- La búsqueda por nombre y apellidos ignora mayúsculas y diacríticos; los estados de carga, error/reintento y lista vacía se mantienen.
- El dominio usa `Empleado` y `Operacion`; el adaptador valida y mapea los campos `numeroEmpleado`, `roles` y `operacion` del `DetalleEmpleadoDto` del punto 8, incluyendo los valores de estado y las referencias numéricas de operación.
- `ApiConfig` configura inicialmente `employees` como `/empleado/listarempleados` con método `GET`; confirmar URL y método con el backend antes de asumirlos como contrato definitivo. Los guards solo limitan la navegación de la interfaz; Spring Security debe aplicar la autorización efectiva.
- La prueba del adaptador cubre campos nulos, mapeo de operaciones, estados no reconocidos, respuesta no-lista y endpoint pendiente. No se añadieron dependencias.

## Órdenes de trabajo

- `OrdenesTrabajoPage` lista y permite abrir `/ordenes-trabajo/:numeroOrden`; muestra en un mismo bloque la orden, el empleado asignado, el dispositivo y sus operaciones.
- ADMIN y EMPLOYEE pueden acceder a la interfaz. `ApiConfig.workOrders` inicia con `GET /ordenTrabajo/listarordentrabajo`, pendiente de confirmar. El endpoint debe devolver todas las órdenes a ADMIN y solo las asignadas al empleado autenticado a EMPLOYEE, derivando el usuario del JWT en Spring Security. El frontend no filtra por identificadores de perfil ni sustituye la autorización del backend.
- La lista tiene búsqueda local por número y descripción de orden, cliente, empleado, dispositivo y operaciones; ignora mayúsculas y diacríticos.

## Dispositivos del cliente

- `src/app/shared/components/dashboard/dashboard.page.ts` es la carcasa compartida por rol: CLIENT no muestra el encabezado «Tu espacio de trabajo» ni las tarjetas de ADMIN/EMPLOYEE. `src/app/features/client/components/client-devices.component.ts` carga y presenta los dispositivos asignados, con estados de carga, error/reintento y lista vacía.
- Las tarjetas usan los campos de `DispositivoDetalleDto` del punto 8 de `PROMPT.md`: número, tipo, marca, modelo, número de serie, descripción, fecha de registro e información de cliente.
- `DispositivosRepository.getAssignedToCurrentClient()` y `DispositivosHttpRepository` consultan la lista sin recibir un ID de cliente. La autorización del alcance debe identificar al cliente desde el JWT en Spring Security.
- El DTO del punto 8 no incluye estado de dispositivo; no se debe inventar ni derivar ese estado de la orden de trabajo. La interfaz indica que queda pendiente de confirmar con el backend.
- `ApiConfig.clientDevices` inicia con `GET /dispositivo/misdispositivos`, pendiente de confirmar con Spring Boot. La operación no recibe ni envía un ID de cliente; el backend debe resolver al cliente desde el JWT y filtrarf los dispositivos asignados.

## Configuración y validación TypeScript

- La base URL está en `src/environments/environment.ts`; el build de producción reemplaza el archivo por `environment.production.ts`, que exige configurar el host real antes de desplegar.
- `tsconfig.json` habilita `strict` y `strictTemplates`; `pnpm check` ejecuta build y pruebas.

## Ajuste de `tsconfig.spec.json`

TypeScript 6 informó que el directorio común de los tests era `src/app` y requería un `rootDir` explícito. Se fijó:

```json
"rootDir": "./src/app"
```

Esto elimina el diagnóstico de raíz común reportado para el archivo de configuración de pruebas.

## Pruebas añadidas o actualizadas

Se añadieron pruebas para:

- Traducción del perfil y de roles, incluidos roles desconocidos.
- Extracción de token, normalización de rol y validación de `LoginResponseDto`.
- Delegación de login, registro y logout a sus casos de uso.
- Flujo principal de `AuthService`, incluyendo persistencia en memoria del rol recibido con el token y limpieza de sesión previa si falla el login.
- Header del interceptor y respuesta a 401.
- Delegación de los casos de uso de consulta de clientes, empleados, órdenes y dispositivos al puerto correspondiente.
- Estados de carga, error/reintento y lista vacía de los dispositivos del cliente.
- Guards de autenticación y rol.
- Rutas de destino por rol.
- Validaciones de formularios.

Se actualizó la prueba de `App` para verificar el `router-outlet` en vez del contenido placeholder original.

## Documentación y dependencias

- Se actualizaron `README.md` y este registro con la arquitectura hexagonal, los casos de uso por funcionalidad, los puertos, la configuración por entorno y los límites de los contratos pendientes.
- No se añadieron paquetes. Las dependencias existentes y el lockfile se mantuvieron.
- No se utilizó Tailwind, un proveedor de fuentes externo ni servicios de pago.

## Verificación y límites

- Los diagnósticos del workspace para los archivos revisados indicaron que no había errores en el momento de la comprobación, incluido `tsconfig.spec.json`.
- `pnpm audit` se ejecutó anteriormente y no reportó vulnerabilidades conocidas en el lockfile comprobado.
- No se pudo confirmar una ejecución de build o de la suite de pruebas desde esta sesión; las llamadas para ejecutar comandos fueron denegadas y el ejecutor de pruebas integrado no tenía un controlador registrado.
- La integración completa con Spring Boot depende de confirmar base URL, rutas, métodos HTTP y contratos de perfil, login y registro.
