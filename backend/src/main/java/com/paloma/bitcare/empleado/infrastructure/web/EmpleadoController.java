package com.paloma.bitcare.empleado.infrastructure.web;

import com.paloma.bitcare.empleado.application.dto.DetalleEmpleadoDto;
import com.paloma.bitcare.empleado.application.dto.RegistroEmpleadoDto;
import com.paloma.bitcare.empleado.application.EmpleadoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/empleado")
@RequiredArgsConstructor
public class EmpleadoController {

    private final EmpleadoService empleadoService;

    @GetMapping("/listarempleados")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    public ResponseEntity <List<DetalleEmpleadoDto>> getAllEmpleados(){
        List<DetalleEmpleadoDto> empleados = empleadoService.listarEmpleados();
        return ResponseEntity.ok(empleados);
    }

    @GetMapping("/verempleado/{id}")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    public ResponseEntity<DetalleEmpleadoDto> findEmpleado(@PathVariable Long id){
        return ResponseEntity.ok(empleadoService.verEmpleadoById(id));
    }

    @PostMapping("/registarempleado")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<DetalleEmpleadoDto> registrarEmpleado(@RequestBody RegistroEmpleadoDto dto){
        return ResponseEntity.status((HttpStatus.CREATED)).body(empleadoService.registrarEmpleado(dto));
    }

    @PutMapping("/actualizarempleado/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<DetalleEmpleadoDto> actualizarEmpleado(@PathVariable Long id, @RequestBody DetalleEmpleadoDto dto){
        return ResponseEntity.status((HttpStatus.OK)).body(empleadoService.actualizarEmpleado(id,dto));
    }

    @DeleteMapping("/eliminarempleado/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Void> eliminarEmpleado(@PathVariable Long id){
        empleadoService.eliminarEmpleado(id);
        return ResponseEntity.status((HttpStatus.NO_CONTENT)).build();
    }
}
