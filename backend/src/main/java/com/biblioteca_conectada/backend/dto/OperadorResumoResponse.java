package com.biblioteca_conectada.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record OperadorResumoResponse(
        @JsonProperty("id_operador")
        Long idOperador,
        String nome
) {}