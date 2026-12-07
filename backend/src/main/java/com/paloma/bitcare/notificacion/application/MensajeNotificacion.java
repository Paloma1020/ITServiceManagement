package com.paloma.bitcare.notificacion.application;

import com.paloma.bitcare.common.enums.Estado;
import org.springframework.stereotype.Component;

@Component
public class MensajeNotificacion {
    public String generarMensaje(
            Estado estado,
            String dispositivo
    ) {

        return switch (estado) {

            case EN_PROCESO ->
                    "Tu ordenador " + dispositivo +
                            " ha entrado en reparación.";

            case PENDIENTE ->
                    "Tu ordenador " + dispositivo +
                            " ha sido recibido en nuestra tienda " +
                            "y está pendiente de revisión.";

            case REPARADO ->
                    "Tu ordenador " + dispositivo +
                            " ya está reparado.";

            case FINALIZADO ->
                    "Tu ordenador " + dispositivo +
                            " ya está listo para recoger. Puedes pasar " +
                            "por nuestra tienda en horario de 10:00 a 14:00 " +
                            "o de 16:00 a 20:00.";

            case ENTREGADO ->
                    "Tu ordenador " + dispositivo +
                            " ha sido entregado. ¡Gracias por confiar en nosotros!";

            case CANCELADO ->
                    "La reparación de tu ordenador " + dispositivo +
                            " ha sido cancelada. Contacta con nosotros " +
                            "si necesitas más información.";
        };
    }
}
