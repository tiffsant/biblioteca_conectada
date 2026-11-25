package com.biblioteca_conectada.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Column;

import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "OPERADOR")
public class Operador {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id_operador;

    @Column(nullable = false, length = 120)
    private String nome;

    @Column(nullable = false, unique = true, length = 60)
    private String usuario;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Column(nullable = false, length = 255)
    private String senha_hash;

    @Column(name = "status_operador", nullable = false, length = 10)
    private String status_operador = "Ativo";

    @Column(name = "perfil_acesso", nullable = false, length = 20)
    private String perfil_acesso = "OPERADOR";

    public Long getId_operador() {
        return id_operador;
    }

    public void setId_operador(Long id_operador) {
        this.id_operador = id_operador;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getUsuario() {
        return usuario;
    }

    public void setUsuario(String usuario) {
        this.usuario = usuario;
    }

    public String getSenha_hash() {
        return senha_hash;
    }

    public void setSenha_hash(String senha_hash) {
        this.senha_hash = senha_hash;
    }

    public String getStatus_operador() {
        return status_operador;
    }

    public void setStatus_operador(String status_operador) {
        this.status_operador = status_operador;
    }

    public String getPerfil_acesso() {
        return perfil_acesso;
    }

    public void setPerfil_acesso(String perfil_acesso) {
        this.perfil_acesso = perfil_acesso;
    }
}
