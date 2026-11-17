package com.biblioteca_conectada.backend.repository;

import com.biblioteca_conectada.backend.entity.DocumentoUsuario;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DocumentoUsuarioRepository extends JpaRepository<DocumentoUsuario, Long> {
}