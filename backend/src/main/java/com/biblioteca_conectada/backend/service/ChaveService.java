package com.biblioteca_conectada.backend.service;

import com.biblioteca_conectada.backend.entity.Chave;
import com.biblioteca_conectada.backend.repository.ChaveRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ChaveService {

    private final ChaveRepository chaveRepository;

    public ChaveService(ChaveRepository chaveRepository) {
        this.chaveRepository = chaveRepository;
    }

    public List<Chave> listarTodas() {
        return chaveRepository.findAll();
    }

    public Optional<Chave> buscarPorId(Long id) {
        return chaveRepository.findById(id);
    }

    public Chave salvar(Chave chave) {
        return chaveRepository.save(chave);
    }

    public Chave atualizar(Long id, Chave dados) {
        Chave chave = chaveRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Chave não encontrada."));

        chave.setNumero(dados.getNumero());
        chave.setIdentificacao_armario(dados.getIdentificacao_armario());
        chave.setSituacao(dados.getSituacao());

        return chaveRepository.save(chave);
    }
}