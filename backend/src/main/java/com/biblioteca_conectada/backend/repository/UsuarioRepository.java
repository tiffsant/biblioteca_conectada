package com.biblioteca_conectada.backend.repository;

import com.biblioteca_conectada.backend.entity.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    @Query("SELECT CASE WHEN COUNT(u) > 0 THEN true ELSE false END FROM Usuario u WHERE u.cpf_cgu = :cpf")
    boolean existePorCpfCgu(@Param("cpf") String cpf);

}
    

