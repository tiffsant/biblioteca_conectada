package com.biblioteca_conectada.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "DOCUMENTO_USUARIO")
public class DocumentoUsuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id_documento;

    @Column(name = "id_usuario", nullable = false)
    private Long id_usuario;

    @Column(name = "nome_arquivo", nullable = false, length = 255)
    private String nome_arquivo;

    @Column(name = "caminho_arquivo", nullable = false, length = 500)
    private String caminho_arquivo;

    public Long getId_documento() {
        return id_documento;
    }

    public void setId_documento(Long id_documento) {
        this.id_documento = id_documento;
    }

    public Long getId_usuario() {
        return id_usuario;
    }

    public void setId_usuario(Long id_usuario) {
        this.id_usuario = id_usuario;
    }

    public String getNome_arquivo() {
        return nome_arquivo;
    }

    public void setNome_arquivo(String nome_arquivo) {
        this.nome_arquivo = nome_arquivo;
    }

    public String getCaminho_arquivo() {
        return caminho_arquivo;
    }

    public void setCaminho_arquivo(String caminho_arquivo) {
        this.caminho_arquivo = caminho_arquivo;
    }
}
