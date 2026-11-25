package com.biblioteca_conectada.backend.config;

import com.biblioteca_conectada.backend.entity.Operador;
import com.biblioteca_conectada.backend.repository.OperadorRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class OperadorInicializador implements ApplicationRunner {

    private static final Logger log =
            LoggerFactory.getLogger(OperadorInicializador.class);

    private final OperadorRepository operadorRepository;
    private final PasswordEncoder passwordEncoder;

    public OperadorInicializador(
            OperadorRepository operadorRepository,
            PasswordEncoder passwordEncoder) {

        this.operadorRepository = operadorRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        criarOperadorInicialSeNecessario();
        criarOperadorAvaliacaoSeNecessario();
    }

    // RF09: cria o primeiro operador usando variáveis de ambiente.
    private void criarOperadorInicialSeNecessario() {

        if (operadorRepository.count() > 0) {
            log.info("Já existe operador cadastrado no sistema.");
            return;
        }

        String nome = System.getenv("OPERADOR_INICIAL_NOME");
        String usuario = System.getenv("OPERADOR_INICIAL_USUARIO");
        String senha = System.getenv("OPERADOR_INICIAL_SENHA");

        if (nome == null || nome.isBlank()
                || usuario == null || usuario.isBlank()
                || senha == null || senha.isBlank()) {

            log.warn("Nenhum operador inicial informado.");
            return;
        }

        if (senha.length() < 8) {
            throw new IllegalStateException(
                    "A senha inicial deve possuir pelo menos 8 caracteres."
            );
        }

        Operador operador = new Operador();
        operador.setNome(nome.trim());
        operador.setUsuario(usuario.trim());
        operador.setSenha_hash(passwordEncoder.encode(senha));

        operadorRepository.save(operador);

        log.info(
                "Primeiro operador cadastrado com sucesso. Usuário: {}",
                operador.getUsuario()
        );
    }

    // RF09: cria o operador de avaliação com credenciais externas.
    private void criarOperadorAvaliacaoSeNecessario() {

        String nome = System.getenv("OPERADOR_AVALIACAO_NOME");
        String usuario = System.getenv("OPERADOR_AVALIACAO_USUARIO");
        String senha = System.getenv("OPERADOR_AVALIACAO_SENHA");

        boolean nomeInformado = nome != null && !nome.isBlank();
        boolean usuarioInformado = usuario != null && !usuario.isBlank();
        boolean senhaInformada = senha != null && !senha.isBlank();

        boolean algumaConfiguracaoInformada =
                nomeInformado || usuarioInformado || senhaInformada;

        if (!algumaConfiguracaoInformada) {
            log.info(
                    "Operador de avaliação não configurado. "
                    + "Nenhuma conta de avaliação será criada."
            );
            return;
        }

        if (!nomeInformado || !usuarioInformado || !senhaInformada) {
            throw new IllegalStateException(
                    "Para criar o operador de avaliação, configure "
                    + "OPERADOR_AVALIACAO_NOME, "
                    + "OPERADOR_AVALIACAO_USUARIO e "
                    + "OPERADOR_AVALIACAO_SENHA."
            );
        }

        if (nome == null || usuario == null || senha == null) {
            throw new IllegalStateException(
                    "As configurações do operador de avaliação estão incompletas."
            );
        }

        if (senha.length() < 8) {
            throw new IllegalStateException(
                    "A senha do operador de avaliação deve possuir "
                    + "pelo menos 8 caracteres."
            );
        }

        String nomeNormalizado = nome.trim();
        String usuarioNormalizado = usuario.trim();

        if (operadorRepository.findByUsuario(usuarioNormalizado).isPresent()) {
            log.info(
                    "O operador de avaliação já está cadastrado. "
                    + "Nenhuma alteração foi realizada."
            );
            return;
        }

        Operador operador = new Operador();
        operador.setNome(nomeNormalizado);
        operador.setUsuario(usuarioNormalizado);
        operador.setSenha_hash(passwordEncoder.encode(senha));

        operadorRepository.save(operador);

        log.info("Operador de avaliação cadastrado com sucesso.");
    }
}
