package com.biblioteca_conectada.backend.service;

import com.biblioteca_conectada.backend.repository.UsuarioRepository;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.MultiFormatWriter;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;

import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigInteger;

@Service
public class CodigoBarrasService {

    private final UsuarioRepository usuarioRepository;

    private static final BigInteger CODIGO_INICIAL =
            new BigInteger("130000000001");

    private static final int TAMANHO_CODIGO = 12;

    public CodigoBarrasService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    // RF02 e RF03: gera um código numérico exclusivo para cada usuário.
    public String gerarCodigoUnico() {

        for (int tentativa = 0; tentativa < 20; tentativa++) {

            String maiorCodigo =
                    usuarioRepository.buscarMaiorCodigoBarrasNumerico();

            BigInteger proximoNumero;

            if (maiorCodigo == null || maiorCodigo.isBlank()) {
                proximoNumero = CODIGO_INICIAL;
            } else {
                proximoNumero = new BigInteger(maiorCodigo)
                        .add(BigInteger.ONE);

                if (proximoNumero.compareTo(CODIGO_INICIAL) < 0) {
                    proximoNumero = CODIGO_INICIAL;
                }
            }

            String codigo = formatarCodigo(proximoNumero);

            if (!usuarioRepository.existePorCodBarras(codigo)) {
                return codigo;
            }
        }

        throw new IllegalStateException(
                "Não foi possível gerar um código de barras exclusivo."
        );
    }

    private String formatarCodigo(BigInteger numero) {

        String codigo = numero.toString();

        if (codigo.length() < TAMANHO_CODIGO) {
            codigo = "0".repeat(TAMANHO_CODIGO - codigo.length()) + codigo;
        }

        return codigo;
    }

    public byte[] gerarImagemPng(String codigo) {

        if (codigo == null || codigo.isBlank()) {
            throw new IllegalArgumentException(
                    "Código de barras não informado."
            );
        }

        try {
            BitMatrix matriz = new MultiFormatWriter().encode(
                    codigo,
                    BarcodeFormat.CODE_128,
                    620,
                    130
            );

            ByteArrayOutputStream saida = new ByteArrayOutputStream();

            MatrixToImageWriter.writeToStream(
                    matriz,
                    "PNG",
                    saida
            );

            return saida.toByteArray();

        } catch (WriterException | IOException erro) {
            throw new IllegalStateException(
                    "Não foi possível gerar o código de barras.",
                    erro
            );
        }
    }
}
