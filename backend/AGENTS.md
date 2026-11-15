# Cambios en controllers

- Los controllers delegan la lógica de negocio en los métodos de sus services.
- Se corrigieron las rutas de consulta por ID y de eliminación de dispositivos y operaciones para que coincidan con sus `@PathVariable`.
- `DispositivoController` ahora expone la actualización de dispositivos mediante `DispositivoService.actualizarDispositivo`.
- `UsuarioController` expone la actualización de perfil mediante `UsuarioService.actualizarPerfil`.
- `OperacionController` expone el listado y la consulta individual mediante `OperacionService`.
- La creación y eliminación de operaciones asociadas a una orden siguen delegándose en `OrdenTrabajoService`.
