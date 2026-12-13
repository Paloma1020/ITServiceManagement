package com.paloma.bitcare.ordentrabajo.infrastructure.web;

import com.paloma.bitcare.common.enums.ActualizarEstadoDto;
import com.paloma.bitcare.operacion.application.dto.OperacionDto;
import com.paloma.bitcare.ordentrabajo.application.dto.OrdenTrabajoDto;
import com.paloma.bitcare.ordentrabajo.application.OrdenTrabajoService;
import com.paloma.bitcare.ordentrabajo.application.dto.OrdenTrabajoResponse;
import com.paloma.bitcare.ordentrabajo.application.dto.OrdenTrabajoUpdateDto;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/ordenTrabajo")
@RequiredArgsConstructor
public class OrdenTrabajoController {

    private final OrdenTrabajoService ordenTrabajoService;
    // Listar Orden de trabajo
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    @GetMapping("/listarordentrabajo")
    public ResponseEntity <List<OrdenTrabajoResponse>> listarOrdenTrabajo(){
        List<OrdenTrabajoResponse> ordenTrabajo = ordenTrabajoService.listarOrdenTrabajo();
        return ResponseEntity.ok(ordenTrabajo);
    }
    // Ver orden de trabajo por Id
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    @GetMapping("/verordentrabajo/{id}")
    public ResponseEntity<OrdenTrabajoResponse> verOrdenTrabajo(@PathVariable Long id){
        return ResponseEntity.ok(ordenTrabajoService.verOrdenTrabajoId(id));
    }
    // Crear Orden de trabajo
    @PreAuthorize("hasAuthority('ADMIN')")
    @PostMapping("/crearordentrabajo")
    public ResponseEntity<OrdenTrabajoResponse> crearOrdenTrabajo(
            @Valid @RequestBody OrdenTrabajoDto ordenTrabajoDto) {

        OrdenTrabajoResponse ordenCreada =
                ordenTrabajoService.crearOrdenTrabajo(ordenTrabajoDto);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ordenCreada);
    }

    // Actualizar Estado
    @PatchMapping("/{id}/estado")
    public ResponseEntity<OrdenTrabajoResponse> actualizarEstado(
            @PathVariable Long id,
            @Valid @RequestBody ActualizarEstadoDto estadoDto) {
        OrdenTrabajoResponse ordenActualizada =
                ordenTrabajoService.actualizarEstado(
                        id,
                        estadoDto.getEstado()
                );
        return ResponseEntity.ok(ordenActualizada);
    }
    // Registrar Operación en Orden de trabajo
    @PreAuthorize("hasAuthority('ADMIN')")
    @PostMapping("/registraroperacion/{idOrdenTrabajo}/operacion")
    public ResponseEntity<OperacionDto> registrarOperacion (@PathVariable Long idOrdenTrabajo, @RequestBody OperacionDto dto){
        OperacionDto response = ordenTrabajoService.crearOperacionOrdenTrabajo(idOrdenTrabajo,dto);
        return ResponseEntity.status((HttpStatus.CREATED)).body(response);
    }
    // Eliminar Operación de Orden de Trabajo
    @PreAuthorize("hasAuthority('ADMIN')")
    @DeleteMapping("/{idOrdenTrabajo}/operacion/{idOperacion}")
    public ResponseEntity<Void> eliminarOperacionOrdenTrabajo(@PathVariable Long idOrdenTrabajo, @PathVariable Long idOperacion) {
        ordenTrabajoService.eliminarOperacionOrdenTrabajo(idOrdenTrabajo, idOperacion);
        return ResponseEntity.noContent().build();
    }
    // Eliminar Orden de trabajo
    @PreAuthorize("hasAuthority('ADMIN')")
    @DeleteMapping("/eliminarorden/{id}")
    public ResponseEntity<Void> eliminarOrdenTrabajo(@PathVariable Long id) {
        ordenTrabajoService.eliminarOrdenTrabajo(id);
        return ResponseEntity.noContent().build();
    }
    // Actualizar Orden de trabajo
    @PreAuthorize("hasAuthority('ADMIN')")
    @PutMapping("actualizarorden/{id}")
    public ResponseEntity<OrdenTrabajoResponse> actualizarOrdenTrabajo(
            @PathVariable Long id,
            @Valid @RequestBody OrdenTrabajoUpdateDto ordenTrabajoDto) {

        OrdenTrabajoResponse ordenActualizada = ordenTrabajoService.actualizarOrdenTrabajo(id, ordenTrabajoDto);
        return ResponseEntity.ok(ordenActualizada);
    }

    @GetMapping("/mis-ordenestrabajo")
    public ResponseEntity<List<OrdenTrabajoResponse>> listarMisOperaciones() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        List<OrdenTrabajoResponse> operaciones =
                ordenTrabajoService.listarMisOrdenTrabajo(email);

        return ResponseEntity.ok(operaciones);
    }
}
