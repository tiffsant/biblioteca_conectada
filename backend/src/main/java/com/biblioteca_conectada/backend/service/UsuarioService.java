package com.biblioteca_conectada.backend.service;

import com.biblioteca_conectada.backend.entity.Usuario;
import com.biblioteca_conectada.backend.repository.UsuarioRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.NoSuchElementException;
import java.util.Locale;

@Service
public class UsuarioService {

    private static final String EMAIL_VALIDO =
            "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$";

    private final UsuarioRepository usuarioRepository;
    private final CodigoBarrasService codigoBarrasService;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            CodigoBarrasService codigoBarrasService) {

        this.usuarioRepository = usuarioRepository;
        this.codigoBarrasService = codigoBarrasService;
    }

    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    public Optional<Usuario> buscarPorId(Long id) {
        return usuarioRepository.findById(id);
    }

    // RF01 e RF14: valida os dados e impede documentos duplicados.
    public Usuario salvar(Usuario usuario) {

        validarDadosObrigatorios(usuario);
        validarEmailPorVinculo(usuario);

        String cpfCgu = usuario.getCpf_cgu().trim();

        verificarDocumentoDuplicado(cpfCgu, null);

        usuario.setId_usuario(null);
        usuario.setNome(usuario.getNome().trim());
        usuario.setCpf_cgu(cpfCgu);
        usuario.setTipo_vinculo(
                usuario.getTipo_vinculo().trim()
        );

        usuario.setEmail_institucional(
                limparCampo(usuario.getEmail_institucional())
        );

        usuario.setEmail_contato(
                limparCampo(usuario.getEmail_contato())
        );

        usuario.setCurso(
                limparCampo(usuario.getCurso())
        );

        // O comprovante começa pendente.
        // A equipe confirma posteriormente na tela de usuários.
        usuario.setComprovante_matricula_conferido(false);

        // RF02 e RF03: gera o código de barras no cadastro.
        usuario.setCod_barras(
                codigoBarrasService.gerarCodigoUnico()
        );

        return usuarioRepository.save(usuario);
    }

    // RF13 e RF14: atualiza sem trocar o código de barras existente.
    public Usuario atualizar(Long id, Usuario dados) {

        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Usuário não encontrado."
                        )
                );

        validarDadosObrigatorios(dados);
        validarEmailPorVinculo(dados);

        String cpfCgu = dados.getCpf_cgu().trim();

        verificarDocumentoDuplicado(cpfCgu, id);

        usuario.setNome(dados.getNome().trim());
        usuario.setCpf_cgu(cpfCgu);

        usuario.setTipo_vinculo(
                dados.getTipo_vinculo().trim()
        );

        usuario.setEmail_institucional(
                limparCampo(dados.getEmail_institucional())
        );

        usuario.setEmail_contato(
                limparCampo(dados.getEmail_contato())
        );

        usuario.setCurso(
                limparCampo(dados.getCurso())
        );

        // A confirmação só se aplica ao vínculo de aluno.
        usuario.setComprovante_matricula_conferido(
                "ALUNO".equalsIgnoreCase(
                        usuario.getTipo_vinculo()
                )
                && Boolean.TRUE.equals(
                        dados.getComprovante_matricula_conferido()
                )
        );

        return usuarioRepository.save(usuario);
    }

    private void validarDadosObrigatorios(Usuario usuario) {

        if (usuario == null) {
            throw new IllegalArgumentException(
                    "Os dados do usuário não foram informados."
            );
        }

        if (usuario.getNome() == null
                || usuario.getNome().isBlank()) {

            throw new IllegalArgumentException(
                    "O nome do usuário deve ser informado."
            );
        }

        if (usuario.getCpf_cgu() == null
                || usuario.getCpf_cgu().isBlank()) {

            throw new IllegalArgumentException(
                    "CPF/CGU deve ser informado."
            );
        }

        if (usuario.getTipo_vinculo() == null
                || usuario.getTipo_vinculo().isBlank()) {

            throw new IllegalArgumentException(
                    "O tipo de vínculo deve ser informado."
            );
        }
    }

    // Validação centralizada para cadastro e atualização.
    private void validarEmailPorVinculo(Usuario usuario) {

        String tipo = usuario.getTipo_vinculo()
                .trim()
                .toUpperCase(Locale.ROOT);

        String email;
        String mensagemCampo;

        switch (tipo) {

            case "ALUNO":
                email = usuario.getEmail_institucional();
                mensagemCampo = "Informe o e-mail institucional do aluno.";
                break;

            case "PROFESSOR":
                email = usuario.getEmail_institucional();
                mensagemCampo = "Informe o e-mail institucional do professor.";
                break;

            case "FUNCIONARIO":
                email = usuario.getEmail_institucional();
                mensagemCampo = "Informe o e-mail institucional do funcionário.";
                break;

            case "VISITANTE":
                email = usuario.getEmail_contato();
                mensagemCampo = "Informe o e-mail de contato do visitante.";
                break;

            default:
                throw new IllegalArgumentException(
                        "Tipo de vínculo inválido."
                );
        }

        email = limparCampo(email);

        if (email == null) {
            throw new IllegalArgumentException(mensagemCampo);
        }

        email = email.toLowerCase(Locale.ROOT);

        if (email.length() > 150) {
            throw new IllegalArgumentException(
                    "O e-mail deve ter no máximo 150 caracteres."
            );
        }

        if (!email.matches(EMAIL_VALIDO)) {
            throw new IllegalArgumentException(
                    "Informe um endereço de e-mail válido."
            );
        }

        if ("ALUNO".equals(tipo)
                && !email.endsWith("@rede.ulbra.br")) {

            throw new IllegalArgumentException(
                    "Alunos devem utilizar um e-mail terminado em @rede.ulbra.br."
            );
        }

        if (("PROFESSOR".equals(tipo)
                || "FUNCIONARIO".equals(tipo))
                && !email.endsWith("@ulbra.br")) {

            throw new IllegalArgumentException(
                    "Professores e funcionários devem utilizar um e-mail terminado em @ulbra.br."
            );
        }

        // Visitantes podem utilizar qualquer domínio,
        // desde que o endereço tenha formato válido.

        if ("VISITANTE".equals(tipo)) {
            usuario.setEmail_contato(email);
        } else {
            usuario.setEmail_institucional(email);
        }
    }

    private void verificarDocumentoDuplicado(
            String cpfCgu,
            Long idAtual) {

        if (usuarioRepository.existePorCpfCgu(
                cpfCgu,
                idAtual
        )) {

            throw new IllegalArgumentException(
                    "CPF/CGU já cadastrado."
            );
        }
    }

    private String limparCampo(String valor) {

        if (valor == null || valor.isBlank()) {
            return null;
        }

        return valor.trim();
    }
}
