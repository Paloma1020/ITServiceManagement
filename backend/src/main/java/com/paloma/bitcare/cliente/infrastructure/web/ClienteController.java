package com.paloma.bitcare.cliente.infrastructure.web;

import com.paloma.bitcare.cliente.application.dto.DetalleClienteDto;
import com.paloma.bitcare.cliente.application.dto.RegistroClienteDto;
import com.paloma.bitcare.dispositivo.application.dto.DispositivoDto;
import com.paloma.bitcare.cliente.application.ClienteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/cliente")
@RequiredArgsConstructor
public class ClienteController {

    private final ClienteService clienteService;
    // Listar clientes
    @GetMapping("/listaclientes")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'EMPLOYEE')")
    public ResponseEntity <List<DetalleClienteDto>> getAllClientes(){
        List<DetalleClienteDto> clientes = clienteService.listarClientes();
        return ResponseEntity.ok(clientes);
    }
    // Ver cliente por id
    @GetMapping("/vercliente/{id}")
    public ResponseEntity<DetalleClienteDto> findCliente(@PathVariable Long id){
        return ResponseEntity.ok(clienteService.verClienteById(id));
    }

    @PostMapping("/registrarcliente")
    public ResponseEntity<DetalleClienteDto> registrarCliente(@Valid @RequestBody RegistroClienteDto dto){
        return ResponseEntity.status((HttpStatus.CREATED)).body(clienteService.registrarCliente(dto));
    }

    @PutMapping("/actualizarcliente/{id}")
    public ResponseEntity<DetalleClienteDto> actualizarCliente(@PathVariable Long id, @Valid @RequestBody DetalleClienteDto dto){
        return ResponseEntity.ok(clienteService.actualizarCliente(id,dto));
    }

    @DeleteMapping("/eliminarcliente/{id}")
    public ResponseEntity<Void> eliminarCliente(@PathVariable Long id){
        clienteService.eliminarCliente(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/registrardispositivo/{idCliente}/dispositivo")
    public ResponseEntity<DispositivoDto> registrarDispositivo(@PathVariable Long idCliente, @RequestBody DispositivoDto dispositivoDto){
        DispositivoDto response = clienteService.agregarDispositivo(idCliente, dispositivoDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/eliminardispositivo/{idCliente}/dispositivo/{idDispositivo}")
    public ResponseEntity<Void> eliminarDispositivo(@PathVariable Long idCliente, @PathVariable Long idDispositivo){
        clienteService.eliminarDispositivo(idCliente,idDispositivo);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();

    }







}