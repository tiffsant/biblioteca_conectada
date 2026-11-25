package com.biblioteca_conectada.backend.service;

import com.biblioteca_conectada.backend.entity.Operador;
import com.biblioteca_conectada.backend.repository.OperadorRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class OperadorService {

    private final OperadorRepository operadorRepository;
    private final PasswordEncoder passwordEncoder;

    public OperadorService(
            OperadorRepository operadorRepository,
            PasswordEncoder passwordEncoder) {

        this.operadorRepository = operadorRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<Operador> listarTodos() {
        return operadorRepository.findAll();
    }

    public Optional<Operador> buscarPorId(Long id) {
        return operadorRepository.findById(id);
    }

    public Optional<Operador> buscarPorUsuario(String usuario) {
        return operadorRepository.findByUsuario(usuario);
    }

    public Operador salvar(Operador operador) {

        if (operador == null) {
            throw new IllegalArgumentException(
                    "Informe os dados do operador."
            );
        }

        if (operador.getNome() == null
                || operador.getNome().isBlank()) {
            throw new IllegalArgumentException(
                    "O nome do operador é obrigatório."
            );
        }

        if (operador.getUsuario() == null
                || operador.getUsuario().isBlank()) {
            throw new IllegalArgumentException(
                    "O nome de usuário é obrigatório."
            );
        }

        if (operador.getSenha_hash() == null
                || operador.getSenha_hash().isBlank()) {
            throw new IllegalArgumentException(
                    "A senha é obrigatória."
            );
        }

        String nome = operador.getNome().trim();
        String nomeUsuario = operador.getUsuario().trim();

        if (nome.length() > 120) {
            throw new IllegalArgumentException(
                    "O nome do operador deve ter no máximo 120 caracteres."
            );
        }

        if (nomeUsuario.length() > 60) {
            throw new IllegalArgumentException(
                    "O nome de usuário deve ter no máximo 60 caracteres."
            );
        }

        if (operadorRepository.findByUsuario(nomeUsuario).isPresent()) {
            throw new IllegalArgumentException(
                    "Este nome de usuário já está cadastrado."
            );
        }

        operador.setId_operador(null);
        operador.setNome(nome);
        operador.setUsuario(nomeUsuario);

        operador.setSenha_hash(
                passwordEncoder.encode(operador.getSenha_hash())
        );

        operador.setStatus_operador("Ativo");

        // Cadastros comuns nunca podem criar contas administrativas.
        operador.setPerfil_acesso("OPERADOR");

        return operadorRepository.save(operador);
    }

    public Operador alterarStatus(
            Long id,
            String novoStatus,
            String usuarioAutenticado) {

        if (id == null) {
            throw new IllegalArgumentException(
                    "Informe o operador que deseja alterar."
            );
        }

        if (novoStatus == null
                || (!novoStatus.equalsIgnoreCase("Ativo")
                && !novoStatus.equalsIgnoreCase("Inativo"))) {
            throw new IllegalArgumentException(
                    "O status deve ser Ativo ou Inativo."
            );
        }

        Operador operador = operadorRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Operador não encontrado."
                ));

        if (operador.getUsuario() != null
                && operador.getUsuario().equalsIgnoreCase(
                        usuarioAutenticado)) {
            throw new IllegalArgumentException(
                    "A Coordenação não pode alterar o status da própria conta."
            );
        }

        if (!"OPERADOR".equalsIgnoreCase(
                operador.getPerfil_acesso())) {
            throw new IllegalArgumentException(
                    "Esta operação é permitida somente para contas de operadores."
            );
        }

        operador.setStatus_operador(
                novoStatus.equalsIgnoreCase("Ativo")
                        ? "Ativo"
                        : "Inativo"
        );

        return operadorRepository.save(operador);
    }
}
