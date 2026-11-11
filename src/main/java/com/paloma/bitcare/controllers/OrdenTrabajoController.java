package com.paloma.bitcare.controllers;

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

    @GetMapping("/verordentrabajo")
    public ResponseEntity<OrdenTrabajoDto> verOrdenTrabajo(@PathVariable Long id){
        return ResponseEntity.ok(ordenTrabajoService.verOrdenTrabajoId(id));
    }

    @PostMapping("/crearordentrabajo")
    public ResponseEntity<OrdenTrabajoDto> crearOrdenTrabajo(@Valid @RequestBody OrdenTrabajoDto dto){
        return ResponseEntity.status((HttpStatus.CREATED)).body(ordenTrabajoService.crearOrdenTrabajo(dto));
    }

    @PostMapping("/registraropertacion/{idOrdenTrabajo}/operacion")
    public ResponseEntity<OperacionDto> registrarOperacion (@PathVariable Long idOrdenTrabajo, @RequestBody OperacionDto dto){
        OperacionDto response = ordenTrabajoService.crearOperacionOrdenTrabajo(idOrdenTrabajo,dto);
        return ResponseEntity.status((HttpStatus.CREATED)).body(response);
    }
}

