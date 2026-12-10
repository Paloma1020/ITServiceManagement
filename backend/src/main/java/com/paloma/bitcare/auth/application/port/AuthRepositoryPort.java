package com.paloma.bitcare.auth.application.port;

import com.paloma.bitcare.auth.domain.model.Usuario;
import com.paloma.bitcare.common.enums.Role;

import java.util.List;
import java.util.Optional;

public interface AuthRepositoryPort {
    List<Usuario> findAll();
    Optional<Usuario> findById(Long id);
    Usuario save(Usuario usuario);
    void delete(Usuario usuario);
    Optional<Usuario> findByEmail(String email);

    boolean existsByRoles(Role role);
}
