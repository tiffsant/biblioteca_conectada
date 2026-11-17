package com.biblioteca_conectada.backend.service;

import com.biblioteca_conectada.backend.entity.DocumentoUsuario;
import com.biblioteca_conectada.backend.repository.DocumentoUsuarioRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class DocumentoUsuarioService {

    private final DocumentoUsuarioRepository documentoRepository;

    public DocumentoUsuarioService(DocumentoUsuarioRepository documentoRepository) {
        this.documentoRepository = documentoRepository;
    }

    public List<DocumentoUsuario> listarTodos() {
        return documentoRepository.findAll();
    }

    public Optional<DocumentoUsuario> buscarPorId(Long id) {
        return documentoRepository.findById(id);
    }

    public DocumentoUsuario salvar(DocumentoUsuario documento) {
        return documentoRepository.save(documento);
    }
}