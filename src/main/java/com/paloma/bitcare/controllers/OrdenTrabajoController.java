package com.paloma.bitcare.controllers;

import com.paloma.bitcare.dto.enums.ActualizarEstadoDto;
import com.paloma.bitcare.dto.operacion.OperacionDto;
import com.paloma.bitcare.dto.ordentrabajo.OrdenTrabajoDto;
import com.paloma.bitcare.service.OrdenTrabajoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/ordenTrabajo")
@RequiredArgsConstructor
public class OrdenTrabajoController {

    private final OrdenTrabajoService ordenTrabajoService;

    @GetMapping("/listarordentrabajo")
    public ResponseEntity <List<OrdenTrabajoDto>> listarOrdenTrabajo(){
        List<OrdenTrabajoDto> ordenTrabajo = ordenTrabajoService.listarOrdenTrabajo();
        return ResponseEntity.ok(ordenTrabajo);
    }

    @GetMapping("/verordentrabajo/{id}")
    public ResponseEntity<OrdenTrabajoDto> verOrdenTrabajo(@PathVariable Long id){
        return ResponseEntity.ok(ordenTrabajoService.verOrdenTrabajoId(id));
    }

    @PostMapping("/crearordentrabajo")
    public ResponseEntity<OrdenTrabajoDto> crearOrdenTrabajo(
            @Valid @RequestBody OrdenTrabajoDto ordenTrabajoDto,
            @RequestParam Long clienteId,
            @RequestParam Long dispositivoId,
            @RequestParam Long empleadoId) {
        OrdenTrabajoDto ordenCreada =
                ordenTrabajoService.crearOrdenTrabajo(
                        ordenTrabajoDto,
                        dispositivoId,
                        clienteId,
                        empleadoId
                );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ordenCreada);
    }
    @PatchMapping("/{id}/estado")
    public ResponseEntity<OrdenTrabajoDto> actualizarEstado(
            @PathVariable Long id,
            @Valid @RequestBody ActualizarEstadoDto estadoDto) {
        OrdenTrabajoDto ordenActualizada =
                ordenTrabajoService.actualizarEstado(
                        id,
                        estadoDto.getEstado()
                );
        return ResponseEntity.ok(ordenActualizada);
    }

    @PostMapping("/registraropertacion/{idOrdenTrabajo}/operacion")
    public ResponseEntity<OperacionDto> registrarOperacion (@PathVariable Long idOrdenTrabajo, @RequestBody OperacionDto dto){
        OperacionDto response = ordenTrabajoService.crearOperacionOrdenTrabajo(idOrdenTrabajo,dto);
        return ResponseEntity.status((HttpStatus.CREATED)).body(response);
    }

    @DeleteMapping("/{idOrdenTrabajo}/operacion/{idOperacion}")
    public ResponseEntity<Void> eliminarOperacionOrdenTrabajo(@PathVariable Long idOrdenTrabajo, @PathVariable Long idOperacion) {
        ordenTrabajoService.eliminarOperacionOrdenTrabajo(idOrdenTrabajo, idOperacion);
        return ResponseEntity.noContent().build();
    }
}
