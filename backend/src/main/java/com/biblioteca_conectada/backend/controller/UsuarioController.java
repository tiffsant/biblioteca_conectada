package com.biblioteca_conectada.backend.controller;

import com.biblioteca_conectada.backend.dto.CadastroUsuarioRequest;
import com.biblioteca_conectada.backend.dto.CarteirinhaResponse;
import com.biblioteca_conectada.backend.entity.Usuario;
import com.biblioteca_conectada.backend.service.CodigoBarrasService;
import com.biblioteca_conectada.backend.service.DocumentoUsuarioService;
import com.biblioteca_conectada.backend.service.UsuarioService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Base64;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;
    private final CodigoBarrasService codigoBarrasService;
    private final DocumentoUsuarioService documentoUsuarioService;

    public UsuarioController(
            UsuarioService usuarioService,
            CodigoBarrasService codigoBarrasService,
            DocumentoUsuarioService documentoUsuarioService) {

        this.usuarioService = usuarioService;
        this.codigoBarrasService = codigoBarrasService;
        this.documentoUsuarioService = documentoUsuarioService;
    }

    @GetMapping
    public List<Usuario> listarTodos() {
        return usuarioService.listarTodos();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Usuario> buscarPorId(@PathVariable Long id) {

        Optional<Usuario> usuario = usuarioService.buscarPorId(id);

        return usuario.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Consulta a imagem PNG do código de barras original do usuário.
    @GetMapping(
            value = "/{id}/codigo-barras/imagem",
            produces = MediaType.IMAGE_PNG_VALUE
    )
    public ResponseEntity<byte[]> obterImagemCodigoBarras(
            @PathVariable Long id) {

        Optional<Usuario> usuarioOptional =
                usuarioService.buscarPorId(id);

        if (usuarioOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Usuario usuario = usuarioOptional.get();

        if (usuario.getCod_barras() == null
                || usuario.getCod_barras().isBlank()) {
            return ResponseEntity.notFound().build();
        }

        byte[] imagem = codigoBarrasService.gerarImagemPng(
                usuario.getCod_barras()
        );

        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .body(imagem);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Transactional
    public ResponseEntity<CarteirinhaResponse> cadastrar(
            @Valid @RequestPart("dados") CadastroUsuarioRequest dados,
            @RequestPart(value = "comprovante", required = false)
            MultipartFile comprovante) {

        boolean enviouComprovante =
                comprovante != null && !comprovante.isEmpty();

        boolean aluno =
                "ALUNO".equalsIgnoreCase(dados.getTipo_vinculo().trim());

        if (enviouComprovante && !aluno) {
            throw new IllegalArgumentException(
                    "O comprovante de matrícula é destinado aos alunos."
            );
        }

        Usuario usuario = new Usuario();

        usuario.setNome(dados.getNome().trim());
        usuario.setCpf_cgu(dados.getCpf_cgu().trim());
        usuario.setTipo_vinculo(dados.getTipo_vinculo().trim());

        usuario.setEmail_institucional(
                limparCampo(dados.getEmail_institucional())
        );

        usuario.setEmail_contato(
                limparCampo(dados.getEmail_contato())
        );

        usuario.setCurso(
                limparCampo(dados.getCurso())
        );

        if (enviouComprovante) {
            usuario.setComprovante_matricula_conferido(false);
        }

        Usuario usuarioSalvo = usuarioService.salvar(usuario);

        if (enviouComprovante) {
            documentoUsuarioService.salvar(
                    usuarioSalvo.getId_usuario(),
                    comprovante
            );
        }

        byte[] imagem = codigoBarrasService.gerarImagemPng(
                usuarioSalvo.getCod_barras()
        );

        String imagemBase64 = Base64.getEncoder()
                .encodeToString(imagem);

        CarteirinhaResponse carteirinha = new CarteirinhaResponse(
                usuarioSalvo.getNome(),
                usuarioSalvo.getCpf_cgu(),
                usuarioSalvo.getTipo_vinculo(),
                usuarioSalvo.getCurso(),
                imagemBase64
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(carteirinha);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Usuario> atualizar(
            @PathVariable Long id,
            @RequestBody Usuario usuario) {

        Usuario atualizado = usuarioService.atualizar(id, usuario);

        return ResponseEntity.ok(atualizado);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> tratarErroDeCadastro(
            IllegalArgumentException erro) {

        return ResponseEntity
                .badRequest()
                .body(erro.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<String> tratarErroDeValidacao(
            MethodArgumentNotValidException erro) {

        String mensagem = erro.getBindingResult()
                .getFieldErrors()
                .stream()
                .findFirst()
                .map(campo -> campo.getDefaultMessage())
                .orElse("Verifique os dados informados.");

        return ResponseEntity
                .badRequest()
                .body(mensagem);
    }

    @ExceptionHandler(NoSuchElementException.class)
    public ResponseEntity<String> tratarUsuarioNaoEncontrado(
            NoSuchElementException erro) {

        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body("Usuário não encontrado.");
    }

    private String limparCampo(String valor) {

        if (valor == null || valor.isBlank()) {
            return null;
        }

        return valor.trim();
    }
}