package com.paloma.bitcare.dispositivo.domain.model;

import com.paloma.bitcare.cliente.domain.model.Cliente;
import com.paloma.bitcare.ordentrabajo.domain.model.OrdenTrabajo;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "dispositivo")
@EntityListeners(AuditingEntityListener.class)
public class Dispositivo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true)
    private String numeroDispositivo;
    @Column(nullable = false)
    private String tipo;
    private String marca;
    private String modelo;
    @Column(unique = true)
    private String numSerie;
    private String descripcion;
    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDate fechaRegistro;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;
    // Un dispositivo puede tener múltiples órdenes de trabajo históricas
    @OneToMany(mappedBy = "dispositivo", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrdenTrabajo> ordenTrabajos = new ArrayList<>();
}
