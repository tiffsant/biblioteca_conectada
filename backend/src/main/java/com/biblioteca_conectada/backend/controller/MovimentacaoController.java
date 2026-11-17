package com.biblioteca_conectada.backend.controller;

import com.biblioteca_conectada.backend.entity.Movimentacao;
import com.biblioteca_conectada.backend.service.MovimentacaoService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/movimentacoes")
public class MovimentacaoController {

    private final MovimentacaoService movimentacaoService;

    public MovimentacaoController(MovimentacaoService movimentacaoService) {
        this.movimentacaoService = movimentacaoService;
    }
    @GetMapping
    public List<Movimentacao> listarTodas() {
        return movimentacaoService.listarTodas();
    }
    @GetMapping("/{id}")
    public ResponseEntity<Movimentacao> buscarPorId(@PathVariable Long id) {
        return movimentacaoService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    @PostMapping
    public Movimentacao cadastrar(@RequestBody Movimentacao movimentacao) {
        return movimentacaoService.salvar(movimentacao);
    }
    @PutMapping("/{id}/devolucao")
    public Movimentacao devolver(
            @PathVariable Long id,
            @RequestParam Long idOperadorDevo) {

        return movimentacaoService.devolver(id, idOperadorDevo);
    }
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> tratarErro(IllegalArgumentException erro) {
        return ResponseEntity.badRequest().body(erro.getMessage());
    }
}