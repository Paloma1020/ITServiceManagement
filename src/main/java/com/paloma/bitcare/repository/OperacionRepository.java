package com.paloma.bitcare.repository;

import com.paloma.bitcare.models.Operacion;
import com.paloma.bitcare.models.OrdenTrabajo;
import com.paloma.bitcare.models.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OperacionRepository extends JpaRepository<Operacion, Long> {
}
