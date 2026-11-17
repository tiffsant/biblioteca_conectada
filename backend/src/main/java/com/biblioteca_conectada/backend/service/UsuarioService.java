package com.biblioteca_conectada.backend.service;

import com.biblioteca_conectada.backend.entity.Usuario;
import com.biblioteca_conectada.backend.repository.UsuarioRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;

    public UsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    public Optional<Usuario> buscarPorId(Long id) {
        return usuarioRepository.findById(id);
    }

    public Usuario salvar(Usuario usuario) {
        boolean cpfJaCadastrado =
                usuarioRepository.existePorCpfCgu(usuario.getCpf_cgu());

        if (cpfJaCadastrado) {
            throw new IllegalArgumentException("CPF/CGU já cadastrado.");
        }

        return usuarioRepository.save(usuario);
    }

    public Usuario atualizar(Long id, Usuario dados) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Usuário não encontrado."));

        boolean cpfEmUso =
                usuarioRepository.existePorCpfCgu(dados.getCpf_cgu());

        if (cpfEmUso && !usuario.getCpf_cgu().equals(dados.getCpf_cgu())) {
            throw new IllegalArgumentException("CPF/CGU já cadastrado.");
        }

        usuario.setNome(dados.getNome());
        usuario.setCpf_cgu(dados.getCpf_cgu());
        usuario.setTipo_vinculo(dados.getTipo_vinculo());
        usuario.setCod_barras(dados.getCod_barras());
        usuario.setEmail_institucional(dados.getEmail_institucional());
        usuario.setEmail_contato(dados.getEmail_contato());
        usuario.setCurso(dados.getCurso());
        usuario.setComprovante_matricula_conferido(
                dados.getComprovante_matricula_conferido());

        return usuarioRepository.save(usuario);
    }
}

