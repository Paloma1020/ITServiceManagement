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

## Última integración realizada

- Se actualizaron los DTO para usar los nombres oficiales `idCliente`, `idEmpleado`, `idDispositivo`, `idOperacion` e `idOrdenTrabajo`.
- Los mappers mantienen compatibilidad temporal con respuestas que aún envíen el campo genérico `id`.
- Se ampliaron los repositorios de autenticación, clientes, empleados, dispositivos, operaciones y órdenes de trabajo.
- Se añadieron casos de uso para todas las operaciones nuevas y se registraron en `app.config.ts`.
- Se configuraron las rutas completas de creación, consulta, actualización y eliminación descritas por el backend.
- Se incorporó el cambio de contraseña y los modelos/DTO `CambiarPassword`.
- Se añadió infraestructura para registrar/eliminar dispositivos de clientes y registrar/eliminar operaciones de órdenes.
- El endpoint de actualización de órdenes quedó alineado con `PUT /ordenTrabajo/actualizarorden/{id}`.

## Experiencia y navegación

- Se reemplazó la pantalla placeholder de Angular por una página de inicio en español, con acceso a login y registro.
- Se añadieron formularios reactivos de login y registro con validación, mensajes de error, carga y confirmación de registro.
- El registro incluye email, contraseña, nombre, apellidos, dirección, fecha de nacimiento, teléfono y teléfono empresarial opcional.
- Se añadieron dashboards diferenciados para administración, empleados y clientes. ADMIN y EMPLOYEE conservan tarjetas de navegación; el dashboard de CLIENT presenta directamente los dispositivos que tiene asignados.
- Se aplicaron estilos CSS responsive y variables globales para colores, espacios, radios y sombras.
- Se actualizaron el idioma y título del documento HTML.

## Autenticación y autorización

- `TokenService` mantiene una copia del JWT en memoria y lo persiste en `sessionStorage` para restaurar la sesión tras una recarga de la página. La sesión se limita a la pestaña y se elimina al cerrar sesión.
- `AccessTokenPort` y `SessionStatePort` abstraen el acceso al token y la limpieza del estado para que interceptor y fachada no dependan de implementaciones concretas.
- `SessionService` conserva el perfil solo durante la sesión en memoria; persiste el rol en `sessionStorage` para que `authGuard` pueda restaurar el acceso después de una recarga. No hay recuperación del perfil ni renovación automática.
- `AuthService` obtiene token y rol de `LoginResponseDto` durante el login; guarda el JWT y el rol en memoria y `sessionStorage`. No requiere el endpoint de perfil para autenticarse ni decidir la vista.
- `LoginPage` usa `RoleNavigationService` para navegar a Admin, Employee o Client según el rol devuelto por el login.
- El interceptor añade el header `Authorization: Bearer …` solo a solicitudes del origen y prefijo de ruta configurados como API. No debe adjuntar el JWT a peticiones de otros orígenes.
- El interceptor gestiona respuestas 401 y 403; los errores continúan propagándose para que la interfaz pueda mostrarlos.
- El interceptor único está en `src/app/infrastructure/http/auth.interceptor.ts`; los guards únicos están en `src/app/core/auth/guards/auth.guards.ts`.
- `authGuard` exige token y rol restaurables desde `sessionStorage`; `roleGuard` compara el rol de login con el requerido por la ruta, sin depender del perfil.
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
- Login: `POST /login`, respuesta JSON `{ token, role }`.
- Registro: `POST /register`, respuesta JSON/texto.
- Cambio de contraseña: `PUT /cambiarpassword/{id}`, petición `CambiarPasswordRequestDto` y respuesta texto.
- Perfil actual: `GET /perfil/actual`, respuesta JSON. El backend resuelve la identidad desde el token de la sesión; el frontend no envía un ID.
- Logout sigue pendiente de configurar.

La base URL se obtiene de `src/environments/environment.ts`; el build de producción sustituye el archivo por `environment.production.ts`, que contiene un marcador para el host real. Las rutas y métodos son valores iniciales que deben confirmarse contra el backend. `GetCurrentUserUseCase.execute()` solicita el perfil sin ID; la página compartida de perfil lo invoca al abrirse, mantiene estado de carga y permite reintentar si falla. La petición usa el interceptor de autenticación; Spring Security debe derivar el usuario actual del principal autenticado. El perfil no bloquea autenticación ni la redirección por rol. No se implementó refresh token.

- Debajo de los datos del perfil se muestran los botones “Cambiar contraseña” y “Actualizar datos”. El repositorio y `ChangePasswordUseCase` ya implementan el cambio de contraseña; el flujo visible de ambos botones continúa deshabilitado hasta integrar formularios y endpoints de actualización de perfil.

`endpointUrl` une rutas relativas al API base y conserva su prefijo de ruta. Acepta rutas con o sin barra inicial y parámetros query; valida esquema HTTP(S), método y marcadores pendientes, y rechaza URLs de endpoint absolutas, credenciales en la base y rutas que escapen del prefijo o cambien de origen.

## Contrato HTTP integrado

Las rutas siguientes están centralizadas en `ApiConfig` y expuestas mediante repositorios HTTP:

### Autenticación

| Operación            | Endpoint                    | Repositorio/caso de uso                                         |
| -------------------- | --------------------------- | --------------------------------------------------------------- |
| Login                | `POST /login`               | `AuthHttpRepository.login()` → `LoginUseCase`                   |
| Registro             | `POST /register`            | `AuthHttpRepository.register()` → `RegisterUseCase`             |
| Cambio de contraseña | `PUT /cambiarpassword/{id}` | `AuthHttpRepository.changePassword()` → `ChangePasswordUseCase` |
| Perfil actual        | `GET /perfil/actual`        | `AuthHttpRepository.getCurrentUser()` → `GetCurrentUserUseCase` |
| Logout               | Configuración pendiente     | `AuthHttpRepository.logout()` → `LogoutUseCase`                 |

`CambiarPasswordRequestDto` se representa con `CambiarPasswordDto` y `CambiarPassword`:

- `currentPassword: string`, mínimo lógico de 6 caracteres.
- `newPassword: string`, mínimo lógico de 6 caracteres.

### Clientes

| Operación             | Endpoint                                                                      | Respuesta |
| --------------------- | ----------------------------------------------------------------------------- | --------- |
| Listar                | `GET /cliente/listaclientes`                                                  | JSON      |
| Consultar             | `GET /cliente/vercliente/{id}`                                                | JSON      |
| Crear                 | `POST /cliente/registrarcliente`                                              | JSON      |
| Actualizar            | `PUT /cliente/actualizarcliente/{id}`                                         | JSON      |
| Eliminar              | `DELETE /cliente/eliminarcliente/{id}`                                        | Texto/204 |
| Registrar dispositivo | `POST /cliente/registrardispositivo/{idCliente}/dispositivo`                  | Texto/201 |
| Eliminar dispositivo  | `DELETE /cliente/eliminardispositivo/{idCliente}/dispositivo/{idDispositivo}` | Texto/204 |

`ClientesRepository` y `ClientesHttpRepository` incluyen todos estos métodos. Los casos de uso disponibles son `ListClientesUseCase`, `GetClienteUseCase`, `CreateClienteUseCase`, `UpdateClienteUseCase`, `DeleteClienteUseCase`, `RegisterClienteDispositivoUseCase` y `DeleteClienteDispositivoUseCase`.

`DetalleClienteDto` usa `idCliente` como ID oficial y conserva `id` como compatibilidad temporal. Incluye `numeroCliente`, `nombre`, `apellidos`, `fechaNacimiento`, campos opcionales `telefono`, `telefonoEmpresa`, `direccion` y `email`, además de `dispositivos`.

`RegistroClienteDto` conserva `numeroCliente`, `nombre`, `apellidos`, `fechaNacimiento`, `telefono`, `telefonoEmpresa`, `direccion`, `email`, `password` y `rol`.

### Empleados

| Operación  | Endpoint                                 | Respuesta |
| ---------- | ---------------------------------------- | --------- |
| Listar     | `GET /empleado/listarempleados`          | JSON      |
| Consultar  | `GET /empleado/verempleado/{id}`         | JSON      |
| Crear      | `POST /empleado/registarempleado`        | JSON      |
| Actualizar | `PUT /empleado/actualizarempleado/{id}`  | JSON      |
| Eliminar   | `DELETE /empleado/eliminarempleado/{id}` | Texto/204 |

`EmpleadosRepository` y `EmpleadosHttpRepository` incluyen estos métodos. Los casos de uso son `ListEmpleadosUseCase`, `GetEmpleadoUseCase`, `CreateEmpleadoUseCase`, `UpdateEmpleadoUseCase` y `DeleteEmpleadoUseCase`.

`DetalleEmpleadoDto` usa `idEmpleado` como ID oficial y conserva `id` como compatibilidad. Incluye `numeroEmpleado`, `email`, `nombre`, `apellidos`, `telefono`, `especialidad`, `departamento`, `roles` y `operacion`.

`RegistroEmpleadoDto` incluye `email`, `password`, `roles`, `numeroEmpleado`, `nombre`, `apellidos`, `telefono`, `especialidad` y `departamento`.

### Dispositivos

| Operación        | Endpoint                                      | Respuesta |
| ---------------- | --------------------------------------------- | --------- |
| Listar todos     | `GET /dispositivo/listardispositivos`         | JSON      |
| Consultar        | `GET /dispositivo/verdispositivo/{id}`        | JSON      |
| Actualizar       | `PUT /dispositivo/actualizardispositivo/{id}` | Texto     |
| Mis dispositivos | `GET /dispositivo/misdispositivos`            | JSON      |

`DispositivosRepository` y `DispositivosHttpRepository` exponen `getAll()`, `getById()`, `getAssignedToCurrentClient()` y `update()`. Los casos de uso son `ListDispositivosUseCase`, `GetDispositivoUseCase`, `ListDispositivosClienteActualUseCase` y `UpdateDispositivoUseCase`.

`DispositivoDetalleDto` y `DispositivoDto` usan `idDispositivo` como ID oficial y conservan `id` como compatibilidad. `DispositivoDetalleDto` incluye además `idCliente` y `nombreCliente`. Ambos DTO mantienen `numeroDispositivo`, `tipo`, `marca`, `modelo`, `numSerie`, `descripcion` y `fechaRegistro`.

### Órdenes de trabajo

| Operación           | Endpoint                                                           | Respuesta |
| ------------------- | ------------------------------------------------------------------ | --------- |
| Listar              | `GET /ordenTrabajo/listarordentrabajo`                             | JSON      |
| Consultar           | `GET /ordenTrabajo/verordentrabajo/{id}`                           | JSON      |
| Crear               | `POST /ordenTrabajo/crearordentrabajo`                             | JSON      |
| Actualizar          | `PUT /ordenTrabajo/actualizarorden/{id}`                           | JSON      |
| Actualizar estado   | `PATCH /ordenTrabajo/{id}/estado`                                  | Texto     |
| Registrar operación | `POST /ordenTrabajo/registraroperacion/{idOrdenTrabajo}/operacion` | Texto/201 |
| Eliminar operación  | `DELETE /ordenTrabajo/{idOrdenTrabajo}/operacion/{idOperacion}`    | Texto/204 |
| Eliminar orden      | `DELETE /ordenTrabajo/eliminarorden/{id}`                          | Texto/204 |

`OrdenesTrabajoRepository` y `OrdenesTrabajoHttpRepository` exponen todos estos métodos. Los casos de uso son `ListOrdenesTrabajoUseCase`, `GetOrdenTrabajoUseCase`, `CreateOrdenTrabajoUseCase`, `UpdateOrdenTrabajoUseCase`, `UpdateEstadoOrdenTrabajoUseCase`, `DeleteOrdenTrabajoUseCase`, `RegisterOperacionUseCase` y `DeleteOperacionUseCase`.

Los DTO integrados son:

- `OrdenTrabajoDto`: `idOrdenTrabajo` oficial con compatibilidad `id`, datos de orden, cliente (`clienteId`, `numeroCliente`, `nombreCliente`), empleado (`empleadoId`, `numeroEmpleado`, `nombreEmpleado`), `dispositivo` y `operaciones`.
- `OrdenTrabajoResponse`: representado actualmente mediante la resolución compatible `idOrdenTrabajo`/`id` en el mapper.
- `OrdenTrabajoUpdateDto`: `descripcion`, `fechaEntrega` e `idEmpleado`.
- `CrearOrdenTrabajo`: `descripcion`, `fechaEntrega`, `estado`, `clienteId`, `dispositivoId` y `empleadoId`.
- `RegistrarOperacionDto/RegistrarOperacion`: `descripcion`, `empleadoId` y `estado`.

La ruta anterior del contexto usa `registraropertacion`; se corrigió ortográficamente a `registraroperacion` en el frontend, porque Spring respondió que no existía el recurso documentado.

### Operaciones

| Operación  | Endpoint                                  | Respuesta |
| ---------- | ----------------------------------------- | --------- |
| Listar     | `GET /operacion/listaroperaciones`        | JSON      |
| Consultar  | `GET /operacion/veroperacion/{id}`        | JSON      |
| Actualizar | `PUT /operacion/actualizaroperacion/{id}` | Texto     |

`OperacionesRepository` y `OperacionesHttpRepository` exponen `getAll()`, `getById()` y `update()`. Los casos de uso son `ListOperacionesUseCase`, `GetOperacionUseCase` y `UpdateOperacionUseCase`. La actualización envía `descripcion`, `empleadoId` y `estado`. En `DetalleOrdenPage`, el formulario permite editar esos campos y guarda por ID numérico de operación.

`OperacionDto` usa `idOperacion` como ID oficial y conserva `id` como compatibilidad. Incluye `numeroOperacion`, `descripcion`, `empleadoId`, `numeroEmpleado`, `nombreEmpleado`, `estado`, `ordenTrabajoId` y `numeroOrden`.

## Listado compartido de clientes

- Se añadió la página standalone `src/app/features/clientes/pages/clientes.page.ts`, accesible en `/clientes/listaclientes` y enlazada desde los paneles de ADMIN y EMPLOYEE.
- El detalle se abre en `/clientes/listaclientes/:numeroCliente`; la ruta exige autenticación y admite únicamente `UserRole.ADMIN` y `UserRole.EMPLOYEE`.
- La tabla tiene las columnas Cliente, Número cliente, Email y Dispositivos. El nombre enlaza con el detalle y la columna Dispositivos muestra solo el número asociado.
- El detalle muestra los datos personales del cliente y todos sus dispositivos, con número, tipo, marca, modelo, número de serie, fecha de registro y descripción.
- La búsqueda local por nombre y apellidos ignora mayúsculas y diacríticos. La tabla y el detalle conservan estados de carga, error/reintento y lista vacía.
- El tipo y mapper del frontend aceptan `email` opcional para mostrar una columna solicitada; si el backend no lo envía la interfaz muestra `—`.
- `roleGuard` acepta tanto una propiedad singular `role` como una lista `roles`; las comprobaciones del frontend solo controlan navegación y no sustituyen a la autorización del backend.
- Se añadió el contrato de dominio `ClientesRepository` y el adaptador `ClientesHttpRepository`, registrado en `app.config.ts`. El mapper valida la lista y los dispositivos del JSON, conserva las fechas `LocalDate` como texto ISO (`yyyy-MM-dd`) y valida las fechas antes de convertirlas al dominio.
- El DTO de cliente usa `idCliente`, `numeroCliente` y los datos personales `nombre`, `apellidos`, `fechaNacimiento`, `telefono`, `telefonoEmpresa`, `direccion` y `dispositivos`. Los mappers conservan `id` como compatibilidad temporal con respuestas antiguas o parciales, pero no generan ni esperan `usuarioId`.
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

- `OrdenesTrabajoPage` lista y permite abrir `/ordenes-trabajo/:id`; muestra en un mismo bloque la orden, el empleado asignado, el dispositivo y sus operaciones.
- ADMIN y EMPLOYEE pueden acceder a la interfaz. `ApiConfig.workOrders` inicia con `GET /ordenTrabajo/listarordentrabajo`, pendiente de confirmar. El endpoint debe devolver todas las órdenes a ADMIN y solo las asignadas al empleado autenticado a EMPLOYEE, derivando el usuario del JWT en Spring Security. El frontend no filtra por identificadores de perfil ni sustituye la autorización del backend.
- El listado permite seleccionar órdenes y eliminarlas mediante `DeleteOrdenTrabajoUseCase` → `DELETE /ordenTrabajo/eliminarorden/{id}`. Antes de borrar solicita confirmación, comprueba los IDs y mantiene las órdenes que fallen para permitir reintentar; si un lote tiene resultados parciales muestra el número de éxitos y el error.
- La lista tiene búsqueda local por número y descripción de orden, cliente, empleado, dispositivo y operaciones; ignora mayúsculas y diacríticos.
- Se añadió `CrearOrdenTrabajoPage` en `/ordenes-trabajo/crear` para ADMIN y EMPLOYEE. Carga clientes y empleados con casos de uso, permite buscar y seleccionar uno de los dispositivos asociados al cliente y crea una orden con estado inicial `PENDIENTE`, sin enviar operaciones.
- La creación usa `CreateOrdenTrabajoUseCase` → `OrdenesTrabajoRepository.create()` → `POST /ordenTrabajo/crearordentrabajo`. El formulario conserva estados de carga y error y muestra confirmación con el número creado.
- Los controles “Crear cliente” y “Añadir dispositivo” permanecen deshabilitados o pendientes hasta disponer de endpoints confirmados.
- `DetalleOrdenPage` carga `GET /ordenTrabajo/verordentrabajo/{id}` y permite:
  - editar descripción, fecha de entrega y empleado asignado con `PUT /ordenTrabajo/actualizarorden/{id}`;
  - actualizar el estado con `PATCH /ordenTrabajo/{id}/estado`;
  - editar tipo, marca, modelo, número de serie y descripción del dispositivo con `PUT /dispositivo/actualizardispositivo/{id}`.
- Los repositorios y casos de uso integran el registro y la eliminación de operaciones. `DetalleOrdenPage` incluye el botón «Añadir operación» y muestra un formulario con descripción, estado y empleado; al guardar usa `RegisterOperacionUseCase` y recarga la orden para mostrar el nuevo registro.
- Los detalles mantienen estados de carga, validación, guardado, éxito y error. Los botones de edición se habilitan solo cuando existe el ID numérico requerido.
- `ActualizarOrdenTrabajo` contiene `descripcion`, `fechaEntrega` e `idEmpleado`; no incluye el número de orden ni el identificador del cliente. `ActualizarEstado` acepta solo `PENDIENTE`, `EN_PROCESO`, `FINALIZADA` o `CANCELADA`.
- `Dispositivo` admite `id`, `numeroDispositivo`, `tipo`, `fechaRegistro` y campos opcionales `marca`, `modelo`, `numSerie` y `descripcion`. `Operacion` conserva número, descripción, empleado, estado y referencias a la orden.
- Los casos de uso `CreateOrdenTrabajoUseCase`, `GetOrdenTrabajoUseCase`, `UpdateOrdenTrabajoUseCase`, `UpdateEstadoOrdenTrabajoUseCase` y `UpdateDispositivoUseCase` delegan en sus puertos de repositorio y están registrados en `app.config.ts`.
- El adaptador HTTP valida IDs positivos, estados conocidos, fechas ISO `yyyy-MM-dd`, rutas con `{id}` y formatos JSON/texto según el endpoint. La respuesta del listado y detalle exige listas/objetos válidos y convierte errores de contrato en mensajes explícitos.
- La configuración actual incluye `updateDevice`, `workOrderById`, `createWorkOrder`, `updateWorkOrder`, `updateWorkOrderState`, `deleteWorkOrder`, `registerOperation` y `deleteOperation`.

### Contrato pendiente de reconciliar

- `OrdenTrabajoResponse` usa oficialmente `idOrdenTrabajo`. El mapper acepta además `id` como compatibilidad y, si el detalle no devuelve ningún ID, reutiliza el ID recibido en la ruta.
- `ApiConfig.updateWorkOrder` quedó alineado con `PUT /ordenTrabajo/actualizarorden/{id}`. Debe verificarse contra el controlador Spring Boot antes de producción.
- El mapeo conserva compatibilidad con los nombres antiguos de IDs (`id`, `idCliente`, `idEmpleado`, `idDispositivo` e `idOperacion`).
- `registraroperacion` es la ruta utilizada por el frontend tras corregir la diferencia ortográfica detectada en el recurso devuelto por Spring.
- Quedan pendientes confirmar en integración real las respuestas JSON/texto de cada operación DELETE/POST y la autorización efectiva de Spring Security.

## Dispositivos del cliente

- `src/app/shared/components/dashboard/dashboard.page.ts` es la carcasa compartida por rol: CLIENT no muestra el encabezado «Tu espacio de trabajo» ni las tarjetas de ADMIN/EMPLOYEE. `src/app/features/client/components/client-devices.component.ts` carga y presenta los dispositivos asignados, con estados de carga, error/reintento y lista vacía.
- Las tarjetas usan los campos de `DispositivoDetalleDto` del punto 8 de `PROMPT.md`: número, tipo, marca, modelo, número de serie, descripción, fecha de registro e información de cliente.
- `DispositivosRepository.getAssignedToCurrentClient()` y `DispositivosHttpRepository` consultan la lista sin recibir un ID de cliente. La autorización del alcance debe identificar al cliente desde el JWT en Spring Security.
- El DTO del punto 8 no incluye estado de dispositivo; no se debe inventar ni derivar ese estado de la orden de trabajo. La interfaz indica que queda pendiente de confirmar con el backend.
- `ApiConfig.clientDevices` inicia con `GET /dispositivo/misdispositivos`, pendiente de confirmar con Spring Boot. La operación no recibe ni envía un ID de cliente; el backend debe resolver al cliente desde el JWT y filtrar los dispositivos asignados.
- `ApiConfig.updateDevice` configura inicialmente `PUT /dispositivo/actualizardispositivo/{id}` y responde como texto. El frontend envía `tipo`, `marca`, `modelo`, `numSerie` y `descripcion`, valida que el ID sea entero positivo y actualiza la copia local solo si el backend confirma la operación.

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
- Flujo principal de `AuthService`, incluyendo persistencia del token y rol en `sessionStorage`, restauración tras recrear los servicios y limpieza de sesión previa si falla el login.
- Header del interceptor y respuesta a 401.
- Delegación de los casos de uso de consulta de clientes, empleados, órdenes y dispositivos al puerto correspondiente.
- Estados de carga, error/reintento y lista vacía de los dispositivos del cliente.
- Guards de autenticación y rol.
- Rutas de destino por rol.
- Validaciones de formularios.
- Creación, consulta, actualización y cambio de estado de órdenes de trabajo.
- Mapeo y validación de IDs numéricos, estados, fechas y respuestas JSON/texto de órdenes y dispositivos.
- Selección de cliente, empleado y dispositivo en el formulario de creación.
- Actualización de dispositivo y preservación de los campos locales tras una respuesta vacía/textual.
- Contratos HTTP ampliados para las rutas de clientes, empleados, dispositivos, operaciones y órdenes.
- Compatibilidad de IDs oficiales y antiguos en DTO y mappers.
- Nuevas delegaciones de casos de uso en repositorios.

Se actualizó la prueba de `App` para verificar el `router-outlet` en vez del contenido placeholder original.

## Documentación y dependencias

- Se actualizaron `README.md` y este registro con la arquitectura hexagonal, los casos de uso por funcionalidad, los puertos, la configuración por entorno y los límites de los contratos pendientes.
- No se añadieron paquetes. Las dependencias existentes y el lockfile se mantuvieron.
- No se utilizó Tailwind, un proveedor de fuentes externo ni servicios de pago.

## Verificación y límites

- Los diagnósticos del workspace para los archivos revisados indicaron que no había errores en el momento de la comprobación, incluido `tsconfig.spec.json`.
- `pnpm audit` se ejecutó anteriormente y no reportó vulnerabilidades conocidas en el lockfile comprobado.
- La ejecución final de `pnpm build` y `pnpm check` no pudo confirmarse desde esta sesión porque se denegaron los permisos para lanzar los comandos.
- La integración completa con Spring Boot depende de confirmar base URL, respuestas reales, rutas ortográficas o pendientes y autorización efectiva.
