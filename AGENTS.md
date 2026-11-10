# Registro de decisiones y cambios

Este documento resume las decisiones técnicas y los cambios realizados en Bitcare durante la implementación del frontend y los ajustes posteriores. Es un registro del estado del proyecto, no un archivo de instrucciones operativas para agentes.

## Contexto del proyecto

- Aplicación frontend standalone con Angular 22 y TypeScript 6.
- Gestor de paquetes: pnpm.
- Pruebas existentes: Angular/Vitest.
- El backend es un proyecto externo Spring Boot. Su contrato completo no está disponible en este repositorio.
- No se añadieron dependencias ni se incorporó Tailwind.

## Arquitectura

Se organizó la aplicación por responsabilidades, manteniendo una estructura reducida:

- `src/app/domain/`: roles, perfil, datos de autenticación y contrato `AuthRepository`.
- `src/app/application/use-cases/`: casos de uso de login, registro, logout y consulta del usuario actual.
- `src/app/infrastructure/`: DTO de perfil, mapper de roles y adaptador HTTP.
- `src/app/core/auth/`: token en memoria, sesión, servicio de autenticación, interceptor y guards.
- `src/app/features/`: páginas standalone y paneles por rol.

Las rutas cargan páginas de forma diferida con `loadComponent`. Los paneles tienen entradas independientes para ADMIN, EMPLOYEE y CLIENT, y componen una vista común configurable con su título y menú.

## Experiencia y navegación

- Se reemplazó la pantalla placeholder de Angular por una página de inicio en español, con acceso a login y registro.
- Se añadieron formularios reactivos de login y registro con validación, mensajes de error, carga y confirmación de registro.
- El registro incluye email, contraseña, nombre, apellidos, dirección, fecha de nacimiento, teléfono y teléfono empresarial opcional.
- Se añadieron dashboards diferenciados para administración, empleados y clientes, con navegación futura deshabilitada hasta que sus funcionalidades existan.
- Se aplicaron estilos CSS responsive y variables globales para colores, espacios, radios y sombras.
- Se actualizaron el idioma y título del documento HTML.

## Autenticación y autorización

- `TokenService` mantiene el JWT en memoria; no se persiste en `localStorage` ni `sessionStorage`.
- `SessionService` conserva el perfil solo durante la sesión en memoria. Tras recargar la página se requiere iniciar sesión otra vez; no hay recuperación ni renovación automática.
- `AuthService` obtiene token y rol de `LoginResponseDto` durante el login; guarda JWT y rol en memoria. No requiere el endpoint de perfil para autenticarse ni decidir la vista.
- `LoginPage` usa `RoleNavigationService` para navegar a Admin, Employee o Client según el rol devuelto por el login.
- El interceptor añade el header `Authorization: Bearer …` solo a solicitudes del origen y prefijo de ruta configurados como API. No debe adjuntar el JWT a peticiones de otros orígenes.
- El interceptor gestiona respuestas 401 y 403; los errores continúan propagándose para que la interfaz pueda mostrarlos.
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
- Logout y perfil actual siguen pendientes de configurar.

La base, rutas y métodos de login/registro son valores configurables del frontend y deben confirmarse contra el backend. No se conoce en este repositorio la ruta ni el método del perfil actual o logout. El perfil ya no bloquea autenticación ni la redirección por rol. No se implementó refresh token.

`configuredEndpoint` une rutas relativas al API base y conserva el prefijo de ruta de esa base. Acepta rutas con o sin barra inicial y parámetros query, pero valida esquema HTTP(S), método, marcadores pendientes y evita rutas que escapen del prefijo o URL de endpoint hacia otros orígenes.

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
- Guards de autenticación y rol.
- Rutas de destino por rol.
- Validaciones de formularios.

Se actualizó la prueba de `App` para verificar el `router-outlet` en vez del contenido placeholder original.

## Documentación y dependencias

- Se actualizó `README.md` con estructura, comandos pnpm, seguridad de sesión, configuración pendiente y cómo extender los roles y páginas.
- No se añadieron paquetes. Las dependencias existentes y el lockfile se mantuvieron.
- No se utilizó Tailwind, un proveedor de fuentes externo ni servicios de pago.

## Verificación y límites

- Los diagnósticos del workspace para los archivos revisados indicaron que no había errores en el momento de la comprobación, incluido `tsconfig.spec.json`.
- `pnpm audit` se ejecutó anteriormente y no reportó vulnerabilidades conocidas en el lockfile comprobado.
- No se pudo confirmar una ejecución de build o de la suite de pruebas desde esta sesión; las llamadas para ejecutar comandos fueron denegadas y el ejecutor de pruebas integrado no tenía un controlador registrado.
- La integración completa con Spring Boot depende de confirmar base URL, rutas, métodos HTTP y contratos de perfil, login y registro.
