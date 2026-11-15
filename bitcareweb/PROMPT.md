# Normas: Desarrollo de frontend Angular con Clean Architecture, JWT y dependencias gratuitas y seguras

Actúa como un desarrollador senior especializado en Angular, TypeScript, Clean Architecture, diseño de aplicaciones empresariales, seguridad y autenticación JWT.

Quiero que desarrolles el frontend completo de una aplicación empresarial en Angular, integrándolo con un backend existente desarrollado en Spring Boot y protegido mediante Spring Security y JWT.

**IMPORTANTE: Todo lo que utilices, instales o incorpores al proyecto debe ser gratuito, seguro y apto para uso profesional. El gestor de paquetes del proyecto es pnpm.**

## 1. Reglas obligatorias sobre dependencias, herramientas y seguridad

Antes de instalar o modificar cualquier dependencia:

- Utiliza exclusivamente librerías, herramientas y paquetes gratuitos, sin licencias de pago ni suscripciones obligatorias.
- Prioriza paquetes de código abierto con licencias permisivas y compatibles con uso profesional y comercial.
- No instales paquetes de pago, versiones de prueba, dependencias premium ni servicios que requieran una suscripción.
- Comprueba que las dependencias sean compatibles con la versión de Angular y TypeScript del proyecto.
- Prioriza paquetes oficiales, mantenidos, conocidos y procedentes de fuentes confiables.
- Evita paquetes abandonados, sospechosos, duplicados o con vulnerabilidades conocidas.
- Comprueba las licencias y revisa las vulnerabilidades de seguridad antes de incorporar dependencias.
- Instala únicamente lo estrictamente necesario.
- No sustituyas dependencias existentes si no hay una razón técnica justificada.
- No instales Tailwind CSS en esta fase.
- No utilices herramientas externas de pago para implementar funcionalidades que puedan resolverse gratuitamente dentro del proyecto.

**Gestión de paquetes:**

- Utiliza exclusivamente `pnpm` como gestor de paquetes.
- Para instalar las dependencias existentes, utiliza `pnpm install`.
- Para añadir una dependencia, utiliza `pnpm add nombre-paquete`.
- Para añadir dependencias de desarrollo, utiliza `pnpm add -D nombre-paquete`.
- No utilices npm ni yarn.
- No generes ni mezcles archivos `package-lock.json` o `yarn.lock`.
- Respeta el archivo `pnpm-lock.yaml` existente.
- No actualices masivamente las dependencias ni cambies versiones sin necesidad.
- No utilices `--force` ni `--legacy-peer-deps` para ocultar conflictos.
- Si una dependencia presenta vulnerabilidades importantes, incompatibilidades o dudas sobre su seguridad, busca una alternativa gratuita y segura o explica el problema antes de instalarla.

Al finalizar, ejecuta las comprobaciones de seguridad disponibles, como `pnpm audit`, revisa las dependencias añadidas y documenta cualquier vulnerabilidad que no pueda resolverse sin comprometer la compatibilidad.

## 2. Análisis inicial del proyecto

Antes de empezar a programar:

1. Inspecciona la estructura actual.
2. Comprueba la versión de Angular y TypeScript.
3. Revisa `package.json` y `pnpm-lock.yaml`.
4. Comprueba las dependencias instaladas.
5. Analiza la configuración de Angular, rutas, estilos y pruebas.
6. Identifica qué código y componentes pueden reutilizarse.

Adapta toda la implementación al proyecto existente. No sobrescribas configuraciones ni elimines código funcional innecesariamente.

## 3. Arquitectura

Aplica Clean Architecture adaptada a Angular, separando responsabilidades en:

- **Domain:** entidades, modelos, enums, contratos e interfaces de repositorios.
- **Application:** casos de uso y servicios de aplicación.
- **Infrastructure:** comunicación HTTP, DTOs, repositorios, adaptadores y mappers.
- **Presentation:** páginas, componentes, layouts, formularios, rutas y guards.

Utiliza:

- Angular standalone components, si la versión lo permite.
- Angular Router.
- Reactive Forms.
- HttpClient.
- RxJS.
- Angular Signals cuando aporten valor.
- TypeScript strict.
- CSS tradicional.

Mantén el código modular, reutilizable, escalable y siguiendo SOLID y DRY. Evita `any` y las dependencias innecesarias entre capas.

## 4. Páginas principales

Desarrolla estas seis páginas:

1. **Home:** cabecera con botones Login y Register y zona central preparada para contenido futuro.
2. **Login:** formulario con email y password.
3. **Register:** formulario con:
   - email
   - password
   - nombre
   - apellidos
   - direccion
   - fechaNacimiento
   - telefono
   - telefonoEmpresa (opcional)
4. **Admin:** panel de administración.
5. **Employee:** panel de empleado.
6. **Cliente:** panel de cliente.

Los formularios deben incorporar validaciones, mensajes de error, estados de carga y confirmaciones cuando corresponda.

## 5. Paneles y navegación por roles

Después del login, redirige al usuario según su rol:

- ADMIN → `/admin/dashboard`
- EMPLOYEE → `/employee/dashboard`
- CLIENT → `/client/dashboard`

Cada panel debe disponer de:

- Layout independiente.
- Cabecera superior preparada para una barra de búsqueda.
- Menú de navegación escalable.
- Información del usuario autenticado.
- Opción de cerrar sesión.
- Título principal: «Panel de Administración», «Panel de Empleado» o «Panel de Cliente».
- Zona de contenido preparada para futuras funcionalidades.
- Diseño responsive.

Prepara la estructura para incorporar posteriormente estas páginas, sin implementarlas todavía:

- Admin: Dashboard, Users, Settings, Reports.
- Employee: Dashboard, Tasks, Profile.
- Client: Dashboard, Profile, Orders.

Utiliza lazy loading cuando sea posible.

## 6. Integración con Spring Boot y JWT

El backend ya existe. **No desarrolles ni modifiques el backend.**

La autenticación funciona mediante JWT y el endpoint de Login devuelve un token.

Implementa este flujo:

1. Angular envía email y password al endpoint de Login.
2. Spring Boot valida las credenciales y devuelve el JWT.
3. Angular gestiona el token mediante un servicio centralizado.
4. El interceptor HTTP añade `Authorization: Bearer <token>` a las peticiones protegidas.
5. Angular consulta el perfil del usuario mediante el endpoint correspondiente.
6. Se transforma la respuesta al modelo de dominio.
7. Se identifica el rol y se redirige al panel correspondiente.

Implementa:

- AuthService.
- TokenService.
- SessionService.
- AuthInterceptor.
- AuthGuard.
- RoleGuard.
- RoleNavigationService.

Gestiona errores 401 y 403, expiración de sesión y logout.

No implementes renovación automática del token si el backend no dispone de un endpoint de refresh confirmado.

Evita almacenar contraseñas o registrar tokens en logs. Evalúa una estrategia de almacenamiento segura y no utilices localStorage por defecto sin justificar sus riesgos. Si utilizas almacenamiento en memoria, documenta cómo se recupera la sesión tras recargar la aplicación.

Los guards controlan la navegación del frontend, pero la autorización real debe seguir siendo responsabilidad de Spring Security.

## 7. Contrato real del perfil y roles

El backend proporciona un perfil con estos campos:

```typescript
export interface PerfilDto {
  email: string;
  role: 'CLIENTE' | 'EMPLOYEE' | 'ADMIN';
  nombre: string;
  apellidos: string;
  telefono: string;
  departamento?: string;
  especialidad?: string;
}
```

El campo `departamento` y `especialidad` pueden estar presentes para ADMIN y EMPLOYEE.

Los roles internos del frontend serán:

```typescript
export enum UserRole {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE',
  CLIENT = 'CLIENT',
}
```

**Importante:** el backend utiliza `CLIENTE`, mientras que el frontend utilizará `CLIENT`.

Implementa este mapper:

```typescript
export function mapRole(role: string): UserRole {
  switch (role) {
    case 'ADMIN':
      return UserRole.ADMIN;
    case 'EMPLOYEE':
      return UserRole.EMPLOYEE;
    case 'CLIENTE':
      return UserRole.CLIENT;
    default:
      throw new Error(`Rol no reconocido: ${role}`);
  }
}
```

Crea también el mapper correspondiente de `PerfilDto` al modelo de dominio `UserProfile`.

Implementa `GetCurrentUserUseCase` para consultar el perfil utilizando el JWT y actualizar la sesión. Debe ejecutarse después del login y cuando sea necesario restaurar una sesión existente.

No confíes en un perfil almacenado en el navegador como prueba de autenticación. Si el rol no es reconocido, deniega el acceso a los paneles protegidos.

## 8. Models

DetalleClienteDto

```java
public class DetalleClienteDto {
    private String numeroCliente;
    private String nombre;
    private String apellidos;
    private LocalDate fechaNacimiento;
    private String telefono;
    private String telefonoEmpresa;
    private String direccion;
    private List<DispositivoDto> dispositivos;
}
```

RegistroClienteDto

```java
public class RegistroClienteDto {
    private String numeroCliente;
    private String nombre;
    private String apellidos;
    private String fechaNacimiento;
    private String telefono;
    private String telefonoEmpresa;
    private String direccion;

    private String email;
    private String password;
    private String rol;
}
```

DispositivoDetalleDto

```java
 public class DispositivoDetalleDto {
    private String numeroDispositivo;
    private String tipo;
    private String marca;
    private String modelo;
    private String numSerie;
    private String descripcion;
    private LocalDate fechaRegistro;

    private Long idCliente;
    private String nombreCliente;
}
```

DispositivoDto

```java
public class DispositivoDto {
    private String numeroDispositivo;
    private String tipo;
    private String marca;
    private String modelo;
    private String numSerie;
    private String descripcion;
    private LocalDate fechaRegistro;
}
```

DetalleEmpleadoDto

```java
public class DetalleEmpleadoDto {
    private String numeroEmpleado;
    private String email;
    private String nombre;
    private String apellidos;
    private String telefono;
    private String especialidad;
    private String departamento;
    private Role roles;
    private List<OperacionDto> operacion;
}
```

RegistroEmpleadoDto

```java
public class RegistroEmpleadoDto {
    private String email;
    private String password;
    private Role roles;
    private String numeroEmpleado;
    private String nombre;
    private String apellidos;
    private String telefono;
    private String especialidad;
    private String departamento;
}
```

OperacionDto

```java
public class OperacionDto {
    private String numeroOperacion;
    private String descripcion;
    private Long empleadoId;
    private String numeroEmpleado;
    private String nombreEmpleado;
    private Estado estado;
    private Long ordenTrabajoId;
    private String numeroOrden;
}
```

OrdenTrabajoDto

```java
public class OrdenTrabajoDto {
    private String numeroOrden;
    private String descripcion;
    private LocalDate fechaEntrega;
    private Estado estado;
    // Cliente
    private String numeroCliente;
    private String nombreCliente;

    // Empleado
    private String numeroEmpleado;
    private String nombreEmpleado;

    private DispositivoDto dispositivo;
    private List<OperacionDto> operaciones;
}
```

ActualizarEstadoDto

```java
public class ActualizarEstadoDto {
    private Estado estado;
}
```

## 9. Endpoints

Centraliza todas las URLs y configuraciones HTTP.

Utiliza estos marcadores hasta disponer de las rutas reales:

- `[API_BASE_URL]`
- `[LOGIN_ENDPOINT]`
- `[REGISTER_ENDPOINT]`
- `[LOGOUT_ENDPOINT]`
- `[CURRENT_USER_ENDPOINT]`

No inventes endpoints, métodos HTTP, estructuras JSON ni formatos de respuesta.

El backend devuelve un JWT, pero debes dejar adaptable el mapper de Login a su formato real, sin asumir si el token llega como texto o dentro de un objeto.

El endpoint de perfil debe devolver el contrato `PerfilDto` descrito anteriormente. Comprueba la ruta y el método reales antes de completar la integración.

Es recomendable que el backend identifique al usuario mediante el principal autenticado de Spring Security y no confiando en un email enviado por el navegador.

## 10. Diseño visual

Desarrolla una interfaz moderna, profesional y minimalista, con apariencia de aplicación SaaS empresarial.

Utiliza:

- Fondos claros y colores equilibrados.
- Tipografía legible.
- Formularios limpios y accesibles.
- Bordes suaves y sombras discretas.
- Botones con estados hover y focus.
- Diseño responsive para móvil, tablet y escritorio.
- Componentes reutilizables.

Utiliza CSS tradicional. **No instales ni implementes Tailwind CSS en esta fase.**

Organiza los estilos mediante variables CSS globales para colores, tipografía, espaciados, bordes y sombras. Deja una estructura que facilite migrar a Tailwind en el futuro.

## 11. Estructura del proyecto

Propón una estructura escalable similar a esta, adaptándola a las convenciones de la versión de Angular instalada:

```text
src/app/
  core/
    auth/
      guards/
      interceptors/
      services/
      models/
    config/
    error-handling/
  shared/
    components/
    directives/
    pipes/
    styles/
  domain/
    entities/
    enums/
    repositories/
    models/
  application/
    use-cases/
    services/
  infrastructure/
    http/
    repositories/
    dto/
    mappers/
  features/
    home/
    auth/
      login/
      register/
    admin/
      pages/
      components/
      layouts/
    employee/
      pages/
      components/
      layouts/
    client/
      pages/
      components/
      layouts/
```

Evita crear carpetas o abstracciones innecesarias.

## 12. Calidad y pruebas

Implementa manejo centralizado de errores y estados de carga.

Añade pruebas utilizando el framework que ya tenga configurado el proyecto para:

- LoginUseCase.
- RegisterUseCase.
- LogoutUseCase.
- AuthService.
- AuthInterceptor.
- AuthGuard.
- RoleGuard.
- RoleNavigationService.
- Validaciones de formularios.

Comprueba especialmente la autenticación, el mapeo de roles y la protección de rutas.

No instales frameworks de pruebas de pago ni sustituyas el sistema actual sin una justificación técnica.

## 13. Documentación

Crea o actualiza el README explicando:

- Arquitectura y estructura de carpetas.
- Cómo instalar dependencias mediante `pnpm install`.
- Cómo ejecutar el proyecto.
- Configuración de endpoints.
- Flujo de autenticación JWT.
- Funcionamiento de guards y roles.
- Cómo añadir nuevas páginas a cada panel.
- Cómo añadir nuevos roles.
- Cómo preparar una futura migración a Tailwind CSS.
- Dependencias incorporadas y sus licencias.
- Comprobaciones de seguridad realizadas.

## 14. Forma de trabajo

Trabaja por fases:

1. Analizar el proyecto existente.
2. Revisar dependencias, licencias y seguridad.
3. Proponer y preparar la estructura de arquitectura.
4. Crear modelos, interfaces, DTOs y mappers.
5. Implementar servicios y casos de uso.
6. Integrar JWT, interceptor, guards y sesiones.
7. Desarrollar las seis páginas y los tres layouts.
8. Implementar estilos responsive.
9. Añadir pruebas y documentación.
10. Ejecutar build, pruebas y auditoría de dependencias.
11. Corregir los errores encontrados.

**No te limites a mostrar ejemplos de código: implementa los archivos reales del proyecto.**

Antes de dar el trabajo por terminado, comprueba que compila, que las rutas funcionan y que el flujo de autenticación y redirección por roles está correctamente preparado.

Si falta información del backend, deja la integración claramente configurable y documenta qué dato concreto falta. No inventes contratos para completar artificialmente la implementación.

## 15. Condición final obligatoria

El resultado debe ser un frontend Angular profesional, escalable, mantenible y seguro, con Clean Architecture, autenticación JWT integrada con Spring Boot y tres áreas independientes según el rol del usuario.

**No se debe incorporar ningún paquete, servicio, herramienta o recurso de pago. Todo debe ser gratuito, con licencias compatibles con uso profesional, procedencia confiable y sin vulnerabilidades conocidas relevantes.**

Utiliza exclusivamente pnpm para gestionar dependencias y conserva la coherencia del proyecto existente.
