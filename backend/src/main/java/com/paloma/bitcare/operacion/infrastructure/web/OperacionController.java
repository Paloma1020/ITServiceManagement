package com.paloma.bitcare.operacion.infrastructure.web;

import com.paloma.bitcare.common.enums.ActualizarEstadoDto;
import com.paloma.bitcare.operacion.application.dto.DetalleOperacionDto;
import com.paloma.bitcare.operacion.application.dto.OperacionDto;
import com.paloma.bitcare.operacion.application.OperacionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/operacion")
@RequiredArgsConstructor
public class OperacionController {

    private final OperacionService operacionService;
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    @GetMapping("/listaroperaciones")
    public ResponseEntity<List<OperacionDto>> listarOperaciones() {
        return ResponseEntity.ok(operacionService.listarOperaciones());
    }
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    @GetMapping("/veroperacion/{id}")
    public ResponseEntity<DetalleOperacionDto> verOperacion(@PathVariable Long id) {
        return ResponseEntity.ok(operacionService.verOpertacionById(id));
    }
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    @PutMapping("/actualizaroperacion/{id}")
    public ResponseEntity<OperacionDto> actualizarOperacion(@PathVariable Long id ,@RequestBody OperacionDto operacionDto){
        OperacionDto operacionActualizada = operacionService.actualizarOperacion(id, operacionDto);

        return ResponseEntity.ok(operacionActualizada);
    }
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    @PatchMapping("/{id}/estado")
    public ResponseEntity<OperacionDto> actualizarEstado(@PathVariable Long id, @RequestBody ActualizarEstadoDto estadoDto){
        OperacionDto operacionActualizada = operacionService.actualizarEstado(id, estadoDto.getEstado());
        return ResponseEntity.ok(operacionActualizada);
    }
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    @GetMapping("/mis-operaciones")
    public ResponseEntity<List<OperacionDto>> listarMisOperaciones() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        List<OperacionDto> operaciones =
                operacionService.listarMisOperaciones(email);
        return ResponseEntity.ok(operaciones);
    }



}
