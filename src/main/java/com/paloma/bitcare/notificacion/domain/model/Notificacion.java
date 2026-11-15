package com.paloma.bitcare.notificacion.domain.model;

import com.paloma.bitcare.cliente.domain.model.Cliente;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "notificacion")
public class Notificacion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true)
    private String numeroNotificacion;
    private String mensaje;
    private LocalDate fecha;
    private boolean leida; // (true,false)

    @ManyToMany(mappedBy = "notificaciones")
    private List<Cliente> clientes = new ArrayList<>();
}
