package com.biblioteca_conectada.backend.repository;

import com.biblioteca_conectada.backend.entity.DocumentoUsuario;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DocumentoUsuarioRepository
        extends JpaRepository<DocumentoUsuario, Long> {

    @Query("""
            SELECT d
            FROM DocumentoUsuario d
            WHERE d.id_usuario = :idUsuario
            ORDER BY d.id_documento DESC
            """)
    List<DocumentoUsuario> buscarPorUsuario(
            @Param("idUsuario") Long idUsuario
    );
}