package com.biblioteca_conectada.backend.controller;

import com.biblioteca_conectada.backend.entity.Operador;
import com.biblioteca_conectada.backend.service.OperadorService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/operadores")
public class OperadorController {

    private final OperadorService operadorService;

    public OperadorController(OperadorService operadorService) {
        this.operadorService = operadorService;
    }
    @GetMapping
    public List<Operador> listarTodos() {
        return operadorService.listarTodos();
    }
    @GetMapping("/{id}")
    public ResponseEntity<Operador> buscarPorId(@PathVariable Long id) {
        return operadorService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    @PostMapping
    public Operador cadastrar(@RequestBody Operador operador) {
        return operadorService.salvar(operador);
    }
}