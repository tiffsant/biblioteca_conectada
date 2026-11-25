import {
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react'

import {
  ArrowLeftRight,
  Search,
  UserRound,
  KeyRound,
  Clock3,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  RotateCcw,
  X,
  UserCheck,
  Filter,
  Eraser
} from 'lucide-react'

import '../styles/movimentacoes.css'

const API_BASE = (
  import.meta.env.VITE_API_URL || 'http://localhost:8080'
).replace(/\/+$/, '')

function normalizar(valor) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function extrairLista(dados) {
  if (Array.isArray(dados)) return dados
  if (Array.isArray(dados?.content)) return dados.content
  if (Array.isArray(dados?.data)) return dados.data

  return []
}

function obterDataEmprestimo(movimentacao) {
  return movimentacao?.data_emp ??
    movimentacao?.dataEmp ??
    movimentacao?.data_emprestimo ??
    movimentacao?.dataEmprestimo ??
    null
}

function obterDataDevolucao(movimentacao) {
  return movimentacao?.data_devolucao ??
    movimentacao?.dataDevolucao ??
    null
}

function obterDevolucaoAtrasada(movimentacao) {
  const valor =
    movimentacao?.devolucao_atrasada ??
    movimentacao?.devolucaoAtrasada ??
    movimentacao?.isDevolucao_atrasada ??
    movimentacao?.isDevolucaoAtrasada

  if (typeof valor === 'boolean') {
    return valor
  }

  if (typeof valor === 'number') {
    return valor === 1
  }

  return ['true', '1', 'sim'].includes(normalizar(valor))
}

async function lerResposta(resposta) {
  const texto = await resposta.text()

  let dados = null

  if (texto) {
    try {
      dados = JSON.parse(texto)
    } catch {
      dados = texto
    }
  }

  if (!resposta.ok) {
    const mensagemServidor = (
      typeof dados === 'object' && dados !== null
        ? dados.detail || dados.message || dados.mensagem || dados.error
        : dados
    )

    if (resposta.status === 401) {
      throw new Error(
        'Sua sessão expirou ou não foi autenticada. Entre novamente no sistema.'
      )
    }

    if (resposta.status === 403) {
      throw new Error(
        'Seu perfil não possui permissão para realizar esta operação.'
      )
    }

    throw new Error(
      mensagemServidor ||
      `Não foi possível concluir a operação. Código ${resposta.status}.`
    )
  }

  return dados
}

function formatarData(data) {
  if (!data) return '—'

  const valor = String(data).trim()
  const correspondencia = valor.match(/^(\d{4})-(\d{2})-(\d{2})/)

  if (!correspondencia) return valor

  const [, ano, mes, dia] = correspondencia

  return `${dia}/${mes}/${ano}`
}

function formatarMes(data) {
  if (!data) return '—'

  const valor = String(data).trim()
  const correspondencia = valor.match(/^\d{4}-(\d{2})/)

  if (!correspondencia) return '—'

  const numeroMes = Number(correspondencia[1])

  const meses = [
    'JAN', 'FEV', 'MAR', 'ABR',
    'MAI', 'JUN', 'JUL', 'AGO',
    'SET', 'OUT', 'NOV', 'DEZ'
  ]

  return meses[numeroMes - 1] || '—'
}

function formatarHora(hora) {
  if (!hora) return '—'

  return String(hora).slice(0, 5)
}

const filtrosIniciais = {
  mes: '',
  data: '',
  entrada: '',
  operadorEntrada: '',
  saida: '',
  operadorDevolucao: '',
  situacao: 'Todas'
}

function Movimentacoes({
  autorizacao,
  operador,
  somenteHistorico = false
}) {
  const [usuarios, setUsuarios] = useState([])
  const [chaves, setChaves] = useState([])
  const [operadores, setOperadores] = useState([])
  const [movimentacoes, setMovimentacoes] = useState([])

  const [buscaUsuario, setBuscaUsuario] = useState('')
  const [usuarioSelecionado, setUsuarioSelecionado] = useState(null)
  const [chaveSelecionada, setChaveSelecionada] = useState('')

  const [buscaHistorico, setBuscaHistorico] = useState('')
  const [filtros, setFiltros] = useState(filtrosIniciais)

  const [carregando, setCarregando] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [devolvendoId, setDevolvendoId] = useState(null)

  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')

  const idOperador =
    operador?.id_operador ??
    operador?.idOperador ??
    operador?.id

  const carregarDados = useCallback(async (signal) => {
    if (!autorizacao) {
      setUsuarios([])
      setChaves([])
      setOperadores([])
      setMovimentacoes([])
      setCarregando(false)
      return
    }

    setCarregando(true)
    setErro('')

    try {
      const cabecalhos = {
        Authorization: autorizacao
      }

      const caminhos = [
        '/api/usuarios',
        '/api/chaves',
        '/api/operadores/resumo',
        '/api/movimentacoes'
      ]

      const respostas = await Promise.all(
        caminhos.map(caminho =>
          fetch(`${API_BASE}${caminho}`, {
            headers: cabecalhos,
            signal
          })
        )
      )

      const resultados = await Promise.all(
        respostas.map(lerResposta)
      )

      if (signal?.aborted) return

      setUsuarios(extrairLista(resultados[0]))
      setChaves(extrairLista(resultados[1]))
      setOperadores(extrairLista(resultados[2]))
      setMovimentacoes(extrairLista(resultados[3]))

    } catch (erroCarregamento) {
      if (erroCarregamento.name === 'AbortError') return

      setErro(
        erroCarregamento.message ||
        'Não foi possível carregar as informações das movimentações.'
      )
    } finally {
      if (!signal?.aborted) {
        setCarregando(false)
      }
    }
  }, [autorizacao])

  useEffect(() => {
    const controller = new AbortController()

    carregarDados(controller.signal)

    return () => controller.abort()
  }, [carregarDados])

  const usuariosEncontrados = useMemo(() => {
    const termo = normalizar(buscaUsuario)

    if (!termo || usuarioSelecionado) return []

    return usuarios
      .filter(usuario => {
        const dados = [
          usuario.nome,
          usuario.cpf_cgu,
          usuario.cod_barras
        ].join(' ')

        return normalizar(dados).includes(termo)
      })
      .slice(0, 6)
  }, [usuarios, buscaUsuario, usuarioSelecionado])

  const chavesDisponiveis = useMemo(() => {
    return chaves.filter(chave =>
      normalizar(chave.situacao) === 'disponivel'
    )
  }, [chaves])

  const chaveSelecionadaObjeto = useMemo(() => {
    return chaves.find(
      chave => Number(chave.id_chave) === Number(chaveSelecionada)
    )
  }, [chaves, chaveSelecionada])

  const operadoresOrdenados = useMemo(() => {
    return [...operadores].sort((a, b) =>
      String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR')
    )
  }, [operadores])

  function localizarUsuario(id) {
    if (id === undefined || id === null) return null

    return usuarios.find(
      usuario => Number(usuario.id_usuario) === Number(id)
    ) || null
  }

  function localizarChave(id) {
    if (id === undefined || id === null) return null

    return chaves.find(
      chave => Number(chave.id_chave) === Number(id)
    ) || null
  }

  function localizarOperador(id) {
    if (id === undefined || id === null || id === '') {
      return '—'
    }

    const encontrado = operadores.find(
      item => Number(item.id_operador) === Number(id)
    )

    if (encontrado) return encontrado.nome

    if (Number(id) === Number(idOperador)) {
      return operador?.nome || 'Operador conectado'
    }

    return `Operador #${id}`
  }

  // RF07 e RF08: a existência da data de devolução define o encerramento.
  function obterSituacao(movimentacao) {
    const dataDevolucao = obterDataDevolucao(movimentacao)
    const devolucaoAtrasada = obterDevolucaoAtrasada(movimentacao)

    if (dataDevolucao) {
      return devolucaoAtrasada
        ? 'Devolvida com atraso'
        : 'Devolvida'
    }

    const situacaoMovimentacao = normalizar(
      movimentacao?.situacao ?? movimentacao?.status
    )

    const chave = localizarChave(movimentacao?.id_chave)
    const situacaoChave = normalizar(chave?.situacao)

    if (
      devolucaoAtrasada ||
      situacaoMovimentacao === 'nao devolvida' ||
      situacaoChave === 'nao devolvida'
    ) {
      return 'Não devolvida'
    }

    return 'Emprestada'
  }

  function classeSituacao(situacao) {
    if (situacao === 'Devolvida com atraso') {
      return 'devolvida-com-atraso'
    }

    if (situacao === 'Devolvida') {
      return 'devolvida'
    }

    if (situacao === 'Não devolvida') {
      return 'nao-devolvida'
    }

    return 'emprestada'
  }

  function atualizarFiltro(campo, valor) {
    setFiltros(atual => ({
      ...atual,
      [campo]: valor
    }))
  }

  function limparFiltros() {
    setFiltros({ ...filtrosIniciais })
    setBuscaHistorico('')
  }

  // RF05 e RF07: toda movimentação sem data de devolução continua em aberto.
  const emprestimosAtivos = useMemo(() => {
    return movimentacoes
      .filter(item => !obterDataDevolucao(item))
      .sort((a, b) =>
        Number(b.id_movimentacao) - Number(a.id_movimentacao)
      )
  }, [movimentacoes])

  // RF11: consulta o histórico por usuário, chave, operador e período.
  const historicoFiltrado = useMemo(() => {
    const termo = normalizar(buscaHistorico)

    return [...movimentacoes]
      .sort((a, b) =>
        Number(b.id_movimentacao) - Number(a.id_movimentacao)
      )
      .filter(item => {
        const usuario = localizarUsuario(item.id_usuario)
        const chave = localizarChave(item.id_chave)

        const nomeOperadorEntrada =
          localizarOperador(item.id_operador_emp)

        const nomeOperadorDevolucao =
          localizarOperador(item.id_operador_devo)

        const situacao = obterSituacao(item)
        const dataEmprestimo = String(obterDataEmprestimo(item) || '')
        const horaEntrada = formatarHora(
          item.hora_entrada ?? item.horaEntrada
        )
        const horaSaida = formatarHora(
          item.hora_saida ?? item.horaSaida
        )

        const dados = [
          usuario?.nome,
          usuario?.cpf_cgu,
          usuario?.cod_barras,
          chave?.numero,
          chave?.identificacao_armario,
          nomeOperadorEntrada,
          nomeOperadorDevolucao
        ].join(' ')

        const correspondeBusca =
          !termo || normalizar(dados).includes(termo)

        const correspondeMes =
          !filtros.mes ||
          dataEmprestimo.startsWith(filtros.mes)

        const correspondeData =
          !filtros.data ||
          dataEmprestimo.slice(0, 10) === filtros.data

        const correspondeEntrada =
          !filtros.entrada ||
          horaEntrada === filtros.entrada

        const correspondeOperadorEntrada =
          !filtros.operadorEntrada ||
          String(item.id_operador_emp ?? '') === filtros.operadorEntrada

        const correspondeSaida =
          !filtros.saida ||
          horaSaida === filtros.saida

        const correspondeOperadorDevolucao =
          !filtros.operadorDevolucao ||
          String(item.id_operador_devo ?? '') === filtros.operadorDevolucao

        const correspondeSituacao =
          filtros.situacao === 'Todas' ||
          situacao === filtros.situacao

        return (
          correspondeBusca &&
          correspondeMes &&
          correspondeData &&
          correspondeEntrada &&
          correspondeOperadorEntrada &&
          correspondeSaida &&
          correspondeOperadorDevolucao &&
          correspondeSituacao
        )
      })
  }, [
    movimentacoes,
    usuarios,
    chaves,
    operadores,
    buscaHistorico,
    filtros
  ])

  // "Não devolvida" é um subconjunto dos empréstimos ainda em aberto.
  const totalEmprestadas = emprestimosAtivos.length

  const totalNaoDevolvidas = emprestimosAtivos.filter(
    item => obterSituacao(item) === 'Não devolvida'
  ).length

  // UC02: valida a seleção antes de solicitar o registro ao backend.
  async function registrarEmprestimo(evento) {
    evento.preventDefault()
    setErro('')
    setMensagem('')

    if (!usuarioSelecionado) {
      setErro('Identifique e selecione um usuário cadastrado.')
      return
    }

    if (!chaveSelecionada) {
      setErro('Selecione uma chave disponível.')
      return
    }

    if (!idOperador) {
      setErro(
        'Não foi possível identificar o operador conectado. Entre novamente no sistema.'
      )
      return
    }

    setEnviando(true)

    try {
      const resposta = await fetch(`${API_BASE}/api/movimentacoes`, {
        method: 'POST',
        headers: {
          Authorization: autorizacao,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id_usuario: Number(usuarioSelecionado.id_usuario),
          id_chave: Number(chaveSelecionada),
          id_operador_emp: Number(idOperador)
        })
      })

      await lerResposta(resposta)

      setMensagem('Empréstimo registrado com sucesso!')
      setUsuarioSelecionado(null)
      setBuscaUsuario('')
      setChaveSelecionada('')

      await carregarDados()
    } catch (erroEmprestimo) {
      setErro(
        erroEmprestimo.message ||
        'Não foi possível registrar o empréstimo.'
      )
    } finally {
      setEnviando(false)
    }
  }

  // UC03: confirma o recebimento físico antes de registrar a devolução.
  async function registrarDevolucao(movimentacao) {
    setErro('')
    setMensagem('')

    if (!idOperador) {
      setErro('Não foi possível identificar o operador conectado.')
      return
    }

    if (obterDataDevolucao(movimentacao)) {
      setErro('Esta movimentação já possui uma devolução registrada.')
      await carregarDados()
      return
    }

    const confirmar = window.confirm(
      'Confirma que a chave física foi recebida? O sistema registrará a data, o horário e o operador responsável.'
    )

    if (!confirmar) return

    setDevolvendoId(movimentacao.id_movimentacao)

    try {
      const resposta = await fetch(
        `${API_BASE}/api/movimentacoes/${movimentacao.id_movimentacao}/devolucao?idOperadorDevo=${encodeURIComponent(idOperador)}`,
        {
          method: 'PUT',
          headers: {
            Authorization: autorizacao
          }
        }
      )

      await lerResposta(resposta)

      setMensagem(
        'Devolução registrada com sucesso! A chave está disponível novamente.'
      )

      await carregarDados()
    } catch (erroDevolucao) {
      setErro(
        erroDevolucao.message ||
        'Não foi possível registrar a devolução.'
      )
    } finally {
      setDevolvendoId(null)
    }
  }

  function selecionarUsuario(usuario) {
    setUsuarioSelecionado(usuario)
    setBuscaUsuario('')
  }

  function limparUsuarioSelecionado() {
    setUsuarioSelecionado(null)
    setBuscaUsuario('')
  }

  if (carregando) {
    return (
      <section className="movimentacoes-container movimentacoes-carregando">
        <RefreshCw size={25} className="movimentacoes-girando" />
        <p>Carregando movimentações...</p>
      </section>
    )
  }

  return (
    <section className="movimentacoes-container">
      <header className="movimentacoes-introducao">
        <div className="movimentacoes-titulo">
          <span className="movimentacoes-icone-titulo">
            <ArrowLeftRight size={25} />
          </span>

          <div>
            <h1>
              {somenteHistorico
                ? 'Histórico de Movimentações'
                : 'Movimentações'}
            </h1>

            <p>
              {somenteHistorico
                ? 'Consulte os empréstimos e as devoluções já registrados no sistema.'
                : 'Registro e controle de empréstimos e devoluções de chaves.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="botao-atualizar-movimentacoes"
          onClick={() => carregarDados()}
          disabled={carregando}
        >
          <RefreshCw size={16} />
          Atualizar
        </button>
      </header>

      {erro && (
        <div className="aviso-movimentacao aviso-erro" role="alert">
          <AlertCircle size={19} />
          <span>{erro}</span>

          <button
            type="button"
            aria-label="Fechar mensagem"
            onClick={() => setErro('')}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {mensagem && (
        <div className="aviso-movimentacao aviso-sucesso" role="status">
          <CheckCircle2 size={19} />
          <span>{mensagem}</span>

          <button
            type="button"
            aria-label="Fechar mensagem"
            onClick={() => setMensagem('')}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Indicadores exibidos somente na tela de Movimentações. */}
      {!somenteHistorico && (
        <section
          className="resumo-movimentacoes"
          aria-label="Resumo dos empréstimos e das chaves"
        >
          <article className="card-resumo-movimentacao card-resumo-vinho">
            <span className="resumo-icone">
              <KeyRound size={23} />
            </span>

            <div>
              <span className="resumo-legenda">Chaves emprestadas / em aberto</span>
              <strong>{totalEmprestadas}</strong>
            </div>
          </article>

          <article className="card-resumo-movimentacao card-resumo-creme">
            <span className="resumo-icone">
              <CheckCircle2 size={23} />
            </span>

            <div>
              <span className="resumo-legenda">Chaves disponíveis</span>
              <strong>{chavesDisponiveis.length}</strong>
            </div>
          </article>

          <article className="card-resumo-movimentacao card-resumo-alerta">
            <span className="resumo-icone">
              <AlertCircle size={23} />
            </span>

            <div>
              <span className="resumo-legenda">Não devolvidas</span>
              <strong>{totalNaoDevolvidas}</strong>
            </div>
          </article>
        </section>
      )}

      {!somenteHistorico && (
        <section className="movimentacoes-principal">
          <article className="painel-novo-emprestimo">
            <div className="cabecalho-painel-movimentacao">
              <div className="icone-painel-movimentacao">
                <KeyRound size={20} />
              </div>

              <div>
                <h2>Novo empréstimo</h2>
                <p>Identifique o usuário e selecione a chave para empréstimo.</p>
              </div>
            </div>

            <form onSubmit={registrarEmprestimo}>
              <div className="campo-movimentacao">
                <label htmlFor="buscar-usuario-movimentacao">
                  Identificação do usuário
                </label>

                <div className="campo-busca-usuario">
                  <Search size={19} />

                  <input
                    id="buscar-usuario-movimentacao"
                    type="text"
                    value={buscaUsuario}
                    onChange={evento => {
                      setBuscaUsuario(evento.target.value)
                      setUsuarioSelecionado(null)
                    }}
                    placeholder="Nome, CPF/CGU ou código de barras"
                    autoComplete="off"
                  />
                </div>

                {usuariosEncontrados.length > 0 && (
                  <div className="resultados-busca-usuario">
                    {usuariosEncontrados.map(usuario => (
                      <button
                        type="button"
                        key={usuario.id_usuario}
                        onClick={() => selecionarUsuario(usuario)}
                      >
                        <span className="resultado-usuario-icone">
                          <UserRound size={18} />
                        </span>

                        <span className="resultado-usuario-dados">
                          <strong>{usuario.nome}</strong>
                          <small>
                            {usuario.cpf_cgu} · {usuario.tipo_vinculo}
                          </small>
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {buscaUsuario.trim() &&
                  usuariosEncontrados.length === 0 &&
                  !usuarioSelecionado && (
                    <p className="mensagem-busca-vazia">
                      Nenhum usuário encontrado com esses dados.
                    </p>
                  )}
              </div>

              {usuarioSelecionado && (
                <div className="usuario-selecionado-movimentacao">
                  <div className="usuario-selecionado-icone">
                    <UserCheck size={21} />
                  </div>

                  <div className="usuario-selecionado-dados">
                    <strong>{usuarioSelecionado.nome}</strong>
                    <span>
                      {usuarioSelecionado.cpf_cgu} · {usuarioSelecionado.tipo_vinculo}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={limparUsuarioSelecionado}
                    aria-label="Remover usuário selecionado"
                    title="Alterar usuário"
                  >
                    <X size={18} />
                  </button>
                </div>
              )}

              <div className="campo-movimentacao">
                <label htmlFor="chave-emprestimo">
                  Chave disponível
                </label>

                <div className="campo-select-chave">
                  <KeyRound size={19} />

                  <select
                    id="chave-emprestimo"
                    value={chaveSelecionada}
                    onChange={evento => setChaveSelecionada(evento.target.value)}
                  >
                    <option value="">Selecione uma chave</option>

                    {chavesDisponiveis.map(chave => (
                      <option
                        key={chave.id_chave}
                        value={chave.id_chave}
                      >
                        Chave {chave.numero} — {chave.identificacao_armario}
                      </option>
                    ))}
                  </select>
                </div>

                {chavesDisponiveis.length === 0 && (
                  <p className="mensagem-busca-vazia">
                    Não há chaves disponíveis para empréstimo no momento.
                  </p>
                )}
              </div>

              {chaveSelecionada && chaveSelecionadaObjeto && (
                <div className="detalhe-chave-selecionada">
                  <KeyRound size={18} />

                  <span>
                    <strong>Chave {chaveSelecionadaObjeto.numero}</strong>
                    {' — '}
                    {chaveSelecionadaObjeto.identificacao_armario}
                  </span>

                  <span className="etiqueta-disponivel">
                    Disponível
                  </span>
                </div>
              )}

              <div className="operador-responsavel-movimentacao">
                <UserCheck size={19} />

                <div>
                  <span>Operador responsável pela retirada</span>
                  <strong>{operador?.nome || 'Operador conectado'}</strong>
                </div>

                <CheckCircle2
                  size={18}
                  className="operador-confirmado-icone"
                />
              </div>

              <div className="nota-automatica-movimentacao">
                <Clock3 size={17} />

                <p>
                  Data, horário de entrada e operador serão registrados automaticamente
                  após a confirmação da entrega.
                </p>
              </div>

              <button
                type="submit"
                className="botao-confirmar-emprestimo"
                disabled={enviando}
              >
                {enviando ? (
                  <>
                    <RefreshCw size={18} className="movimentacoes-girando" />
                    Registrando empréstimo...
                  </>
                ) : (
                  <>
                    <KeyRound size={18} />
                    Confirmar empréstimo
                  </>
                )}
              </button>
            </form>
          </article>

          <section className="secao-emprestimos-ativos">
            <div className="titulo-secao-movimentacao">
              <div>
                <h2>Empréstimos em andamento</h2>
                <p>
                  Chaves com empréstimos em aberto, aguardando devolução.
                </p>
              </div>

              <span className="contador-movimentacoes">
                {emprestimosAtivos.length}
              </span>
            </div>

            {emprestimosAtivos.length === 0 ? (
              <div className="movimentacoes-vazio">
                <CheckCircle2 size={28} />
                <strong>Nenhum empréstimo pendente</strong>
                <p>Não há chaves aguardando devolução neste momento.</p>
              </div>
            ) : (
              <div className="lista-emprestimos-ativos">
                {emprestimosAtivos.map(item => {
                  const usuario = localizarUsuario(item.id_usuario)
                  const chave = localizarChave(item.id_chave)
                  const situacao = obterSituacao(item)

                  return (
                    <article
                      className="card-emprestimo-ativo"
                      key={item.id_movimentacao}
                    >
                      <div className="emprestimo-ativo-identificacao">
                        <div className="emprestimo-avatar">
                          <UserRound size={21} />
                        </div>

                        <div>
                          <strong>
                            {usuario?.nome || `Usuário #${item.id_usuario}`}
                          </strong>
                          <span>
                            {usuario?.cpf_cgu || 'Documento não localizado'}
                          </span>
                          <small>{usuario?.tipo_vinculo || '—'}</small>
                        </div>
                      </div>

                      <div className="emprestimo-ativo-detalhes">
                        <div>
                          <span>Chave</span>
                          <strong>{chave?.numero || `#${item.id_chave}`}</strong>
                          <small>{chave?.identificacao_armario || '—'}</small>
                        </div>

                        <div>
                          <span>Data e entrada</span>
                          <strong>{formatarData(obterDataEmprestimo(item))}</strong>
                          <small>
                            {formatarHora(item.hora_entrada ?? item.horaEntrada)}
                          </small>
                        </div>

                        <div>
                          <span>Operador da retirada</span>
                          <strong>
                            {localizarOperador(item.id_operador_emp)}
                          </strong>
                        </div>
                      </div>

                      <div className="emprestimo-ativo-acoes">
                        <span
                          className={`situacao-movimentacao situacao-${classeSituacao(situacao)}`}
                        >
                          {situacao}
                        </span>

                        <button
                          type="button"
                          className="botao-registrar-devolucao"
                          onClick={() => registrarDevolucao(item)}
                          disabled={devolvendoId === item.id_movimentacao}
                        >
                          {devolvendoId === item.id_movimentacao ? (
                            <>
                              <RefreshCw size={16} className="movimentacoes-girando" />
                              Registrando...
                            </>
                          ) : (
                            <>
                              <RotateCcw size={16} />
                              Registrar devolução
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </section>
      )}

      <section className="secao-historico-movimentacoes">
        <div className="titulo-secao-movimentacao">
          <div>
            <h2>Movimentações registradas</h2>
            <p>
              Consulte e filtre os empréstimos e as devoluções realizados.
            </p>
          </div>
        </div>

        <div className="filtros-historico-movimentacao">
          <div className="busca-historico-movimentacao">
            <Search size={18} />

            <input
              type="search"
              value={buscaHistorico}
              onChange={evento => setBuscaHistorico(evento.target.value)}
              placeholder="Buscar por usuário, CPF/CGU ou chave"
              aria-label="Buscar movimentações por usuário, documento ou chave"
            />
          </div>

          <label className="campo-filtro-movimentacao">
            <span>Situação</span>

            <select
              value={filtros.situacao}
              onChange={evento => atualizarFiltro('situacao', evento.target.value)}
            >
              <option value="Todas">Todas</option>
              <option value="Emprestada">Emprestada</option>
              <option value="Não devolvida">Não devolvida</option>
              <option value="Devolvida">Devolvida</option>
              <option value="Devolvida com atraso">Devolvida com atraso</option>
            </select>
          </label>
        </div>

        <div className="filtros-detalhados-movimentacao">
          <div className="titulo-filtros-detalhados">
            <div>
              <Filter size={17} />
              <strong>Filtros por movimentação</strong>
            </div>

            <button type="button" onClick={limparFiltros}>
              <Eraser size={15} />
              Limpar filtros
            </button>
          </div>

          <div className="grade-filtros-movimentacao">
            <label className="campo-filtro-movimentacao">
              <span>Mês da retirada</span>
              <input
                type="month"
                value={filtros.mes}
                onChange={evento => atualizarFiltro('mes', evento.target.value)}
              />
            </label>

            <label className="campo-filtro-movimentacao">
              <span>Data da retirada</span>
              <input
                type="date"
                value={filtros.data}
                onChange={evento => atualizarFiltro('data', evento.target.value)}
              />
            </label>

            <label className="campo-filtro-movimentacao">
              <span>Horário de entrada</span>
              <input
                type="time"
                value={filtros.entrada}
                onChange={evento => atualizarFiltro('entrada', evento.target.value)}
              />
            </label>

            <label className="campo-filtro-movimentacao">
              <span>Operador da retirada</span>

              <select
                value={filtros.operadorEntrada}
                onChange={evento => atualizarFiltro('operadorEntrada', evento.target.value)}
              >
                <option value="">Todos os operadores</option>

                {operadoresOrdenados.map(item => (
                  <option key={item.id_operador} value={item.id_operador}>
                    {item.nome}
                  </option>
                ))}
              </select>
            </label>

            <label className="campo-filtro-movimentacao">
              <span>Horário de saída</span>
              <input
                type="time"
                value={filtros.saida}
                onChange={evento => atualizarFiltro('saida', evento.target.value)}
              />
            </label>

            <label className="campo-filtro-movimentacao">
              <span>Operador da devolução</span>

              <select
                value={filtros.operadorDevolucao}
                onChange={evento => atualizarFiltro('operadorDevolucao', evento.target.value)}
              >
                <option value="">Todos os operadores</option>

                {operadoresOrdenados.map(item => (
                  <option key={item.id_operador} value={item.id_operador}>
                    {item.nome}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="resultado-filtro-movimentacao" aria-live="polite">
          {historicoFiltrado.length} registro(s) encontrado(s).
        </div>

        {historicoFiltrado.length === 0 ? (
          <div className="movimentacoes-vazio historico-vazio">
            <Search size={27} />
            <strong>Nenhuma movimentação encontrada</strong>
            <p>Altere ou limpe os filtros para consultar outros registros.</p>
          </div>
        ) : (
          <div className="lista-historico-movimentacoes">
            {historicoFiltrado.map(item => {
              const usuario = localizarUsuario(item.id_usuario)
              const chave = localizarChave(item.id_chave)
              const situacao = obterSituacao(item)
              const dataEmprestimo = obterDataEmprestimo(item)
              const dataDevolucao = obterDataDevolucao(item)

              return (
                <article
                  className="card-historico-movimentacao"
                  key={item.id_movimentacao}
                >
                  <div className="historico-mov-topo">
                    <div className="historico-chave-identificacao">
                      <span className="historico-chave-icone">
                        <KeyRound size={19} />
                      </span>

                      <div>
                        <strong>
                          Chave {chave?.numero || `#${item.id_chave}`}
                        </strong>
                        <small>
                          {chave?.identificacao_armario || '—'}
                        </small>
                      </div>
                    </div>

                    <span
                      className={`situacao-movimentacao situacao-${classeSituacao(situacao)}`}
                    >
                      {situacao}
                    </span>
                  </div>

                  <div className="historico-dados-grade">
                    <div>
                      <span>Mês / Data</span>
                      <strong>
                        {formatarMes(dataEmprestimo)} · {formatarData(dataEmprestimo)}
                      </strong>
                    </div>

                    <div>
                      <span>CPF/CGU</span>
                      <strong>{usuario?.cpf_cgu || '—'}</strong>
                    </div>

                    <div>
                      <span>Nome</span>
                      <strong>
                        {usuario?.nome || `Usuário #${item.id_usuario}`}
                      </strong>
                    </div>

                    <div>
                      <span>Entrada</span>
                      <strong>
                        {formatarHora(item.hora_entrada ?? item.horaEntrada)}
                      </strong>
                    </div>

                    <div>
                      <span>Operador retirada</span>
                      <strong>
                        {localizarOperador(item.id_operador_emp)}
                      </strong>
                    </div>

                    <div>
                      <span>Data devolução</span>
                      <strong>{formatarData(dataDevolucao)}</strong>
                    </div>

                    <div>
                      <span>Saída</span>
                      <strong>
                        {formatarHora(item.hora_saida ?? item.horaSaida)}
                      </strong>
                    </div>

                    <div>
                      <span>Operador devolução</span>
                      <strong>
                        {localizarOperador(item.id_operador_devo)}
                      </strong>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </section>
  )
}

export default Movimentacoes