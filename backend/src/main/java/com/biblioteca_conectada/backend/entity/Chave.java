package com.biblioteca_conectada.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "CHAVE")
public class Chave {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id_chave;

    @Column(nullable = false, unique = true, length = 30)
    private String numero;

    @Column(nullable = false, unique = true, length = 50)
    private String identificacao_armario;

    @Column(name = "descricao_abertura", length = 120)
    private String descricao_abertura;

    @Column(nullable = false, length = 20)
    private String situacao = "Disponível";

    public Long getId_chave() {
        return id_chave;
    }

    public void setId_chave(Long id_chave) {
        this.id_chave = id_chave;
    }

    public String getNumero() {
        return numero;
    }

    public void setNumero(String numero) {
        this.numero = numero;
    }

    public String getIdentificacao_armario() {
        return identificacao_armario;
    }

    public void setIdentificacao_armario(String identificacao_armario) {
        this.identificacao_armario = identificacao_armario;
    }

    public String getDescricao_abertura() {
        return descricao_abertura;
    }

    public void setDescricao_abertura(String descricao_abertura) {
        this.descricao_abertura = descricao_abertura;
    }

    public String getSituacao() {
        return situacao;
    }

    public void setSituacao(String situacao) {
        this.situacao = situacao;
    }
}
