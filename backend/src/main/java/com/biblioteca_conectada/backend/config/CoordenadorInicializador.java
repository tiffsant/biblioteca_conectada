package com.biblioteca_conectada.backend.config;

import com.biblioteca_conectada.backend.entity.Operador;
import com.biblioteca_conectada.backend.repository.OperadorRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.Optional;

@Component
public class CoordenadorInicializador implements ApplicationRunner {

    private final OperadorRepository operadorRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.coordenador-inicial.enabled:false}")
    private boolean habilitado;

    @Value("${app.coordenador-inicial.nome:Coordenação da Biblioteca}")
    private String nome;

    @Value("${app.coordenador-inicial.usuario:coordenacao.biblioteca}")
    private String usuario;

    @Value("${app.coordenador-inicial.senha:}")
    private String senha;

    public CoordenadorInicializador(
            OperadorRepository operadorRepository,
            PasswordEncoder passwordEncoder) {

        this.operadorRepository = operadorRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {

        if (!habilitado) {
            return;
        }

        if (nome == null || nome.isBlank()
                || usuario == null || usuario.isBlank()
                || senha == null || senha.isBlank()) {

            throw new IllegalStateException(
                    "Configure nome, usuário e senha da Coordenação."
            );
        }

        if (senha.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalStateException(
                    "A senha da Coordenação excede o limite "
                    + "de 72 bytes aceito pelo BCrypt."
            );
        }

        Optional<Operador> existente =
                operadorRepository.findByUsuario(usuario.trim());

        if (existente.isPresent()) {

            Operador conta = existente.get();

            if (!"COORDENADOR".equalsIgnoreCase(
                    conta.getPerfil_acesso())) {

                throw new IllegalStateException(
                        "O usuário informado já pertence a uma conta "
                        + "que não é COORDENADOR. Nenhum dado foi alterado."
                );
            }

            System.out.println(
                    "Conta da Coordenação já cadastrada. "
                    + "Nenhuma alteração foi realizada."
            );

            return;
        }

        Operador coordenador = new Operador();

        coordenador.setNome(nome.trim());
        coordenador.setUsuario(usuario.trim());
        coordenador.setSenha_hash(passwordEncoder.encode(senha));
        coordenador.setStatus_operador("Ativo");
        coordenador.setPerfil_acesso("COORDENADOR");

        operadorRepository.save(coordenador);

        System.out.println(
                "Conta inicial da Coordenação criada com sucesso."
        );
    }
}
