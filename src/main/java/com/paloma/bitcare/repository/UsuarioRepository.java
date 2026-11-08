package com.paloma.bitcare.repository;

import com.paloma.bitcare.models.Role;
import com.paloma.bitcare.models.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);

    boolean existsByRoles(Role role);
}
