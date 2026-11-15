package com.paloma.bitcare.operacion.infrastructure.web;

import com.paloma.bitcare.operacion.application.dto.OperacionDto;
import com.paloma.bitcare.operacion.application.OperacionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/operacion")
@RequiredArgsConstructor
public class OperacionController {

    private final OperacionService operacionService;

    @GetMapping("/listaroperaciones")
    public ResponseEntity<List<OperacionDto>> listarOperaciones() {
        return ResponseEntity.ok(operacionService.listarOperaciones());
    }

    @GetMapping("/veroperacion/{id}")
    public ResponseEntity<OperacionDto> verOperacion(@PathVariable Long id) {
        return ResponseEntity.ok(operacionService.verOpertacionById(id));
    }
}
