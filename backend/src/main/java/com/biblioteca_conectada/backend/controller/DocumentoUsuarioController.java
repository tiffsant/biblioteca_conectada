package com.biblioteca_conectada.backend.controller;

import com.biblioteca_conectada.backend.entity.DocumentoUsuario;
import com.biblioteca_conectada.backend.service.DocumentoUsuarioService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/documentos")
public class DocumentoUsuarioController {

    private final DocumentoUsuarioService documentoService;

    public DocumentoUsuarioController(DocumentoUsuarioService documentoService) {
        this.documentoService = documentoService;
    }
    @GetMapping
    public List<DocumentoUsuario> listarTodos() {
        return documentoService.listarTodos();
    }
    @GetMapping("/{id}")
    public ResponseEntity<DocumentoUsuario> buscarPorId(@PathVariable Long id) {
        return documentoService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    @PostMapping
    public DocumentoUsuario cadastrar(@RequestBody DocumentoUsuario documento) {
        return documentoService.salvar(documento);
    }
}