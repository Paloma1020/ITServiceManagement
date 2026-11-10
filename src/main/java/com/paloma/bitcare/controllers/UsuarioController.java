package com.paloma.bitcare.controllers;

import com.paloma.bitcare.dto.auth.PerfilDto;
import com.paloma.bitcare.service.UsuarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/perfil")
@RequiredArgsConstructor
public class UsuarioController {
    private final UsuarioService usuarioService;

    @GetMapping("/verperfil/{id}")
    public ResponseEntity<PerfilDto> obtenerPerfil(@PathVariable Long idUsuario){
        PerfilDto perfilDto = usuarioService.obtenerPerfilPorId(idUsuario);
        return ResponseEntity.ok(perfilDto);
    }

    @PutMapping("/actualizarperfil({id}")
    public ResponseEntity<PerfilDto> actualizarPerfil(@PathVariable Long idUsuario, @RequestBody PerfilDto dto){
        PerfilDto perfilDto = usuarioService.actualizarPerfil(idUsuario,dto);
        return ResponseEntity.ok(perfilDto);
    }


}
