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

    // RF04: cadastra uma chave após validar seus dados.
    public Chave salvar(Chave chave) {

        validarDados(chave);

        chave.setNumero(chave.getNumero().trim());

        chave.setIdentificacao_armario(
                chave.getIdentificacao_armario().trim()
        );

        chave.setDescricao_abertura(
                chave.getDescricao_abertura().trim()
        );

        // Toda chave nova começa como Disponível.
        if (chave.getSituacao() != null
                && !chave.getSituacao().isBlank()
                && !"Disponível".equalsIgnoreCase(
                        chave.getSituacao().trim())) {

            throw new IllegalArgumentException(
                    "Uma nova chave deve ser cadastrada "
                    + "com a situação Disponível."
            );
        }

        chave.setSituacao("Disponível");

        verificarDuplicidade(chave, null);

        return chaveRepository.save(chave);
    }

    // RF04: atualiza os dados da chave sem alterar
    // manualmente sua situação.
    public Chave atualizar(Long id, Chave dados) {

        Chave chave = chaveRepository.findById(id)
                .orElseThrow(() ->
                        new java.util.NoSuchElementException(
                                "Chave não encontrada."
                        )
                );

        validarDados(dados);

        dados.setNumero(dados.getNumero().trim());

        dados.setIdentificacao_armario(
                dados.getIdentificacao_armario().trim()
        );

        dados.setDescricao_abertura(
                dados.getDescricao_abertura().trim()
        );

        verificarDuplicidade(dados, id);

        // A situação deve permanecer sob controle
        // dos registros de empréstimo e devolução.
        if (dados.getSituacao() != null
                && !dados.getSituacao().isBlank()
                && !dados.getSituacao().trim().equalsIgnoreCase(
                        chave.getSituacao())) {

            throw new IllegalArgumentException(
                    "A situação da chave é atualizada "
                    + "automaticamente pelas movimentações "
                    + "e não pode ser alterada manualmente."
            );
        }

        chave.setNumero(dados.getNumero());

        chave.setIdentificacao_armario(
                dados.getIdentificacao_armario()
        );

        chave.setDescricao_abertura(
                dados.getDescricao_abertura()
        );

        // Preserva a situação atual da chave.
        return chaveRepository.save(chave);
    }

    private void verificarDuplicidade(
            Chave chave,
            Long idAtual) {

        boolean duplicada = chaveRepository.existeDuplicidade(
                chave.getNumero(),
                chave.getIdentificacao_armario(),
                idAtual
        );

        if (duplicada) {

            throw new IllegalStateException(
                    "Já existe uma chave cadastrada com esse "
                    + "número ou identificação de armário."
            );
        }
    }

    private void validarDados(Chave chave) {

        if (chave == null
                || chave.getNumero() == null
                || chave.getNumero().isBlank()
                || chave.getIdentificacao_armario() == null
                || chave.getIdentificacao_armario().isBlank()) {

            throw new IllegalArgumentException(
                    "Informe o número da chave e "
                    + "a identificação do armário."
            );
        }

        if (chave.getDescricao_abertura() == null
                || chave.getDescricao_abertura().isBlank()) {

            throw new IllegalArgumentException(
                    "Informe o que a chave abre."
            );
        }

        if (chave.getDescricao_abertura().trim().length() > 120) {

            throw new IllegalArgumentException(
                    "A descrição do que a chave abre "
                    + "deve ter no máximo 120 caracteres."
            );
        }
    }
}
