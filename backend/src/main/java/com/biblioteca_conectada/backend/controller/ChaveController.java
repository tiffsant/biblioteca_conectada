package com.biblioteca_conectada.backend.controller;

import com.biblioteca_conectada.backend.entity.Chave;
import com.biblioteca_conectada.backend.service.ChaveService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chaves")
public class ChaveController {

    private final ChaveService chaveService;

    public ChaveController(ChaveService chaveService) {
        this.chaveService = chaveService;
    }
    @GetMapping
    public List<Chave> listarTodas() {
        return chaveService.listarTodas();
    }
    @GetMapping("/{id}")
    public ResponseEntity<Chave> buscarPorId(@PathVariable Long id) {
        return chaveService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    @PostMapping
    public Chave cadastrar(@RequestBody Chave chave) {
        return chaveService.salvar(chave);
    }
    @PutMapping("/{id}")
    public ResponseEntity<Chave> atualizar(
            @PathVariable Long id,
            @RequestBody Chave dados) {
        try {
            return ResponseEntity.ok(chaveService.atualizar(id, dados));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
}