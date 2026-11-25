package com.biblioteca_conectada.backend.controller;

import com.biblioteca_conectada.backend.entity.DocumentoUsuario;
import com.biblioteca_conectada.backend.service.DocumentoUsuarioService;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/documentos")
public class DocumentoUsuarioController {

    private final DocumentoUsuarioService documentoService;

    public DocumentoUsuarioController(
            DocumentoUsuarioService documentoService) {

        this.documentoService = documentoService;
    }

    /**
     * Lista somente metadados.
     * O caminho físico do arquivo nunca é enviado ao frontend.
     */
    @GetMapping
    public List<DocumentoUsuarioResponse> listarTodos() {

        return documentoService.listarTodos()
                .stream()
                .map(this::converterResposta)
                .toList();
    }

    /**
     * Retorna os documentos associados a um usuário,
     * do mais recente para o mais antigo.
     */
    @GetMapping("/usuario/{idUsuario}")
    public List<DocumentoUsuarioResponse> listarPorUsuario(
            @PathVariable Long idUsuario) {

        return documentoService.buscarPorUsuario(idUsuario)
                .stream()
                .map(this::converterResposta)
                .toList();
    }

    /**
     * Consulta os metadados de um documento específico.
     */
    @GetMapping("/{id}")
    public ResponseEntity<DocumentoUsuarioResponse> buscarPorId(
            @PathVariable Long id) {

        return documentoService.buscarPorId(id)
                .map(this::converterResposta)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Disponibiliza o conteúdo do comprovante para visualização.
     * A resposta não revela o caminho interno do armazenamento.
     */
    @GetMapping("/{id}/arquivo")
    public ResponseEntity<Resource> obterArquivo(
            @PathVariable Long id) {

        Optional<DocumentoUsuarioService.ArquivoDocumento> arquivoOptional =
                documentoService.buscarArquivo(id);

        if (arquivoOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        DocumentoUsuarioService.ArquivoDocumento arquivo =
                arquivoOptional.get();

        Resource recurso = new FileSystemResource(arquivo.caminho());

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(arquivo.contentType()))
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.inline()
                                .filename(
                                        arquivo.nomeArquivo(),
                                        StandardCharsets.UTF_8
                                )
                                .build()
                                .toString()
                )
                .cacheControl(CacheControl.noStore())
                .body(recurso);
    }

    private DocumentoUsuarioResponse converterResposta(
            DocumentoUsuario documento) {

        return new DocumentoUsuarioResponse(
                documento.getId_documento(),
                documento.getNome_arquivo()
        );
    }

    public record DocumentoUsuarioResponse(
            Long id_documento,
            String nome_arquivo
    ) {
    }
}