package com.paloma.bitcare.cliente.domain.model;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.paloma.bitcare.auth.domain.model.Usuario;
import com.paloma.bitcare.dispositivo.domain.model.Dispositivo;
import com.paloma.bitcare.notificacion.domain.model.Notificacion;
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
@Table(name = "cliente")
public class Cliente {
    @Id
    private Long id;
    @Column (unique = true)
    private String numeroCliente;
    @Column(nullable = false)
    private String nombre;
    @Column(nullable = false)
    private String apellidos;
    @Column(nullable = false)
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate fechaNacimiento;
    @Column(nullable = false)
    private String telefono;
    private String telefonoEmpresa;
    private String direccion;
    @OneToOne
    @MapsId
    @JoinColumn(name = "usuario_id", referencedColumnName = "id", nullable = false, unique = true)
    private Usuario usuario;

    @OneToMany(mappedBy = "cliente", cascade = CascadeType.REMOVE, orphanRemoval = true)
    private List<Dispositivo> dispositivos = new ArrayList<>();

    @ManyToMany
    @JoinTable(
            name = "cliente_notificacion",
            joinColumns = @JoinColumn(name = "cliente_id"),
            inverseJoinColumns = @JoinColumn(name = "notificacion_id")
    )
    private List<Notificacion> notificaciones = new ArrayList<>();

}
