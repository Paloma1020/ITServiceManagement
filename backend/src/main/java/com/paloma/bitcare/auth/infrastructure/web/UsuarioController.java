package com.paloma.bitcare.auth.infrastructure.web;

import com.paloma.bitcare.auth.application.dto.PerfilDto;
import com.paloma.bitcare.auth.application.UsuarioService;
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

    @PutMapping("/actualizarperfil")
    public ResponseEntity<PerfilDto> actualizarPerfil(@RequestBody PerfilDto dto) {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        PerfilDto perfilDto = usuarioService.actualizarPerfil(email,dto);
        return ResponseEntity.ok(perfilDto);
    }


}
