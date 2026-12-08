package com.paloma.bitcare.ordentrabajo.application.port;

import com.paloma.bitcare.common.enums.Estado;
import com.paloma.bitcare.ordentrabajo.domain.model.OrdenTrabajo;

import java.util.List;
import java.util.Optional;

public interface OrdenTrabajoRepositoryPort {
    List<OrdenTrabajo> findAll();
    Optional<OrdenTrabajo> findById(Long id);
    OrdenTrabajo save(OrdenTrabajo ordenTrabajo);
    void delete(OrdenTrabajo ordenTrabajo);
    List<OrdenTrabajo> findByEmpleadoUsuarioId(Long usuarioId);
    Optional<OrdenTrabajo> findFirstByDispositivoIdAndEstadoIn(
            Long dispositivoId,
            List<Estado> estados
    );
}
