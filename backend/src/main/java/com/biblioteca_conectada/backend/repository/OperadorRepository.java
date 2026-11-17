package com.biblioteca_conectada.backend.repository;

import com.biblioteca_conectada.backend.entity.Operador;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface OperadorRepository extends JpaRepository<Operador, Long> {

    Optional<Operador> findByUsuario(String usuario);

}