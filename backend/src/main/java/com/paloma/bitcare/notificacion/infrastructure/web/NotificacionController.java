package com.paloma.bitcare.notificacion.infrastructure.web;

import com.paloma.bitcare.cliente.application.dto.DetalleClienteDto;
import com.paloma.bitcare.notificacion.application.NotificacionService;
import com.paloma.bitcare.notificacion.application.dto.NotificacionDto;
import com.paloma.bitcare.notificacion.domain.model.Notificacion;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/notificacion")
@RequiredArgsConstructor
public class NotificacionController {

    private final NotificacionService notificacionService;

    // Ver todas las notificaciones
    @GetMapping("/listar")
    public ResponseEntity<List<NotificacionDto>> getAllNotificaciones(){
        List<NotificacionDto> notificaciones = notificacionService.listarNotificaciones();
        return ResponseEntity.ok(notificaciones);
    }

    @GetMapping("/verNotificacion/{idNotificacion}")
    public ResponseEntity<NotificacionDto> findNotificacion(@PathVariable Long idNotificacion){
        return ResponseEntity.ok(notificacionService.verNotificacion(idNotificacion));
    }

    @DeleteMapping("/eliminarNotificacion/{idNotificacion}")
    public ResponseEntity<Void> eliminarNotificacion(@PathVariable Long idNotificacion){
        notificacionService.eliminarNotificacion(idNotificacion);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/listarmisnotificaciones")
    public ResponseEntity<List<NotificacionDto>> getAllMisNotificaciones(){
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        List<NotificacionDto> notificaciones = notificacionService.obtenerListadoMisNotificaciones(email);

        return ResponseEntity.ok(notificaciones);

    }



}
