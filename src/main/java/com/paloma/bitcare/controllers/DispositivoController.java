package com.paloma.bitcare.controllers;

import com.paloma.bitcare.dto.dispositivo.DispositivoDetalleDto;
import com.paloma.bitcare.service.DispositivoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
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

    @GetMapping("/verdispositivo")
    public ResponseEntity<DispositivoDetalleDto> verDispositivo(@PathVariable Long id){
        return ResponseEntity.ok(dispositivoService.verDetalleDispositivoById(id));
    }


}
