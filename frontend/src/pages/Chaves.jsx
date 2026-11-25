import { useEffect, useState } from 'react'
import {
  KeyRound,
  Search,
  Pencil,
  X,
  Save,
  RefreshCw,
  Layers,
  CheckCircle2,
  Clock3,
  AlertTriangle
} from 'lucide-react'

import '../styles/chaves.css'

const API_BASE = (
  import.meta.env.VITE_API_URL || 'http://localhost:8080'
).replace(/\/+$/, '')

const API = `${API_BASE}/api/chaves`
const API_MOVIMENTACOES = `${API_BASE}/api/movimentacoes`

const formularioInicial = {
  numero: '',
  identificacao_armario: '',
  descricao_abertura: ''
}

function Chaves({ autorizacao }) {
  const [chaves, setChaves] = useState([])
  const [movimentacoes, setMovimentacoes] = useState([])
  const [chavesCarregadas, setChavesCarregadas] = useState(false)
  const [movimentacoesCarregadas, setMovimentacoesCarregadas] = useState(false)

  const [busca, setBusca] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [erroConsulta, setErroConsulta] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [editando, setEditando] = useState(null)
  const [formulario, setFormulario] = useState(formularioInicial)

  function normalizarSituacao(situacao = '') {
    return String(situacao)
      .toLocaleLowerCase('pt-BR')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[_-]+/g, ' ')
      .trim()
  }

  function normalizarLista(dados, recurso) {
    if (Array.isArray(dados)) {
      return dados
    }

    const listasPossiveis = [
      dados?.content,
      dados?.data,
      dados?.dados,
      dados?.registros,
      dados?.chaves,
      dados?.movimentacoes
    ]

    const lista = listasPossiveis.find(Array.isArray)

    if (lista) {
      return lista
    }

    throw new Error(
      `O servidor retornou uma resposta inválida para ${recurso}.`
    )
  }

  async function consultarLista(url, recurso, sinal) {
    const resposta = await fetch(url, {
      headers: {
        Authorization: autorizacao
      },
      signal: sinal
    })

    if (resposta.status === 401 || resposta.status === 403) {
      throw new Error(
        'Sua sessão não está autorizada. Entre novamente no sistema.'
      )
    }

    if (!resposta.ok) {
      throw new Error(
        `Não foi possível consultar ${recurso}.`
      )
    }

    const dados = await resposta.json()

    return normalizarLista(dados, recurso)
  }

  function mensagemFalhaConsulta(falha, recurso) {
    if (falha instanceof TypeError) {
      return 'Não foi possível conectar ao servidor. Verifique se o backend está em execução.'
    }

    return (
      falha?.message ||
      `Não foi possível carregar ${recurso}.`
    )
  }

  async function carregarDados(sinal) {
    setCarregando(true)
    setErroConsulta('')
    setChavesCarregadas(false)
    setMovimentacoesCarregadas(false)

    try {
      const resultados = await Promise.allSettled([
        consultarLista(API, 'as chaves', sinal),
        consultarLista(API_MOVIMENTACOES, 'as movimentações', sinal)
      ])

      if (sinal?.aborted) {
        return false
      }

      const resultadoChaves = resultados[0]
      const resultadoMovimentacoes = resultados[1]
      const falhas = []

      if (resultadoChaves.status === 'fulfilled') {
        setChaves(resultadoChaves.value)
        setChavesCarregadas(true)
      } else {
        setChaves([])
        falhas.push(
          mensagemFalhaConsulta(
            resultadoChaves.reason,
            'as chaves'
          )
        )
      }

      if (resultadoMovimentacoes.status === 'fulfilled') {
        setMovimentacoes(resultadoMovimentacoes.value)
        setMovimentacoesCarregadas(true)
      } else {
        setMovimentacoes([])
        falhas.push(
          mensagemFalhaConsulta(
            resultadoMovimentacoes.reason,
            'as movimentações'
          )
        )
      }

      setErroConsulta([...new Set(falhas)].join(' '))

      return (
        resultadoChaves.status === 'fulfilled' &&
        resultadoMovimentacoes.status === 'fulfilled'
      )
    } finally {
      if (!sinal?.aborted) {
        setCarregando(false)
      }
    }
  }

  useEffect(() => {
    const controlador = new AbortController()

    carregarDados(controlador.signal)

    return () => controlador.abort()

    // A consulta é refeita quando a autorização muda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autorizacao])

  function atualizarCampo(evento) {
    const { name, value } = evento.target

    setFormulario(atual => ({
      ...atual,
      [name]: value
    }))
  }

  function limparFormulario() {
    setFormulario(formularioInicial)
    setEditando(null)
    setErro('')
    setMensagem('')
  }

  function iniciarEdicao(chave) {
    setEditando(chave.id_chave)

    setFormulario({
      numero: chave.numero || '',
      identificacao_armario: chave.identificacao_armario || '',
      descricao_abertura: chave.descricao_abertura || ''
    })

    setErro('')
    setMensagem('')
  }

  function obterIdChave(chave = {}) {
    const id =
      chave.id_chave ??
      chave.idChave ??
      chave.id

    return id === null || id === undefined
      ? ''
      : String(id).trim()
  }

  function obterIdChaveMovimentacao(movimentacao = {}) {
    const id =
      movimentacao.id_chave ??
      movimentacao.idChave ??
      movimentacao.id_chave_emp ??
      movimentacao.idChaveEmp ??
      movimentacao.id_chave_emprestimo ??
      movimentacao.idChaveEmprestimo ??
      movimentacao.chave?.id_chave ??
      movimentacao.chave?.idChave ??
      movimentacao.chave?.id

    return id === null || id === undefined
      ? ''
      : String(id).trim()
  }

  function obterDataDevolucao(movimentacao = {}) {
    return (
      movimentacao.data_devolucao ??
      movimentacao.dataDevolucao ??
      movimentacao.data_hora_devolucao ??
      movimentacao.dataHoraDevolucao ??
      movimentacao.data_devolucao_emp ??
      movimentacao.dataDevolucaoEmp ??
      ''
    )
  }

  function possuiDataDevolucao(movimentacao) {
    const data = obterDataDevolucao(movimentacao)

    return (
      data !== null &&
      data !== undefined &&
      String(data).trim() !== ''
    )
  }

  // RF04: cadastra ou atualiza os dados da chave.
  // A situação operacional é controlada pelas movimentações.
  async function salvarChave(evento) {
    evento.preventDefault()

    setErro('')
    setMensagem('')

    const numero = formulario.numero.trim()

    const identificacaoArmario =
      formulario.identificacao_armario.trim()

    const descricaoAbertura =
      formulario.descricao_abertura.trim()

    if (!numero || !identificacaoArmario) {
      setErro(
        'Preencha o número da chave e a identificação do armário.'
      )
      return
    }

    if (!descricaoAbertura) {
      setErro('Informe o que a chave abre.')
      return
    }

    if (descricaoAbertura.length > 120) {
      setErro(
        'A descrição do que a chave abre deve ter no máximo 120 caracteres.'
      )
      return
    }

    setSalvando(true)

    try {
      const resposta = await fetch(
        editando !== null ? `${API}/${editando}` : API,
        {
          method: editando !== null ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: autorizacao
          },
          body: JSON.stringify({
            numero,
            identificacao_armario: identificacaoArmario,
            descricao_abertura: descricaoAbertura,
            ...(editando === null
              ? { situacao: 'Disponível' }
              : {})
          })
        }
      )

      if (resposta.status === 401 || resposta.status === 403) {
        throw new Error(
          'Sua sessão não tem autorização para esta operação.'
        )
      }

      if (resposta.status === 409) {
        throw new Error(
          'Já existe uma chave cadastrada com esses dados.'
        )
      }

      if (resposta.status === 400 || resposta.status === 422) {
        throw new Error(
          'Os dados informados são inválidos. Confira o número, a identificação e a descrição da chave.'
        )
      }

      if (!resposta.ok) {
        throw new Error(
          'Não foi possível salvar a chave. Verifique os dados e tente novamente.'
        )
      }

      const estavaEditando = editando !== null
      const atualizouLista = await carregarDados()

      setFormulario(formularioInicial)
      setEditando(null)

      if (atualizouLista) {
        setMensagem(
          estavaEditando
            ? 'Dados da chave atualizados.'
            : 'Chave cadastrada com sucesso.'
        )
      } else {
        setMensagem(
          'A operação foi enviada, mas não foi possível atualizar todas as informações. Use o botão Atualizar para conferir.'
        )
      }
    } catch (erroSalvamento) {
      if (erroSalvamento instanceof TypeError) {
        setErro(
          'Não foi possível conectar ao servidor. Verifique se o backend está em execução.'
        )
      } else {
        setErro(
          erroSalvamento.message || 'Erro ao salvar a chave.'
        )
      }
    } finally {
      setSalvando(false)
    }
  }

  const termoBusca = busca.toLocaleLowerCase('pt-BR')

  const chavesFiltradas = chaves.filter(chave => {
    return (
      String(chave.numero || '')
        .toLocaleLowerCase('pt-BR')
        .includes(termoBusca) ||

      String(chave.identificacao_armario || '')
        .toLocaleLowerCase('pt-BR')
        .includes(termoBusca) ||

      String(chave.descricao_abertura || '')
        .toLocaleLowerCase('pt-BR')
        .includes(termoBusca) ||

      String(chave.situacao || '')
        .toLocaleLowerCase('pt-BR')
        .includes(termoBusca)
    )
  })

  function classeSituacao(situacao) {
    const valor = normalizarSituacao(situacao)

    if (valor === 'disponivel') return 'disponivel'
    if (valor === 'emprestada') return 'emprestada'

    if (valor === 'nao devolvida') {
      return 'nao-devolvida'
    }

    return 'inconsistente'
  }

  const idsChavesEmAberto = new Set(
    movimentacoes
      .filter(movimentacao => !possuiDataDevolucao(movimentacao))
      .map(obterIdChaveMovimentacao)
      .filter(Boolean)
  )

  const indicadoresDisponiveis =
    chavesCarregadas && movimentacoesCarregadas

  const totalDisponiveis = indicadoresDisponiveis
    ? chaves.filter(chave => {
        const idChave = obterIdChave(chave)

        return (
          normalizarSituacao(chave.situacao) === 'disponivel' &&
          !idsChavesEmAberto.has(idChave)
        )
      }).length
    : null

  const totalEmprestadas = indicadoresDisponiveis
    ? chaves.filter(chave =>
        idsChavesEmAberto.has(obterIdChave(chave))
      ).length
    : null

  const totalNaoDevolvidas = indicadoresDisponiveis
    ? chaves.filter(chave => {
        const idChave = obterIdChave(chave)

        return (
          idsChavesEmAberto.has(idChave) &&
          normalizarSituacao(chave.situacao) === 'nao devolvida'
        )
      }).length
    : null

  return (
    <section className="chaves-container">

      <div className="chaves-introducao">
        <div>
          <h1>Gerenciamento de Chaves</h1>
          <p>
            Cadastro, consulta e acompanhamento das chaves da biblioteca.
          </p>
        </div>

        <button
          type="button"
          className="chaves-atualizar"
          onClick={() => carregarDados()}
          disabled={carregando}
        >
          <RefreshCw size={16} />
          Atualizar
        </button>
      </div>

      {erroConsulta && (
        <p className="chaves-mensagem erro" role="alert">
          {erroConsulta}
        </p>
      )}

      <div className="chaves-resumo">

        <article>
          <div className="chaves-resumo-icone">
            <Layers size={19} />
          </div>

          <div className="chaves-resumo-dados">
            <span>Total cadastradas</span>
            <strong>
              {chavesCarregadas ? chaves.length : '—'}
            </strong>
          </div>
        </article>

        <article>
          <div className="chaves-resumo-icone">
            <CheckCircle2 size={19} />
          </div>

          <div className="chaves-resumo-dados">
            <span>Disponíveis</span>
            <strong>
              {totalDisponiveis ?? '—'}
            </strong>
          </div>
        </article>

        <article>
          <div className="chaves-resumo-icone">
            <Clock3 size={19} />
          </div>

          <div className="chaves-resumo-dados">
            <span>Emprestadas</span>
            <strong>
              {totalEmprestadas ?? '—'}
            </strong>
          </div>
        </article>

        <article>
          <div className="chaves-resumo-icone alerta">
            <AlertTriangle size={19} />
          </div>

          <div className="chaves-resumo-dados">
            <span>Não devolvidas</span>
            <strong>
              {totalNaoDevolvidas ?? '—'}
            </strong>
          </div>
        </article>

      </div>

      <section className="chaves-cartao">

        <div className="chaves-titulo">
          <KeyRound size={21} />

          <div>
            <h2>
              {editando !== null ? 'Editar chave' : 'Cadastrar chave'}
            </h2>

            <p>
              Informe os dados de identificação da chave e do armário.
            </p>
          </div>
        </div>

        <form onSubmit={salvarChave} className="chaves-formulario">

          <div className="chaves-campo">
            <label htmlFor="numero-chave">
              Número da chave
            </label>

            <input
              id="numero-chave"
              name="numero"
              value={formulario.numero}
              onChange={atualizarCampo}
              placeholder="Ex.: 01"
              maxLength={30}
              required
            />
          </div>

          <div className="chaves-campo">
            <label htmlFor="identificacao-armario">
              Identificação do armário
            </label>

            <input
              id="identificacao-armario"
              name="identificacao_armario"
              value={formulario.identificacao_armario}
              onChange={atualizarCampo}
              placeholder="Ex.: Armário 1"
              maxLength={50}
              required
            />
          </div>

          <div className="chaves-campo chaves-campo-descricao">
            <label htmlFor="descricao-abertura">
              O que esta chave abre?
            </label>

            <input
              id="descricao-abertura"
              name="descricao_abertura"
              value={formulario.descricao_abertura}
              onChange={atualizarCampo}
              placeholder="Ex.: Armário da biblioteca"
              maxLength={120}
              required
            />
          </div>

          <div className="chaves-acoes-formulario">

            <button
              type="submit"
              className="chaves-salvar"
              disabled={salvando}
            >
              <Save size={16} />

              {salvando
                ? 'Salvando...'
                : editando !== null
                  ? 'Salvar alterações'
                  : 'Cadastrar chave'}
            </button>

            {editando !== null && (
              <button
                type="button"
                className="chaves-cancelar"
                onClick={limparFormulario}
              >
                <X size={16} />
                Cancelar
              </button>
            )}

          </div>
        </form>

        {erro && (
          <p className="chaves-mensagem erro" role="alert">
            {erro}
          </p>
        )}

        {mensagem && (
          <p className="chaves-mensagem sucesso" role="status">
            {mensagem}
          </p>
        )}

      </section>

      <section className="chaves-cartao chaves-listagem">

        <div className="chaves-listagem-cabecalho">

          <div>
            <h2>Chaves cadastradas</h2>

            <p>
              Consulte os registros e edite os dados quando necessário.
            </p>
          </div>

          <div className="chaves-busca">
            <Search size={17} />

            <input
              type="search"
              value={busca}
              onChange={evento => setBusca(evento.target.value)}
              placeholder="Buscar chave..."
              aria-label="Buscar chave"
            />
          </div>

        </div>

        {carregando ? (
          <p className="chaves-vazio">
            Carregando chaves...
          </p>
        ) : !chavesCarregadas ? (
          <p className="chaves-vazio">
            Não foi possível carregar os registros. Verifique se o backend está iniciado.
          </p>
        ) : chavesFiltradas.length === 0 ? (
          <p className="chaves-vazio">
            Nenhuma chave encontrada.
          </p>
        ) : (

          <div className="chaves-tabela-scroll">
            <table className="chaves-tabela">

              <thead>
                <tr>
                  <th>Nº</th>
                  <th>Número da chave</th>
                  <th>Identificação do armário</th>
                  <th>O que a chave abre?</th>
                  <th>Situação</th>
                  <th>Ações</th>
                </tr>
              </thead>

              <tbody>
                {chavesFiltradas.map(chave => (
                  <tr key={chave.id_chave}>

                    <td>{chave.id_chave}</td>

                    <td className="chaves-numero">
                      {chave.numero}
                    </td>

                    <td>
                      {chave.identificacao_armario}
                    </td>

                    <td>
                      {chave.descricao_abertura || 'Não informado'}
                    </td>

                    <td>
                      <span
                        className={`chaves-status ${classeSituacao(chave.situacao)}`}
                      >
                        {chave.situacao}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="chaves-editar"
                        onClick={() => iniciarEdicao(chave)}
                        title="Editar chave"
                        aria-label={`Editar chave ${chave.numero}`}
                      >
                        <Pencil size={16} />
                        Editar
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        <p className="chaves-total">
          Exibindo {chavesFiltradas.length} de {chaves.length} chave(s).
        </p>

      </section>

    </section>
  )
}

export default Chaves
