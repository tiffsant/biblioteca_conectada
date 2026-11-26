package com.biblioteca_conectada.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Column;

@Entity
@Table(name = "usuario")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id_usuario;

    @Column(name = "nome", nullable = false, length = 120)
    private String nome;

    @Column(name = "cpf_cgu", nullable = false, unique = true, length = 20)
    private String cpf_cgu;

    @Column(name = "tipo_vinculo", nullable = false, length = 40)
    private String tipo_vinculo;

    @Column(name = "cod_barras", nullable = false, unique = true, length = 100)
    private String cod_barras;

    @Column(name = "email_institucional", length = 150)
    private String email_institucional;

    @Column(name = "email_contato", length = 150)
    private String email_contato;

    @Column(name = "curso", length = 120)
    private String curso;

    @Column(name = "comprovante_matricula_conferido")
    private Boolean comprovante_matricula_conferido;

    public Long getId_usuario() {
        return id_usuario;
    }

    public void setId_usuario(Long id_usuario) {
        this.id_usuario = id_usuario;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getCpf_cgu() {
        return cpf_cgu;
    }

    public void setCpf_cgu(String cpf_cgu) {
        this.cpf_cgu = cpf_cgu;
    }

    public String getTipo_vinculo() {
        return tipo_vinculo;
    }

    public void setTipo_vinculo(String tipo_vinculo) {
        this.tipo_vinculo = tipo_vinculo;
    }

    public String getCod_barras() {
        return cod_barras;
    }

    public void setCod_barras(String cod_barras) {
        this.cod_barras = cod_barras;
    }

    public String getEmail_institucional() {
        return email_institucional;
    }

    public void setEmail_institucional(String email_institucional) {
        this.email_institucional = email_institucional;
    }

    public String getEmail_contato() {
        return email_contato;
    }

    public void setEmail_contato(String email_contato) {
        this.email_contato = email_contato;
    }

    public String getCurso() {
        return curso;
    }

    public void setCurso(String curso) {
        this.curso = curso;
    }

    public Boolean getComprovante_matricula_conferido() {
        return comprovante_matricula_conferido;
    }

    public void setComprovante_matricula_conferido(Boolean comprovante_matricula_conferido) {
        this.comprovante_matricula_conferido = comprovante_matricula_conferido;
    }
}
