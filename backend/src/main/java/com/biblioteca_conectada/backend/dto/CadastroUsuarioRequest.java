package com.biblioteca_conectada.backend.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.Locale;

public class CadastroUsuarioRequest {

    @NotBlank(message = "Informe o nome completo.")
    @Size(max = 120)
    private String nome;

    @NotBlank(message = "Informe o CPF/CGU.")
    @Size(max = 20)
    private String cpf_cgu;

    @NotBlank(message = "Selecione o tipo de vínculo.")
    @Size(max = 40)
    @Pattern(
        regexp = "(?i)^(ALUNO|PROFESSOR|FUNCIONARIO|VISITANTE)$",
        message = "Selecione um tipo de vínculo válido."
    )
    private String tipo_vinculo;

    @Email(message = "Informe um e-mail institucional válido.")
    @Size(max = 150)
    private String email_institucional;

    @Email(message = "Informe um e-mail pessoal válido.")
    @Size(max = 150)
    private String email_contato;

    @Size(max = 120)
    private String curso;

    @AssertTrue(
        message = "Informe o curso para realizar o cadastro de aluno."
    )
    public boolean isCursoInformadoParaAluno() {

        if (tipo_vinculo == null) {
            return true;
        }

        if (isTipoVinculo("ALUNO")) {
            return curso != null && !curso.isBlank();
        }

        return true;
    }

    @AssertTrue(
        message = "Alunos devem informar um e-mail terminado em @rede.ulbra.br."
    )
    public boolean isEmailInstitucionalDoAlunoValido() {

        if (!isTipoVinculo("ALUNO")) {
            return true;
        }

        return possuiDominio(email_institucional, "@rede.ulbra.br");
    }

    @AssertTrue(
        message = "Professores e funcionários devem informar um e-mail terminado em @ulbra.br."
    )
    public boolean isEmailInstitucionalDosFuncionariosValido() {

        if (!isTipoVinculo("PROFESSOR")
                && !isTipoVinculo("FUNCIONARIO")) {
            return true;
        }

        return possuiDominio(email_institucional, "@ulbra.br");
    }

    @AssertTrue(
        message = "Informe um e-mail pessoal válido para o cadastro de visitante."
    )
    public boolean isEmailContatoDoVisitanteInformado() {

        if (!isTipoVinculo("VISITANTE")) {
            return true;
        }

        return email_contato != null && !email_contato.isBlank();
    }

    private boolean possuiDominio(String email, String dominio) {

        if (email == null || email.isBlank()) {
            return false;
        }

        return email.trim()
                .toLowerCase(Locale.ROOT)
                .endsWith(dominio);
    }

    private boolean isTipoVinculo(String tipo) {

        return tipo_vinculo != null
                && tipo_vinculo.trim().equalsIgnoreCase(tipo);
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
        this.tipo_vinculo = tipo_vinculo == null
                ? null
                : tipo_vinculo.trim();
    }

    public String getEmail_institucional() {
        return email_institucional;
    }

    public void setEmail_institucional(String email_institucional) {
        this.email_institucional = email_institucional == null
                ? null
                : email_institucional.trim();
    }

    public String getEmail_contato() {
        return email_contato;
    }

    public void setEmail_contato(String email_contato) {
        this.email_contato = email_contato == null
                ? null
                : email_contato.trim();
    }

    public String getCurso() {
        return curso;
    }

    public void setCurso(String curso) {
        this.curso = curso == null
                ? null
                : curso.trim();
    }
}
