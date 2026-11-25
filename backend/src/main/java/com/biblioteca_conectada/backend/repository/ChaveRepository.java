package com.biblioteca_conectada.backend.repository;

import com.biblioteca_conectada.backend.entity.Chave;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ChaveRepository extends JpaRepository<Chave, Long> {

    boolean existsByNumero(String numero);

    @Query("""
        SELECT CASE WHEN COUNT(c) > 0 THEN true ELSE false END
        FROM Chave c
        WHERE (
            LOWER(c.numero) = LOWER(:numero)
            OR LOWER(c.identificacao_armario) = LOWER(:identificacao)
        )
        AND (:idAtual IS NULL OR c.id_chave <> :idAtual)
    """)
    boolean existeDuplicidade(
            @Param("numero") String numero,
            @Param("identificacao") String identificacao,
            @Param("idAtual") Long idAtual
    );

    @Query("SELECT c FROM Chave c WHERE c.identificacao_armario = :identificacao")
    Optional<Chave> findByIdentificacao_armario(
            @Param("identificacao") String identificacao
    );
}
