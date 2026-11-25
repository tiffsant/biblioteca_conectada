package com.biblioteca_conectada.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "MOVIMENTACAO")
public class Movimentacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id_movimentacao;

    @Column(nullable = false)
    private Long id_usuario;

    @Column(nullable = false)
    private Long id_chave;

    @Column(nullable = false)
    private Long id_operador_emp;

    private Long id_operador_devo;

    @Column(name = "data_emp", nullable = false)
    private LocalDate data_emp;

    @Column(nullable = false)
    private LocalTime hora_entrada;

    private LocalDate data_devolucao;

    private LocalTime hora_saida;

    @Column(name = "devolucao_atrasada", nullable = false)
    private boolean devolucao_atrasada = false;

    public Long getId_movimentacao() {
        return id_movimentacao;
    }

    public void setId_movimentacao(Long id_movimentacao) {
        this.id_movimentacao = id_movimentacao;
    }

    public Long getId_usuario() {
        return id_usuario;
    }

    public void setId_usuario(Long id_usuario) {
        this.id_usuario = id_usuario;
    }

    public Long getId_chave() {
        return id_chave;
    }

    public void setId_chave(Long id_chave) {
        this.id_chave = id_chave;
    }

    public Long getId_operador_emp() {
        return id_operador_emp;
    }

    public void setId_operador_emp(Long id_operador_emp) {
        this.id_operador_emp = id_operador_emp;
    }

    public Long getId_operador_devo() {
        return id_operador_devo;
    }

    public void setId_operador_devo(Long id_operador_devo) {
        this.id_operador_devo = id_operador_devo;
    }

    public LocalDate getData_emp() {
        return data_emp;
    }

    public void setData_emp(LocalDate data_emp) {
        this.data_emp = data_emp;
    }

    public LocalTime getHora_entrada() {
        return hora_entrada;
    }

    public void setHora_entrada(LocalTime hora_entrada) {
        this.hora_entrada = hora_entrada;
    }

    public LocalDate getData_devolucao() {
        return data_devolucao;
    }

    public void setData_devolucao(LocalDate data_devolucao) {
        this.data_devolucao = data_devolucao;
    }

    public LocalTime getHora_saida() {
        return hora_saida;
    }

    public void setHora_saida(LocalTime hora_saida) {
        this.hora_saida = hora_saida;
    }

    public boolean isDevolucao_atrasada() {
        return devolucao_atrasada;
    }

    public void setDevolucao_atrasada(boolean devolucao_atrasada) {
        this.devolucao_atrasada = devolucao_atrasada;
    }
}
