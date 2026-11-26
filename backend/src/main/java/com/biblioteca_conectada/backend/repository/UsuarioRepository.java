package com.biblioteca_conectada.backend.repository;

import com.biblioteca_conectada.backend.entity.Usuario;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    @Query(
        value = """
            SELECT CASE WHEN COUNT(*) > 0 THEN TRUE ELSE FALSE END
            FROM usuario
            WHERE REGEXP_REPLACE(cpf_cgu, '[^0-9]', '') = :cpf
            """,
        nativeQuery = true
    )
    boolean existePorCpfCgu(@Param("cpf") String cpf);

    @Query(
        value = """
            SELECT CASE WHEN COUNT(*) > 0 THEN TRUE ELSE FALSE END
            FROM usuario
            WHERE REGEXP_REPLACE(cpf_cgu, '[^0-9]', '') = :cpf
            AND (:idAtual IS NULL OR id_usuario <> :idAtual)
            """,
        nativeQuery = true
    )
    boolean existePorCpfCgu(
            @Param("cpf") String cpf,
            @Param("idAtual") Long idAtual
    );

    @Query("""
        SELECT CASE WHEN COUNT(u) > 0 THEN true ELSE false END
        FROM Usuario u
        WHERE u.cod_barras = :codigo
    """)
    boolean existePorCodBarras(@Param("codigo") String codigo);

    @Query(
        value = "SELECT MAX(cod_barras) FROM usuario " +
                "WHERE cod_barras REGEXP '^[0-9]+$'",
        nativeQuery = true
    )
    String buscarMaiorCodigoBarrasNumerico();
}
