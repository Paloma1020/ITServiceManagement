package com.paloma.bitcare.empleado.domain.model;

import com.paloma.bitcare.auth.domain.model.Usuario;
import com.paloma.bitcare.operacion.domain.model.Operacion;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "empleado")
public class Empleado {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true)
    private String numeroEmpleado;
    @Column(nullable = false)
    private String nombre;
    @Column(nullable = false)
    private String apellidos;
    private String telefono;
    private String especialidad;
    private String departamento;

    @OneToOne
    @MapsId
    @JoinColumn(name = "usuario_id", referencedColumnName = "id", nullable = false, unique = true)
    private Usuario usuario;

    @OneToMany(mappedBy = "empleado", cascade = CascadeType.REMOVE)
    private List<Operacion> operaciones = new ArrayList<>();

}
