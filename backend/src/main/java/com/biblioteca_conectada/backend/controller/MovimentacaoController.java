package com.biblioteca_conectada.backend.controller;

import com.biblioteca_conectada.backend.entity.Movimentacao;
import com.biblioteca_conectada.backend.entity.Operador;
import com.biblioteca_conectada.backend.repository.OperadorRepository;
import com.biblioteca_conectada.backend.service.MovimentacaoService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/movimentacoes")
public class MovimentacaoController {

    private final MovimentacaoService movimentacaoService;
    private final OperadorRepository operadorRepository;

    public MovimentacaoController(
            MovimentacaoService movimentacaoService,
            OperadorRepository operadorRepository) {

        this.movimentacaoService = movimentacaoService;
        this.operadorRepository = operadorRepository;
    }

    @GetMapping
    public List<Movimentacao> listarTodas() {
        return movimentacaoService.listarTodas();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Movimentacao> buscarPorId(
            @PathVariable Long id) {

        return movimentacaoService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Movimentacao> cadastrar(
            @RequestBody Movimentacao movimentacao,
            Authentication authentication) {

        Long idOperador = obterOperadorAutenticado(authentication);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(movimentacaoService.salvar(movimentacao, idOperador));
    }

    @PutMapping("/{id}/devolucao")
    public ResponseEntity<Movimentacao> devolver(
            @PathVariable Long id,
            Authentication authentication) {

        Long idOperador = obterOperadorAutenticado(authentication);

        return ResponseEntity.ok(
                movimentacaoService.devolver(id, idOperador)
        );
    }

    private Long obterOperadorAutenticado(
            Authentication authentication) {

        if (authentication == null
                || authentication.getName() == null
                || authentication.getName().isBlank()) {

            throw new AccessDeniedException(
                    "Operador não autenticado."
            );
        }

        Operador operador = operadorRepository
                .findByUsuario(authentication.getName())
                .orElseThrow(() -> new AccessDeniedException(
                        "O operador autenticado não foi encontrado."
                ));

        return operador.getId_operador();
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> tratarErro(
            IllegalArgumentException erro) {

        return ResponseEntity.badRequest()
                .body(erro.getMessage());
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<String> tratarConflito(
            IllegalStateException erro) {

        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(erro.getMessage());
    }

    @ExceptionHandler(java.util.NoSuchElementException.class)
    public ResponseEntity<String> tratarNaoEncontrado(
            java.util.NoSuchElementException erro) {

        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(erro.getMessage());
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<String> tratarAcessoNegado(
            AccessDeniedException erro) {

        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(erro.getMessage());
    }
}
