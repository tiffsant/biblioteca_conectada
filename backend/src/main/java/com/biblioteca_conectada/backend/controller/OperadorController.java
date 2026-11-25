package com.biblioteca_conectada.backend.controller;

import com.biblioteca_conectada.backend.dto.OperadorPerfilResponse;
import com.biblioteca_conectada.backend.dto.OperadorResumoResponse;
import com.biblioteca_conectada.backend.entity.Operador;
import com.biblioteca_conectada.backend.service.OperadorService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/operadores")
public class OperadorController {

    private final OperadorService operadorService;

    public OperadorController(OperadorService operadorService) {
        this.operadorService = operadorService;
    }

    // Dados do operador autenticado (RF09).
    @GetMapping("/me")
    public ResponseEntity<OperadorPerfilResponse> buscarPerfil(
            Authentication authentication) {

        Optional<Operador> operador =
                operadorService.buscarPorUsuario(authentication.getName());

        return operador
                .map(dados -> ResponseEntity.ok(
                        new OperadorPerfilResponse(
                                dados.getId_operador(),
                                dados.getNome(),
                                dados.getUsuario(),
                                dados.getStatus_operador(),
                                dados.getPerfil_acesso()
                        )
                ))
                .orElse(ResponseEntity.notFound().build());
    }

    // Identifica os responsáveis pelas movimentações e consultas (RF08, RF11 e RF12).
    @GetMapping("/resumo")
    public List<OperadorResumoResponse> listarResumo() {

        return operadorService.listarTodos()
                .stream()
                .map(operador -> new OperadorResumoResponse(
                        operador.getId_operador(),
                        operador.getNome()
                ))
                .toList();
    }

    // Administração de contas restrita à Coordenação (RNF03).
    @GetMapping
    public List<Operador> listarTodos() {
        return operadorService.listarTodos();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Operador> buscarPorId(
            @PathVariable Long id) {

        return operadorService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Operador cadastrar(@RequestBody Operador operador) {
        return operadorService.salvar(operador);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Operador> alterarStatus(
            @PathVariable Long id,
            @RequestParam String status,
            Authentication authentication) {

        Operador atualizado = operadorService.alterarStatus(
                id,
                status,
                authentication.getName()
        );

        return ResponseEntity.ok(atualizado);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> tratarErro(
            IllegalArgumentException erro) {

        return ResponseEntity
                .badRequest()
                .body(erro.getMessage());
    }
}
