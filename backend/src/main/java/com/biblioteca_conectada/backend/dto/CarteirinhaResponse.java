package com.biblioteca_conectada.backend.dto;

public record CarteirinhaResponse(
    String nome,
    String cpfCgu,
    String tipoVinculo,
    String curso,
    String imagemCodigoBarras
) {
}