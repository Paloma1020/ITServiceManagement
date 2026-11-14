package com.paloma.bitcare.controllers;

import com.paloma.bitcare.dto.dispositivo.DispositivoDetalleDto;
import com.paloma.bitcare.dto.dispositivo.DispositivoDto;
import com.paloma.bitcare.service.DispositivoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/dispositivo")
@RequiredArgsConstructor
public class DispositivoController {
    private final DispositivoService dispositivoService;

    @GetMapping("/listardispositivos")
    public ResponseEntity <List<DispositivoDetalleDto>> listarDispositivos(){
        List<DispositivoDetalleDto> dispositivos = dispositivoService.listarDispositivos();
        return ResponseEntity.ok(dispositivos);
    }

    @GetMapping("/verdispositivo/{id}")
    public ResponseEntity<DispositivoDetalleDto> verDispositivo(@PathVariable Long id){
        return ResponseEntity.ok(dispositivoService.verDetalleDispositivoById(id));
    }

    @PutMapping("/actualizardispositivo/{id}")
    public ResponseEntity<DispositivoDto> actualizarDispositivo(
            @PathVariable Long id,
            @Valid @RequestBody DispositivoDto dispositivoDto) {
        return ResponseEntity.status(HttpStatus.OK)
                .body(dispositivoService.actualizarDispositivo(id, dispositivoDto));
    }

    @GetMapping("/misdispositivos")
    public ResponseEntity<List<DispositivoDetalleDto>> listarMisDispositivos() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        List<DispositivoDetalleDto> dispositivos =
                dispositivoService.obtenerDispositivosPorCliente(email);

        return ResponseEntity.ok(dispositivos);
    }


}
