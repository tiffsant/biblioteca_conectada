package com.biblioteca_conectada.backend.controller;

import com.biblioteca_conectada.backend.entity.Chave;
import com.biblioteca_conectada.backend.service.ChaveService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.NoSuchElementException;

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

    // RF04: cadastra uma nova chave.
    @PostMapping
    public ResponseEntity<?> cadastrar(@RequestBody Chave chave) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(chaveService.salvar(chave));

        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(e.getMessage());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // RF04: atualiza os dados de uma chave existente.
    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(
            @PathVariable Long id,
            @RequestBody Chave dados) {

        try {
            return ResponseEntity.ok(chaveService.atualizar(id, dados));

        } catch (NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(e.getMessage());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }
}
