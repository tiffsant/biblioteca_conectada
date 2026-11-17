package com.biblioteca_conectada.backend.repository;

import com.biblioteca_conectada.backend.entity.Chave;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChaveRepository extends JpaRepository<Chave, Long> {
}