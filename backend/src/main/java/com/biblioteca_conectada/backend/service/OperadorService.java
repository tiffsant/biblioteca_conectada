package com.biblioteca_conectada.backend.service;

import com.biblioteca_conectada.backend.entity.Operador;
import com.biblioteca_conectada.backend.repository.OperadorRepository;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.List;
import java.util.Optional;

@Service
public class OperadorService {

    private final OperadorRepository operadorRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public OperadorService(OperadorRepository operadorRepository) {
        this.operadorRepository = operadorRepository;
    }

    public List<Operador> listarTodos() {
        return operadorRepository.findAll();
    }

    public Optional<Operador> buscarPorId(Long id) {
        return operadorRepository.findById(id);
    }

    public Operador salvar(Operador operador) {

        if (operador.getSenha_hash() == null || operador.getSenha_hash().isBlank()) {
            throw new IllegalArgumentException("A senha é obrigatória.");
        }

        operador.setSenha_hash(
            passwordEncoder.encode(operador.getSenha_hash())
        );

        return operadorRepository.save(operador);
    }
}