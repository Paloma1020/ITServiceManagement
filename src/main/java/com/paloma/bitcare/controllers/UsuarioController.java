package com.paloma.bitcare.controllers;

import com.paloma.bitcare.dto.auth.PerfilDto;
import com.paloma.bitcare.service.UsuarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/perfil")
@RequiredArgsConstructor
public class UsuarioController {
    private final UsuarioService usuarioService;

    @GetMapping("/actual")
    public ResponseEntity<PerfilDto> obtenerMiPerfil() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        PerfilDto perfilDto = usuarioService.obtenerPerfilActual(email);

        return ResponseEntity.ok(perfilDto);
    }

    @PutMapping("/actualizarperfil/{idUsuario}")
    public ResponseEntity<PerfilDto> actualizarPerfil(
            @PathVariable Long idUsuario,
            @RequestBody PerfilDto dto) {
        PerfilDto perfilDto = usuarioService.actualizarPerfil(idUsuario,dto);
        return ResponseEntity.ok(perfilDto);
    }


}
