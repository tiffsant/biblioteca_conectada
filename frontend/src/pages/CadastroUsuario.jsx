import { useState } from 'react'
import {
  FileUp,
  ShieldCheck,
  GraduationCap,
  Presentation,
  BriefcaseBusiness,
  UserRound
} from 'lucide-react'

import Carteirinha from '../components/Carteirinha'
import { validarEmailUsuario } from '../utils/validarEmailUsuario'
import '../styles/cadastro.css'

const API_BASE = (
  import.meta.env.VITE_API_URL || 'http://localhost:8080'
).replace(/\/+$/, '')

const tiposVinculo = [
  {
    valor: 'ALUNO',
    nome: 'Aluno(a)',
    Icone: GraduationCap
  },
  {
    valor: 'PROFESSOR',
    nome: 'Professor(a)',
    Icone: Presentation
  },
  {
    valor: 'FUNCIONARIO',
    nome: 'Funcionário(a)',
    Icone: BriefcaseBusiness
  },
  {
    valor: 'VISITANTE',
    nome: 'Visitante',
    Icone: UserRound
  }
]

function CabecalhoMarca() {
  return (
    <header className="cadastro-cabecalho-marca">
      <div className="marca-biblioteca">
        <img
          src="/logo-biblioteca.png"
          alt="Logotipo da Biblioteca Conectada"
        />
      </div>
    </header>
  )
}

function CadastroUsuario() {
  const [formulario, setFormulario] = useState({
    nome: '',
    cpf_cgu: '',
    tipo_vinculo: '',
    email_institucional: '',
    email_contato: '',
    curso: ''
  })

  const [comprovante, setComprovante] = useState(null)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [carteirinha, setCarteirinha] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const aluno = formulario.tipo_vinculo === 'ALUNO'
  const visitante = formulario.tipo_vinculo === 'VISITANTE'

  const campoEmail = visitante
    ? 'email_contato'
    : 'email_institucional'

  const rotuloEmail = visitante
    ? 'E-mail pessoal'
    : 'E-mail institucional'

  const rotuloDocumento = visitante ? 'CPF' : 'CPF ou CGU'

  const exemploDocumento = visitante
    ? 'Digite seu CPF'
    : 'Digite seu CPF ou CGU'

  const orientacaoEmail = aluno
    ? 'Utilize seu e-mail institucional com domínio @rede.ulbra.br.'
    : formulario.tipo_vinculo === 'PROFESSOR' ||
        formulario.tipo_vinculo === 'FUNCIONARIO'
      ? 'Utilize seu e-mail institucional com domínio @ulbra.br.'
      : 'Informe seu endereço de e-mail para contato.'

  const exemploEmail = aluno
    ? 'nome@rede.ulbra.br'
    : formulario.tipo_vinculo === 'PROFESSOR' ||
        formulario.tipo_vinculo === 'FUNCIONARIO'
      ? 'nome@ulbra.br'
      : 'Digite seu e-mail de contato'

  function alterarCampo(evento) {
    const { name, value } = evento.target

    setFormulario(anterior => ({
      ...anterior,
      [name]: value
    }))
  }

  function alterarVinculo(valor) {
    setFormulario(anterior => {
      const quantidadeDigitos =
        String(anterior.cpf_cgu || '').replace(/\D/g, '').length

      const limparDocumento =
        valor === 'VISITANTE' && quantidadeDigitos !== 11

      return {
        ...anterior,
        tipo_vinculo: valor,
        cpf_cgu: limparDocumento ? '' : anterior.cpf_cgu,
        email_institucional: '',
        email_contato: '',
        curso: ''
      }
    })

    setComprovante(null)
    setErro('')
    setCarteirinha(null)
    setMensagem('')
  }

  function selecionarComprovante(evento) {
    const arquivo = evento.target.files?.[0] || null

    if (arquivo && arquivo.size > 5 * 1024 * 1024) {
      setErro('O comprovante deve ter no máximo 5 MB.')
      evento.target.value = ''
      setComprovante(null)
      return
    }

    setErro('')
    setComprovante(arquivo)
  }

  function validarEmail() {
    return validarEmailUsuario({
      tipo_vinculo: formulario.tipo_vinculo,
      email_institucional: formulario.email_institucional,
      email_contato: formulario.email_contato
    })
  }

  async function enviarCadastro(evento) {
    evento.preventDefault()

    setErro('')
    setMensagem('')

    const erroEmail = validarEmail()

    if (erroEmail) {
      setErro(erroEmail)
      return
    }

    if (aluno && !formulario.curso.trim()) {
      setErro('Informe o curso para continuar o cadastro.')
      return
    }

    setEnviando(true)

    try {
      const dados = new FormData()

      const formularioEnvio = {
        ...formulario,
        [campoEmail]: formulario[campoEmail].trim()
      }

      dados.append(
        'dados',
        new Blob(
          [JSON.stringify(formularioEnvio)],
          { type: 'application/json' }
        )
      )

      if (comprovante) {
        dados.append('comprovante', comprovante)
      }

      const resposta = await fetch(
        `${API_BASE}/api/usuarios`,
        {
          method: 'POST',
          body: dados
        }
      )

      const texto = await resposta.text()

      let resultado

      try {
        resultado = JSON.parse(texto)
      } catch {
        resultado = texto
      }

      if (!resposta.ok) {
        const mensagemErro =
          typeof resultado === 'string'
            ? resultado
            : resultado?.message ||
              resultado?.mensagem ||
              'Não foi possível concluir o cadastro.'

        throw new Error(mensagemErro)
      }

      setCarteirinha(resultado)
      setMensagem('Cadastro realizado com sucesso!')

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    } catch (erroCadastro) {
      setErro(
        erroCadastro.message ||
        'Não foi possível conectar ao servidor.'
      )
    } finally {
      setEnviando(false)
    }
  }

  function novoCadastro() {
    setFormulario({
      nome: '',
      cpf_cgu: '',
      tipo_vinculo: '',
      email_institucional: '',
      email_contato: '',
      curso: ''
    })

    setComprovante(null)
    setCarteirinha(null)
    setErro('')
    setMensagem('')
  }

  if (carteirinha) {
    return (
      <div className="cadastro-layout">
        <CabecalhoMarca />

        <main className="cadastro-area-principal">
          <div className="cadastro-container resultado-cadastro">
            <div className="resultado-mensagem" role="status">
              <ShieldCheck size={25} aria-hidden="true" />

              <div>
                <h2>Cadastro concluído!</h2>
                <p>{mensagem}</p>
              </div>
            </div>

            <Carteirinha dados={carteirinha} />

            <button
              type="button"
              className="botao-secundario"
              onClick={novoCadastro}
            >
              Realizar outro cadastro
            </button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="cadastro-layout">
      <CabecalhoMarca />

      <main className="cadastro-area-principal">
        <div className="cadastro-container">
          <header className="cadastro-introducao">
            <h2>Cadastro de Usuário</h2>

            <p>
              Preencha seus dados para realizar seu cadastro
              na biblioteca.
            </p>
          </header>

          <form
            className={`formulario-cadastro ${
              formulario.tipo_vinculo ? 'com-vinculo-selecionado' : ''
            }`}
            onSubmit={enviarCadastro}
          >
            {/* 1 - Tipo de vínculo */}

            <section className="secao-formulario">
              <h3>
                <span>1.</span> Tipo de Vínculo
              </h3>

              <p className="texto-auxiliar">
                Selecione seu tipo de vínculo com a instituição.
              </p>

              <fieldset className="seletor-vinculo">
                <legend className="texto-leitor">
                  Tipo de vínculo
                </legend>

                <div className="opcoes-vinculo">
                  {tiposVinculo.map(({ valor, nome, Icone }) => (
                    <label
                      key={valor}
                      className={`opcao-vinculo ${
                        formulario.tipo_vinculo === valor
                          ? 'selecionada'
                          : ''
                      }`}
                    >
                      <input
                        type="radio"
                        name="tipo_vinculo"
                        value={valor}
                        checked={formulario.tipo_vinculo === valor}
                        onChange={() => alterarVinculo(valor)}
                        required
                      />

                      <Icone
                        className="icone-vinculo"
                        size={22}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />

                      <span>{nome}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </section>

            {formulario.tipo_vinculo && (
              <>
                {/* 2 - Dados pessoais */}

                <section className="secao-formulario">
                  <h3>
                    <span>2.</span> Dados Pessoais
                  </h3>

                  <div className="grade-dados">
                    <div className="campo-grupo">
                      <label htmlFor="nome">
                        Nome Completo <span>*</span>
                      </label>

                      <input
                        id="nome"
                        name="nome"
                        type="text"
                        value={formulario.nome}
                        onChange={alterarCampo}
                        maxLength={120}
                        autoComplete="name"
                        placeholder="Digite seu nome completo"
                        required
                      />
                    </div>

                    <div className="campo-grupo">
                      <label htmlFor="cpf_cgu">
                        {rotuloDocumento} <span>*</span>
                      </label>

                      <input
                        id="cpf_cgu"
                        name="cpf_cgu"
                        type="text"
                        inputMode="numeric"
                        value={formulario.cpf_cgu}
                        onChange={alterarCampo}
                        maxLength={20}
                        placeholder={exemploDocumento}
                        required
                      />
                    </div>
                  </div>
                </section>

                {/* 3 - Dados complementares */}

                <section className="secao-formulario">
                  <h3>
                    <span>3.</span> Dados Complementares
                  </h3>

                  <div className="campo-grupo campo-email">
                    <label htmlFor="email">
                      {rotuloEmail} <span>*</span>
                    </label>

                    <small>{orientacaoEmail}</small>

                    <input
                      id="email"
                      name={campoEmail}
                      type="email"
                      value={formulario[campoEmail]}
                      onChange={alterarCampo}
                      maxLength={150}
                      autoComplete="email"
                      placeholder={exemploEmail}
                      required
                    />
                  </div>

                  {aluno && (
                    <div className="grade-complementar">
                      <div className="campo-grupo">
                        <label htmlFor="curso">
                          Curso <span>*</span>
                        </label>

                        <small>
                          Informe seu curso na instituição.
                        </small>

                        <input
                          id="curso"
                          name="curso"
                          type="text"
                          value={formulario.curso}
                          onChange={alterarCampo}
                          maxLength={120}
                          placeholder="Informe seu curso"
                          required
                        />
                      </div>

                      <div className="campo-grupo">
                        <label htmlFor="comprovante">
                          Comprovante de matrícula
                        </label>

                        <small>
                          Anexe o documento para comprovar seu vínculo.
                        </small>

                        <div className="upload-area">
                          <FileUp size={28} aria-hidden="true" />

                          <input
                            id="comprovante"
                            className="input-arquivo"
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={selecionarComprovante}
                          />

                          <label
                            htmlFor="comprovante"
                            className="botao-arquivo"
                          >
                            Selecionar arquivo
                          </label>

                          <span>PDF ou imagem</span>

                          <small>Somente para alunos</small>

                          {comprovante && (
                            <p className="arquivo-selecionado">
                              {comprovante.name}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </section>

                {/* 4 - Finalização */}

                <section className="secao-finalizacao">
                  <h3>
                    <span>4.</span> Finalizar cadastro
                  </h3>

                  <p className="texto-auxiliar">
                    Confira os dados antes de enviar o formulário.
                  </p>

                  {erro && (
                    <div className="mensagem-erro" role="alert">
                      {erro}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="botao-cadastro"
                    disabled={enviando}
                  >
                    {enviando
                      ? 'Enviando cadastro...'
                      : 'Enviar Cadastro'}
                  </button>

                  <p className="mensagem-final">
                    <ShieldCheck size={16} aria-hidden="true" />
                    Após a conclusão do cadastro, sua carteirinha
                    digital será disponibilizada.
                  </p>
                </section>
              </>
            )}

            {erro && !formulario.tipo_vinculo && (
              <div className="mensagem-erro" role="alert">
                {erro}
              </div>
            )}
          </form>

          <footer className="cadastro-rodape">
            Sistema Integrado de Biblioteca — CEULP/ULBRA
          </footer>
        </div>
      </main>
    </div>
  )
}

export default CadastroUsuario
