package com.biblioteca_conectada.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record OperadorPerfilResponse(
        @JsonProperty("id_operador")
        Long idOperador,
        String nome,
        String usuario,
        @JsonProperty("status_operador")
        String statusOperador,
        @JsonProperty("perfil_acesso")
        String perfilAcesso
) {}