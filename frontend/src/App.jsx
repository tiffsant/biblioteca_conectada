import {
  useCallback,
  useEffect,
  useRef,
  useState
} from 'react'

import {
  LayoutDashboard,
  UsersRound,
  KeyRound,
  ArrowLeftRight,
  History,
  FileText,
  UserCircle,
  LogOut,
  ChevronDown,
  ChevronUp,
  LockKeyhole,
  CalendarDays,
  Clock3,
  RefreshCw
} from 'lucide-react'

import CadastroUsuario from './pages/CadastroUsuario'
import LoginOperador from './pages/LoginOperador'
import Usuarios from './pages/Usuarios'
import Chaves from './pages/Chaves'
import Movimentacoes from './pages/Movimentacoes'
import Relatorios from './pages/Relatorios'

import './App.css'

const API = (
  import.meta.env.VITE_API_URL || 'http://localhost:8080'
).replace(/\/+$/, '')

const FUSO_HORARIO = 'America/Araguaina'

const telas = [
  {
    nome: 'Painel de Controle',
    icone: LayoutDashboard,
    descricao: 'Acompanhamento das chaves e empréstimos da biblioteca.'
  },
  {
    nome: 'Usuários',
    icone: UsersRound,
    descricao: 'Consulta e atualização dos usuários cadastrados.'
  },
  {
    nome: 'Chaves',
    icone: KeyRound,
    descricao: 'Cadastro, consulta e acompanhamento das chaves.'
  },
  {
    nome: 'Movimentações',
    icone: ArrowLeftRight,
    descricao: 'Registro de empréstimos e devoluções de chaves.'
  },
  {
    nome: 'Histórico',
    icone: History,
    descricao: 'Consulta das movimentações registradas.'
  },
  {
    nome: 'Relatórios',
    icone: FileText,
    descricao: 'Emissão de relatórios por período.'
  }
]

const opcoesStatus = [
  { valor: 'Ativo', classe: 'ativo' },
  { valor: 'Ocupado', classe: 'ocupado' },
  { valor: 'Ausente', classe: 'ausente' },
  { valor: 'Inativo', classe: 'inativo' }
]

function normalizar(valor) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function formatarTipoVinculo(valor) {
  const tipos = {
    aluno: 'Aluno',
    professor: 'Professor',
    funcionario: 'Funcionário',
    visitante: 'Visitante'
  }

  return tipos[normalizar(valor)] || valor || ''
}

function obterDataAtualPalmas() {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: FUSO_HORARIO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date())

  const ano = partes.find(parte => parte.type === 'year')?.value
  const mes = partes.find(parte => parte.type === 'month')?.value
  const dia = partes.find(parte => parte.type === 'day')?.value

  return `${ano}-${mes}-${dia}`
}

function obterDataMovimentacao(valor) {
  if (!valor) return ''

  const texto = String(valor)
  const dataDireta = texto.match(/^(\d{4}-\d{2}-\d{2})/)

  if (dataDireta) {
    return dataDireta[1]
  }

  const data = new Date(valor)

  if (Number.isNaN(data.getTime())) {
    return ''
  }

  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: FUSO_HORARIO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(data)

  const ano = partes.find(parte => parte.type === 'year')?.value
  const mes = partes.find(parte => parte.type === 'month')?.value
  const dia = partes.find(parte => parte.type === 'day')?.value

  return `${ano}-${mes}-${dia}`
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

function obterIdChaveMovimentacao(movimentacao) {
  return movimentacao?.id_chave ??
    movimentacao?.idChave ??
    movimentacao?.chave?.id_chave ??
    movimentacao?.chave?.id ??
    null
}

function obterIdMovimentacao(movimentacao) {
  return movimentacao?.id_movimentacao ??
    movimentacao?.idMovimentacao ??
    movimentacao?.id ??
    null
}

function obterDevolucaoAtrasada(movimentacao) {
  const valor =
    movimentacao?.devolucao_atrasada ??
    movimentacao?.devolucaoAtrasada ??
    movimentacao?.isDevolucao_atrasada ??
    movimentacao?.isDevolucaoAtrasada

  if (typeof valor === 'boolean') return valor
  if (typeof valor === 'number') return valor === 1

  return ['true', '1', 'sim'].includes(normalizar(valor))
}

function formatarData(valor) {
  if (!valor) return '—'

  const data = obterDataMovimentacao(valor)

  if (!data) return '—'

  const [ano, mes, dia] = data.split('-')

  return `${dia}/${mes}/${ano}`
}

function formatarMes(valor) {
  if (!valor) return '—'

  const data = obterDataMovimentacao(valor)

  if (!data) return '—'

  const numeroMes = Number(data.split('-')[1])

  const meses = [
    'JAN',
    'FEV',
    'MAR',
    'ABR',
    'MAI',
    'JUN',
    'JUL',
    'AGO',
    'SET',
    'OUT',
    'NOV',
    'DEZ'
  ]

  return meses[numeroMes - 1] || '—'
}

function formatarHora(valor) {
  if (!valor) return '—'

  return String(valor).slice(0, 5)
}

function obterHoraAtualPalmas() {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: FUSO_HORARIO,
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date())
}

async function lerLista(resposta, recurso) {
  const texto = await resposta.text()

  let dados = []

  if (texto) {
    try {
      dados = JSON.parse(texto)
    } catch {
      if (resposta.ok) {
        throw new Error(
          `A resposta de ${recurso} não está em um formato válido.`
        )
      }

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
        'Seu perfil não possui permissão para consultar essas informações.'
      )
    }

    throw new Error(
      mensagemServidor ||
      `Não foi possível consultar ${recurso}. Código ${resposta.status}.`
    )
  }

  if (Array.isArray(dados)) {
    return dados
  }

  if (Array.isArray(dados?.content)) {
    return dados.content
  }

  if (Array.isArray(dados?.data)) {
    return dados.data
  }

  if (Array.isArray(dados?.[recurso])) {
    return dados[recurso]
  }

  return []
}

function obterSituacaoChave(chave) {
  return normalizar(chave?.situacao)
}

function encontrarRegistroPorId(lista, id, campoId) {
  if (id === undefined || id === null) return null

  return lista.find(
    registro => String(registro?.[campoId]) === String(id)
  ) || null
}

function obterUsuarioDaMovimentacao(movimentacao, usuarios) {
  if (
    movimentacao?.usuario &&
    typeof movimentacao.usuario === 'object'
  ) {
    return movimentacao.usuario
  }

  return encontrarRegistroPorId(
    usuarios,
    movimentacao?.id_usuario ?? movimentacao?.idUsuario,
    'id_usuario'
  )
}

function obterChaveDaMovimentacao(movimentacao, chaves) {
  if (
    movimentacao?.chave &&
    typeof movimentacao.chave === 'object'
  ) {
    return movimentacao.chave
  }

  return encontrarRegistroPorId(
    chaves,
    obterIdChaveMovimentacao(movimentacao),
    'id_chave'
  )
}

function obterOperadorDaMovimentacao(
  movimentacao,
  operadores,
  tipo
) {
  const operadorDireto = tipo === 'emprestimo'
    ? movimentacao?.operadorEmprestimo || movimentacao?.operador_emprestimo
    : movimentacao?.operadorDevolucao || movimentacao?.operador_devolucao

  if (operadorDireto && typeof operadorDireto === 'object') {
    return operadorDireto
  }

  const idOperador = tipo === 'emprestimo'
    ? movimentacao?.id_operador_emp ?? movimentacao?.idOperadorEmp
    : movimentacao?.id_operador_devo ?? movimentacao?.idOperadorDevo

  return encontrarRegistroPorId(
    operadores,
    idOperador,
    'id_operador'
  )
}

// A data de devolução define se a movimentação foi encerrada.
function obterSituacaoMovimentacao(movimentacao, chave) {
  const dataDevolucao = obterDataDevolucao(movimentacao)

  if (dataDevolucao) {
    return obterDevolucaoAtrasada(movimentacao)
      ? 'Devolvida com atraso'
      : 'Devolvida'
  }

  const situacaoMovimentacao = normalizar(
    movimentacao?.situacao || movimentacao?.status
  )

  const situacaoChave = obterSituacaoChave(chave)

  if (
    obterDevolucaoAtrasada(movimentacao) ||
    situacaoMovimentacao === 'nao devolvida' ||
    situacaoChave === 'nao devolvida'
  ) {
    return 'Não devolvida'
  }

  if (
    situacaoMovimentacao === 'emprestada' ||
    situacaoChave === 'emprestada'
  ) {
    return 'Emprestada'
  }

  return 'Em aberto'
}

function obterClasseSituacao(situacao) {
  const valor = normalizar(situacao)

  if (valor === 'devolvida') return 'devolvida'
  if (valor === 'devolvida com atraso') return 'devolvida-com-atraso'
  if (valor === 'emprestada') return 'emprestada'
  if (valor === 'nao devolvida') return 'nao-devolvida'

  return 'em-aberto'
}

function OperadorNaTabela({ nome }) {
  return (
    <span className="operador-tabela">
      {nome || '—'}
    </span>
  )
}

function Dashboard({ autorizacao, onAbrirHistorico }) {
  const tabelaRef = useRef(null)
  const requisicaoEmAndamento = useRef(false)
  const componenteAtivo = useRef(true)

  const [chaves, setChaves] = useState([])
  const [movimentacoes, setMovimentacoes] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [operadores, setOperadores] = useState([])

  const [carregando, setCarregando] = useState(true)
  const [atualizando, setAtualizando] = useState(false)
  const [erro, setErro] = useState('')
  const [ultimaAtualizacao, setUltimaAtualizacao] = useState('')

  // RF10: atualiza os indicadores com os dados consultados na API.
  const carregarDados = useCallback(async (manual = false) => {
    if (requisicaoEmAndamento.current) return

    requisicaoEmAndamento.current = true

    if (manual) {
      setAtualizando(true)
    }

    setErro('')

    try {
      const cabecalhos = {
        Authorization: autorizacao
      }

      const [
        respostaChaves,
        respostaMovimentacoes,
        respostaUsuarios,
        respostaOperadores
      ] = await Promise.all([
        fetch(`${API}/api/chaves`, {
          headers: cabecalhos
        }),

        fetch(`${API}/api/movimentacoes`, {
          headers: cabecalhos
        }),

        fetch(`${API}/api/usuarios`, {
          headers: cabecalhos
        }),

        fetch(`${API}/api/operadores/resumo`, {
          headers: cabecalhos
        })
      ])

      const [
        listaChaves,
        listaMovimentacoes,
        listaUsuarios,
        listaOperadores
      ] = await Promise.all([
        lerLista(respostaChaves, 'chaves'),
        lerLista(respostaMovimentacoes, 'movimentacoes'),
        lerLista(respostaUsuarios, 'usuarios'),
        lerLista(respostaOperadores, 'operadores')
      ])

      if (!componenteAtivo.current) return

      setChaves(listaChaves)
      setMovimentacoes(listaMovimentacoes)
      setUsuarios(listaUsuarios)
      setOperadores(listaOperadores)
      setUltimaAtualizacao(obterHoraAtualPalmas())

    } catch (erroConsulta) {
      if (componenteAtivo.current) {
        setErro(
          erroConsulta.message ||
          'Não foi possível carregar os dados do painel.'
        )
      }
    } finally {
      requisicaoEmAndamento.current = false

      if (componenteAtivo.current) {
        setCarregando(false)
        setAtualizando(false)
      }
    }
  }, [autorizacao])

  useEffect(() => {
    componenteAtivo.current = true

    carregarDados()

    const intervalo = setInterval(() => {
      carregarDados()
    }, 30000)

    function atualizarAoVoltar() {
      if (document.visibilityState === 'visible') {
        carregarDados()
      }
    }

    window.addEventListener('focus', atualizarAoVoltar)
    document.addEventListener('visibilitychange', atualizarAoVoltar)

    return () => {
      componenteAtivo.current = false
      clearInterval(intervalo)

      window.removeEventListener('focus', atualizarAoVoltar)
      document.removeEventListener('visibilitychange', atualizarAoVoltar)
    }
  }, [carregarDados])

  const movimentacoesAbertas = movimentacoes.filter(
    movimentacao => !obterDataDevolucao(movimentacao)
  )

  const idsChavesEmAberto = new Set(
    movimentacoesAbertas.map((movimentacao, indice) => {
      const idChave = obterIdChaveMovimentacao(movimentacao)

      if (idChave !== null && idChave !== undefined) {
        return `chave-${idChave}`
      }

      const idMovimentacao = obterIdMovimentacao(movimentacao)

      return `movimentacao-${idMovimentacao ?? indice}`
    })
  )

  const idsChavesNaoDevolvidas = new Set(
    movimentacoesAbertas
      .filter(movimentacao => {
        const chave = obterChaveDaMovimentacao(
          movimentacao,
          chaves
        )

        return obterSituacaoMovimentacao(
          movimentacao,
          chave
        ) === 'Não devolvida'
      })
      .map((movimentacao, indice) => {
        const idChave = obterIdChaveMovimentacao(movimentacao)

        if (idChave !== null && idChave !== undefined) {
          return `chave-${idChave}`
        }

        const idMovimentacao = obterIdMovimentacao(movimentacao)

        return `movimentacao-${idMovimentacao ?? indice}`
      })
  )

  const resumoChaves = {
    totalCadastradas: chaves.length,

    totalDisponiveis: chaves.filter(chave => {
      const idChave = chave?.id_chave ?? chave?.id

      return (
        obterSituacaoChave(chave) === 'disponivel' &&
        !idsChavesEmAberto.has(`chave-${idChave}`)
      )
    }).length,

    totalEmprestadas: idsChavesEmAberto.size,

    totalNaoDevolvidas: idsChavesNaoDevolvidas.size
  }

  const totalEmprestimosHoje = movimentacoes.filter(movimentacao => {
    return (
      obterDataMovimentacao(obterDataEmprestimo(movimentacao)) ===
      obterDataAtualPalmas()
    )
  }).length

  const movimentacoesRecentes = [...movimentacoes]
    .sort((a, b) => {
      const idA = Number(obterIdMovimentacao(a) || 0)
      const idB = Number(obterIdMovimentacao(b) || 0)

      return idB - idA
    })
    .slice(0, 12)

  function rolarTabela(sentido) {
    tabelaRef.current?.scrollBy({
      top: sentido * 220,
      behavior: 'smooth'
    })
  }

  return (
    <section className="painel-container">
      <div className="painel-introducao">
        <div>
          <h1>Painel de Controle</h1>
          <p>Acompanhamento das chaves e empréstimos da biblioteca.</p>
        </div>

        <button
          type="button"
          className="botao-atualizar-painel"
          onClick={() => carregarDados(true)}
          disabled={carregando || atualizando}
        >
          <RefreshCw
            size={16}
            className={atualizando ? 'painel-girando' : ''}
          />
          {atualizando ? 'Atualizando...' : 'Atualizar'}
        </button>
      </div>

      <section
        className="indicadores"
        aria-label="Resumo das chaves e empréstimos"
        aria-live="polite"
      >
        <article className="card-indicador">
          <LockKeyhole size={23} className="indicador-icone" />
          <div className="indicador-conteudo">
            <h2>Chaves Emprestadas</h2>
            <div className="indicador-valor">
              {resumoChaves.totalEmprestadas}
            </div>
          </div>
        </article>

        <article className="card-indicador">
          <KeyRound size={24} className="indicador-icone" />
          <div className="indicador-conteudo">
            <h2>Chaves Disponíveis</h2>
            <div className="indicador-valor">
              {resumoChaves.totalDisponiveis}
            </div>
          </div>
        </article>

        <article className="card-indicador">
          <CalendarDays size={23} className="indicador-icone" />
          <div className="indicador-conteudo">
            <h2>Empréstimos Hoje</h2>
            <div className="indicador-valor">
              {totalEmprestimosHoje}
            </div>
          </div>
        </article>
      </section>

      <div className="painel-resumo-detalhes">
        <span>
          Total de chaves: <strong>{resumoChaves.totalCadastradas}</strong>
        </span>

        <span>
          Não devolvidas: <strong>{resumoChaves.totalNaoDevolvidas}</strong>
        </span>
      </div>

      {erro && (
        <div className="painel-aviso-erro" role="alert">
          {erro}
        </div>
      )}

      <div className="divisoria-painel" />

      <section className="secao-movimentacoes">
        <div className="secao-cabecalho">
          <div>
            <h2>Movimentações Recentes</h2>
            <p>Últimas movimentações registradas no sistema.</p>
          </div>

          <button
            type="button"
            className="botao-historico"
            onClick={onAbrirHistorico}
          >
            <Clock3 size={17} />
            Histórico Completo
          </button>
        </div>

        <div className="tabela-area">
          <div
            className="tabela-scroll"
            ref={tabelaRef}
            tabIndex={0}
            aria-label="Tabela de movimentações recentes"
          >
            <table className="tabela-movimentacoes">
              <thead>
                <tr>
                  <th>MÊS</th>
                  <th>DATA</th>
                  <th>CPF/CGU</th>
                  <th>NOME</th>
                  <th>CHAVE</th>
                  <th>ENTRADA</th>
                  <th>OPERADOR RETIRADA</th>
                  <th>SAÍDA</th>
                  <th>OPERADOR DEVOLUÇÃO</th>
                  <th>SITUAÇÃO</th>
                </tr>
              </thead>

              <tbody>
                {carregando ? (
                  <tr>
                    <td colSpan={10} className="painel-carregando">
                      Carregando movimentações...
                    </td>
                  </tr>
                ) : movimentacoesRecentes.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="painel-sem-registros">
                      Nenhuma movimentação registrada até o momento.
                    </td>
                  </tr>
                ) : (
                  movimentacoesRecentes.map((movimentacao, indice) => {
                    const usuario = obterUsuarioDaMovimentacao(
                      movimentacao,
                      usuarios
                    )

                    const chave = obterChaveDaMovimentacao(
                      movimentacao,
                      chaves
                    )

                    const operadorEmprestimo = obterOperadorDaMovimentacao(
                      movimentacao,
                      operadores,
                      'emprestimo'
                    )

                    const operadorDevolucao = obterOperadorDaMovimentacao(
                      movimentacao,
                      operadores,
                      'devolucao'
                    )

                    const dataEmprestimo = obterDataEmprestimo(movimentacao)

                    const situacao = obterSituacaoMovimentacao(
                      movimentacao,
                      chave
                    )

                    const documento =
                      usuario?.cpf_cgu ||
                      movimentacao?.cpf_cgu ||
                      '—'

                    const nomeUsuario =
                      usuario?.nome ||
                      movimentacao?.nome_usuario ||
                      movimentacao?.nome ||
                      'Usuário não identificado'

                    const tipoUsuario = formatarTipoVinculo(
                      usuario?.tipo_vinculo ||
                      movimentacao?.tipo_vinculo ||
                      ''
                    )

                    const numeroChave =
                      chave?.numero ??
                      movimentacao?.numero_chave ??
                      obterIdChaveMovimentacao(movimentacao) ??
                      '—'

                    const nomeOperadorEmprestimo =
                      operadorEmprestimo?.nome ||
                      movimentacao?.nome_operador_emp ||
                      '—'

                    const nomeOperadorDevolucao =
                      operadorDevolucao?.nome ||
                      movimentacao?.nome_operador_devo ||
                      '—'

                    const horaEntrada =
                      movimentacao?.hora_entrada ||
                      movimentacao?.horaEntrada

                    const horaSaida =
                      movimentacao?.hora_saida ||
                      movimentacao?.horaSaida

                    const idRegistro = obterIdMovimentacao(movimentacao)

                    return (
                      <tr
                        key={idRegistro ?? `movimentacao-${indice}`}
                      >
                        <td>{formatarMes(dataEmprestimo)}</td>
                        <td>{formatarData(dataEmprestimo)}</td>
                        <td>{documento}</td>

                        <td>
                          <div className="nome-usuario-tabela">
                            <strong>{nomeUsuario}</strong>
                            {tipoUsuario && <span>{tipoUsuario}</span>}
                          </div>
                        </td>

                        <td className="celula-chave">
                          {numeroChave}
                        </td>

                        <td>{formatarHora(horaEntrada)}</td>

                        <td>
                          <OperadorNaTabela nome={nomeOperadorEmprestimo} />
                        </td>

                        <td>{formatarHora(horaSaida)}</td>

                        <td>
                          <OperadorNaTabela nome={nomeOperadorDevolucao} />
                        </td>

                        <td>
                          <span
                            className={`situacao situacao-${obterClasseSituacao(situacao)}`}
                          >
                            {situacao}
                          </span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          <div
            className="tabela-rolagem-controles"
            aria-label="Controles da tabela"
          >
            <button
              type="button"
              onClick={() => rolarTabela(-1)}
              aria-label="Rolar tabela para cima"
              title="Rolar para cima"
            >
              <ChevronUp size={17} />
            </button>

            <span className="rolagem-indicador" />

            <button
              type="button"
              onClick={() => rolarTabela(1)}
              aria-label="Rolar tabela para baixo"
              title="Rolar para baixo"
            >
              <ChevronDown size={17} />
            </button>
          </div>
        </div>

        <div className="painel-rodape">
          <span>
            {movimentacoes.length} movimentação(ões) registrada(s)
          </span>

          {ultimaAtualizacao && (
            <span>
              Atualizado às {ultimaAtualizacao}
            </span>
          )}
        </div>
      </section>
    </section>
  )
}

function App() {
  const [telaAtiva, setTelaAtiva] = useState('Painel de Controle')
  const [autorizacao, setAutorizacao] = useState(null)
  const [operador, setOperador] = useState(null)
  const [menuPerfilAberto, setMenuPerfilAberto] = useState(false)
  const [situacaoOperador, setSituacaoOperador] = useState('Ativo')
  const [toast, setToast] = useState(null)

  const timeoutToast = useRef(null)

  const caminhoAtual =
    window.location.pathname.replace(/\/+$/, '') || '/'

  const mostrarToast = useCallback((mensagem, tipo = 'sucesso') => {
    setToast({
      mensagem,
      tipo
    })

    if (timeoutToast.current) {
      clearTimeout(timeoutToast.current)
    }

    timeoutToast.current = setTimeout(() => {
      setToast(null)
    }, 3500)
  }, [])

  useEffect(() => {
    return () => {
      if (timeoutToast.current) {
        clearTimeout(timeoutToast.current)
      }
    }
  }, [])

  function entrar(credencial, perfil) {
    setAutorizacao(credencial)
    setOperador(perfil)
    setSituacaoOperador('Ativo')
    setTelaAtiva('Painel de Controle')
  }

  function sair() {
    setAutorizacao(null)
    setOperador(null)
    setTelaAtiva('Painel de Controle')
    setMenuPerfilAberto(false)
    setSituacaoOperador('Ativo')
    setToast(null)
  }

  if (caminhoAtual === '/cadastro') {
    return <CadastroUsuario />
  }

  if (!autorizacao || !operador) {
    return <LoginOperador onLogin={entrar} />
  }

  const nomeOperador = operador?.nome || 'Operador(a)'

  const perfilAcesso = String(
    operador?.perfil_acesso ||
    operador?.perfil ||
    operador?.tipo_perfil ||
    operador?.cargo ||
    ''
  ).trim().toUpperCase()

  const perfilOperador = perfilAcesso === 'COORDENADOR'
    ? 'Coordenação da Biblioteca'
    : 'Operador(a)'

  const classeStatus = opcoesStatus.find(
    opcao => opcao.valor === situacaoOperador
  )?.classe || 'ativo'

  return (
    <div className="sistema">
      <aside className="menu-lateral">
        <div className="logo">
          <div className="logo-moldura">
            <img
              src="/logo-biblioteca.png"
              alt="Biblioteca Conectada"
            />
          </div>
        </div>

        <div className="menu-linha" />

        <nav
          className="menu-navegacao"
          aria-label="Menu principal"
        >
          {telas.map(tela => {
            const Icone = tela.icone
            const ativo = telaAtiva === tela.nome

            return (
              <button
                key={tela.nome}
                type="button"
                className={`item-menu ${ativo ? 'ativo' : ''}`}
                onClick={() => {
                  setTelaAtiva(tela.nome)
                  setMenuPerfilAberto(false)
                }}
                aria-current={ativo ? 'page' : undefined}
              >
                <Icone size={22} strokeWidth={1.8} />
                <span>{tela.nome}</span>
              </button>
            )
          })}
        </nav>

        <button
          type="button"
          className="botao-sair-lateral"
          onClick={sair}
        >
          <LogOut size={19} />
          <span>Sair</span>
        </button>
      </aside>

      <div className="main-wrapper">
        <header className="cabecalho">
          <div className="cabecalho-acoes">
            <div className={`status-operador status-${classeStatus}`}>
              <span className="status-ponto" />
              <span>{situacaoOperador}</span>
            </div>

            <div className="perfil-area">
              <button
                type="button"
                className="perfil-operador"
                onClick={() => setMenuPerfilAberto(aberto => !aberto)}
                aria-expanded={menuPerfilAberto}
                aria-haspopup="true"
              >
                <UserCircle size={25} strokeWidth={1.7} />

                <span className="perfil-nome">
                  {nomeOperador}
                </span>

                <ChevronDown
                  size={17}
                  className={menuPerfilAberto ? 'seta-aberta' : ''}
                />
              </button>

              {menuPerfilAberto && (
                <div className="menu-perfil">
                  <div className="menu-perfil-identificacao">
                    <strong>{nomeOperador}</strong>
                    <span>{perfilOperador}</span>
                  </div>

                  <div className="menu-perfil-status">
                    <span className="menu-perfil-titulo">
                      Situação do operador
                    </span>

                    {opcoesStatus.map(opcao => (
                      <button
                        key={opcao.valor}
                        type="button"
                        className={`opcao-status ${
                          situacaoOperador === opcao.valor
                            ? 'selecionada'
                            : ''
                        }`}
                        onClick={() => {
                          setSituacaoOperador(opcao.valor)
                          setMenuPerfilAberto(false)
                        }}
                      >
                        <span
                          className={`status-ponto ponto-${opcao.classe}`}
                        />
                        {opcao.valor}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="botao-sair-perfil"
                    onClick={sair}
                  >
                    <LogOut size={16} />
                    Sair do sistema
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="conteudo">
          {telaAtiva === 'Painel de Controle' && (
            <Dashboard
              autorizacao={autorizacao}
              onAbrirHistorico={() => setTelaAtiva('Histórico')}
            />
          )}

          {telaAtiva === 'Usuários' && (
            <Usuarios
              autorizacao={autorizacao}
              onToast={mostrarToast}
            />
          )}

          {telaAtiva === 'Chaves' && (
            <Chaves
              autorizacao={autorizacao}
              onToast={mostrarToast}
            />
          )}

          {(telaAtiva === 'Movimentações' || telaAtiva === 'Histórico') && (
            <Movimentacoes
              autorizacao={autorizacao}
              operador={operador}
              onToast={mostrarToast}
              somenteHistorico={telaAtiva === 'Histórico'}
            />
          )}

          {telaAtiva === 'Relatórios' && (
            <Relatorios autorizacao={autorizacao} />
          )}

          {toast && (
            <div
              className={`toast-banner ${
                toast.tipo === 'erro' ? 'toast-error' : ''
              }`}
              role="status"
            >
              {toast.mensagem}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default App
