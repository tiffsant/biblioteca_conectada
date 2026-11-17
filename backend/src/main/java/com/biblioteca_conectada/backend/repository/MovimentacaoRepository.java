package com.biblioteca_conectada.backend.repository;

import com.biblioteca_conectada.backend.entity.Movimentacao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MovimentacaoRepository extends JpaRepository<Movimentacao, Long> {

    @Query("SELECT CASE WHEN COUNT(m) > 0 THEN true ELSE false END FROM Movimentacao m WHERE m.id_usuario = :idUsuario AND m.data_devolucao IS NULL")
    boolean existeEmprestimoAtivoPorUsuario(@Param("idUsuario") Long idUsuario);

    @Query("SELECT CASE WHEN COUNT(m) > 0 THEN true ELSE false END FROM Movimentacao m WHERE m.id_chave = :idChave AND m.data_devolucao IS NULL")
    boolean existeEmprestimoAtivoPorChave(@Param("idChave") Long idChave);

    @Query("SELECT m FROM Movimentacao m WHERE m.data_devolucao IS NULL")
    List<Movimentacao> buscarEmprestimosAtivos();
}