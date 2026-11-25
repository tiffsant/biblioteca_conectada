import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'

import {
  FileText,
  Download,
  RefreshCw,
  KeyRound,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  Printer,
  Eye,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  ClipboardList,
  FileSpreadsheet
} from 'lucide-react'

import '../styles/relatorios.css'

const API = (
  import.meta.env.VITE_API_URL || 'http://localhost:8080'
).replace(/\/+$/, '')

const FUSO_HORARIO = 'America/Araguaina'

function obterDataLocal(valor) {
  if (!valor) return ''

  const texto = String(valor)
  const dataDireta = texto.match(/^(\d{4}-\d{2}-\d{2})/)

  if (dataDireta) return dataDireta[1]

  const data = new Date(valor)

  if (Number.isNaN(data.getTime())) return ''

  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: FUSO_HORARIO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(data)

  const valores = Object.fromEntries(
    partes.map(parte => [parte.type, parte.value])
  )

  return `${valores.year}-${valores.month}-${valores.day}`
}

function obterDataHoje() {
  return obterDataLocal(new Date())
}

function obterPrimeiroDiaMes(data) {
  return `${data.slice(0, 7)}-01`
}

function extrairLista(dados) {
  if (Array.isArray(dados)) return dados
  if (Array.isArray(dados?.content)) return dados.content
  if (Array.isArray(dados?.data)) return dados.data

  return []
}

function obterCampo(item, ...campos) {
  for (const campo of campos) {
    const valor = item?.[campo]

    if (valor !== undefined && valor !== null && valor !== '') {
      return valor
    }
  }

  return null
}

function obterDataDevolucao(item) {
  return obterCampo(item, 'data_devolucao', 'dataDevolucao')
}

function obterDataEmprestimo(item) {
  return obterCampo(
    item,
    'data_emp',
    'dataEmp',
    'data_emprestimo',
    'dataEmprestimo'
  )
}

function obterDevolucaoAtrasada(item) {
  const valor = obterCampo(
    item,
    'devolucao_atrasada',
    'devolucaoAtrasada',
    'isDevolucao_atrasada',
    'isDevolucaoAtrasada'
  )

  if (typeof valor === 'boolean') return valor
  if (typeof valor === 'number') return valor === 1

  return ['true', '1', 'sim'].includes(normalizar(valor))
}

function dentroDoPeriodo(data, inicio, fim) {
  const valor = obterDataLocal(data)

  return Boolean(valor && valor >= inicio && valor <= fim)
}

function formatarData(data) {
  const valor = obterDataLocal(data)

  if (!valor) return '—'

  const [ano, mes, dia] = valor.split('-')

  return `${dia}/${mes}/${ano}`
}

function formatarHora(hora) {
  return hora ? String(hora).slice(0, 5) : '—'
}

function formatarDataHoraAtual() {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: FUSO_HORARIO,
    dateStyle: 'short',
    timeStyle: 'short'
  }).format(new Date())
}

function normalizar(valor) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

function escaparCsv(valor) {
  const texto = String(valor ?? '')

  return `"${texto.replace(/"/g, '""')}"`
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
        'Seu perfil não possui permissão para consultar os relatórios.'
      )
    }

    throw new Error(
      mensagemServidor ||
      `Não foi possível consultar os dados. Código ${resposta.status}.`
    )
  }

  return dados
}

function Relatorios({ autorizacao }) {
  const hoje = obterDataHoje()
  const relatorioRef = useRef(null)

  const [inicio, setInicio] = useState(
    obterPrimeiroDiaMes(hoje)
  )

  const [fim, setFim] = useState(hoje)

  const [movimentacoes, setMovimentacoes] = useState([])
  const [chaves, setChaves] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [operadores, setOperadores] = useState([])

  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [ultimaAtualizacao, setUltimaAtualizacao] = useState('')

  const periodoValido = Boolean(
    inicio && fim && inicio <= fim
  )

  // RF12: consulta os dados reais necessários para o relatório.
  const carregarDados = useCallback(async (signal) => {
    if (!autorizacao) {
      setMovimentacoes([])
      setChaves([])
      setUsuarios([])
      setOperadores([])
      setErro('Entre no sistema para consultar os relatórios.')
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
        '/api/movimentacoes',
        '/api/chaves',
        '/api/usuarios',
        '/api/operadores/resumo'
      ]

      const respostas = await Promise.all(
        caminhos.map(caminho =>
          fetch(`${API}${caminho}`, {
            headers: cabecalhos,
            signal
          })
        )
      )

      const resultados = await Promise.all(
        respostas.map(lerResposta)
      )

      if (signal?.aborted) return

      setMovimentacoes(extrairLista(resultados[0]))
      setChaves(extrairLista(resultados[1]))
      setUsuarios(extrairLista(resultados[2]))
      setOperadores(extrairLista(resultados[3]))
      setUltimaAtualizacao(formatarDataHoraAtual())

    } catch (erroConsulta) {
      if (erroConsulta.name === 'AbortError') return

      setErro(
        erroConsulta instanceof TypeError
          ? 'Não foi possível conectar ao servidor. Verifique se o backend está em execução.'
          : erroConsulta.message || 'Não foi possível gerar o relatório.'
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

  const mapas = useMemo(() => ({
    usuarios: new Map(
      usuarios.map(item => [
        String(obterCampo(item, 'id_usuario', 'id')),
        item
      ])
    ),

    chaves: new Map(
      chaves.map(item => [
        String(obterCampo(item, 'id_chave', 'id')),
        item
      ])
    ),

    operadores: new Map(
      operadores.map(item => [
        String(obterCampo(item, 'id_operador', 'id')),
        item
      ])
    )
  }), [usuarios, chaves, operadores])

  // RF12: considera as retiradas realizadas dentro do período selecionado.
  const retiradasNoPeriodo = useMemo(() => {
    if (!periodoValido) return []

    return movimentacoes
      .filter(item => dentroDoPeriodo(
        obterDataEmprestimo(item),
        inicio,
        fim
      ))
      .sort((a, b) => {
        const dataA = [
          obterDataEmprestimo(a),
          obterCampo(a, 'hora_entrada', 'horaEntrada')
        ].join(' ')

        const dataB = [
          obterDataEmprestimo(b),
          obterCampo(b, 'hora_entrada', 'horaEntrada')
        ].join(' ')

        return dataB.localeCompare(dataA)
      })
  }, [movimentacoes, inicio, fim, periodoValido])

  const devolucoesNoPeriodo = useMemo(() => {
    if (!periodoValido) return []

    return movimentacoes.filter(item =>
      dentroDoPeriodo(
        obterDataDevolucao(item),
        inicio,
        fim
      )
    )
  }, [movimentacoes, inicio, fim, periodoValido])

  const registrosDetalhados = useMemo(() => {
    return retiradasNoPeriodo.map(item => {
      const idChave = obterCampo(item, 'id_chave', 'idChave')
      const idUsuario = obterCampo(item, 'id_usuario', 'idUsuario')

      const idOperadorEntrada = obterCampo(
        item,
        'id_operador_emp',
        'idOperadorEmp'
      )

      const idOperadorSaida = obterCampo(
        item,
        'id_operador_devo',
        'idOperadorDevo'
      )

      const chave = (
        item.chave && typeof item.chave === 'object'
          ? item.chave
          : mapas.chaves.get(String(idChave))
      )

      const usuario = (
        item.usuario && typeof item.usuario === 'object'
          ? item.usuario
          : mapas.usuarios.get(String(idUsuario))
      )

      const operadorEntrada = (
        item.operadorEmprestimo ||
        item.operador_emprestimo ||
        mapas.operadores.get(String(idOperadorEntrada))
      )

      const operadorSaida = (
        item.operadorDevolucao ||
        item.operador_devolucao ||
        mapas.operadores.get(String(idOperadorSaida))
      )

      const dataDevolucao = obterDataDevolucao(item)
      const devolucaoAtrasada = obterDevolucaoAtrasada(item)

      const situacaoChave = normalizar(
        obterCampo(chave, 'situacao', 'status')
      )

      const situacaoMovimentacao = normalizar(
        obterCampo(item, 'situacao', 'status')
      )

      let situacao = 'Em aberto'

      if (dataDevolucao) {
        situacao = devolucaoAtrasada
          ? 'Devolvida com atraso'
          : 'Devolvida'
      } else if (
        situacaoChave === 'nao devolvida' ||
        situacaoMovimentacao === 'nao devolvida' ||
        devolucaoAtrasada
      ) {
        situacao = 'Não devolvida'
      } else if (
        situacaoChave === 'emprestada' ||
        situacaoMovimentacao === 'emprestada'
      ) {
        situacao = 'Emprestada'
      }

      return {
        id: obterCampo(item, 'id_movimentacao', 'id') ||
          `${idChave}-${obterDataEmprestimo(item)}`,

        data: obterDataEmprestimo(item),

        hora: obterCampo(item, 'hora_entrada', 'horaEntrada'),

        nomeUsuario:
          obterCampo(usuario, 'nome') ||
          obterCampo(item, 'nome_usuario', 'nomeUsuario') ||
          'Usuário não identificado',

        documento:
          obterCampo(usuario, 'cpf_cgu', 'cpfCgu') ||
          obterCampo(item, 'cpf_cgu', 'cpfCgu') ||
          '—',

        chave:
          obterCampo(chave, 'numero') ||
          obterCampo(item, 'numero_chave', 'numeroChave') ||
          (idChave ? `#${idChave}` : '—'),

        armario:
          obterCampo(
            chave,
            'identificacao_armario',
            'identificacaoArmario'
          ) || '—',

        operadorEntrada:
          obterCampo(operadorEntrada, 'nome') ||
          obterCampo(item, 'nome_operador_emp', 'nomeOperadorEmp') ||
          '—',

        dataDevolucao,

        horaSaida: obterCampo(
          item,
          'hora_saida',
          'horaSaida'
        ),

        operadorSaida:
          obterCampo(operadorSaida, 'nome') ||
          obterCampo(item, 'nome_operador_devo', 'nomeOperadorDevo') ||
          '—',

        situacao
      }
    })
  }, [retiradasNoPeriodo, mapas])

  // RF07: toda retirada sem data de devolução permanece em aberto.
  const totalEmAberto = registrosDetalhados.filter(
    item => !item.dataDevolucao
  ).length

  const totalNaoDevolvidas = registrosDetalhados.filter(
    item => !item.dataDevolucao && item.situacao === 'Não devolvida'
  ).length

  const usoPorChave = useMemo(() => {
    const totais = new Map()

    for (const item of retiradasNoPeriodo) {
      const idChave = String(
        obterCampo(item, 'id_chave', 'idChave') ?? 'sem-identificacao'
      )

      const chave = (
        item.chave && typeof item.chave === 'object'
          ? item.chave
          : mapas.chaves.get(idChave)
      )

      const numero = obterCampo(chave, 'numero') ||
        obterCampo(item, 'numero_chave', 'numeroChave') ||
        `#${idChave}`

      const armario = obterCampo(
        chave,
        'identificacao_armario',
        'identificacaoArmario'
      )

      const identificacao = armario
        ? `Chave ${numero} · ${armario}`
        : `Chave ${numero}`

      const atual = totais.get(idChave) || {
        id: idChave,
        identificacao,
        total: 0
      }

      atual.total += 1
      totais.set(idChave, atual)
    }

    return [...totais.values()]
      .sort((a, b) => b.total - a.total)
  }, [retiradasNoPeriodo, mapas])

  const maiorUso = Math.max(
    1,
    ...usoPorChave.map(item => item.total)
  )

  function visualizarRelatorio() {
    relatorioRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }

  function imprimirRelatorio() {
    if (carregando || !periodoValido) return

    window.print()
  }

  function exportarCsv() {
    if (
      carregando ||
      !periodoValido ||
      registrosDetalhados.length === 0
    ) {
      return
    }

    const cabecalho = [
      'Data da retirada',
      'Hora da retirada',
      'Usuário',
      'CPF/CGU',
      'Chave',
      'Armário',
      'Operador da retirada',
      'Data da devolução',
      'Hora da devolução',
      'Operador da devolução',
      'Situação'
    ]

    const linhas = registrosDetalhados.map(item => [
      formatarData(item.data),
      formatarHora(item.hora),
      item.nomeUsuario,
      item.documento,
      item.chave,
      item.armario,
      item.operadorEntrada,
      formatarData(item.dataDevolucao),
      formatarHora(item.horaSaida),
      item.operadorSaida,
      item.situacao
    ])

    const conteudo = [
      cabecalho,
      ...linhas
    ]
      .map(linha => linha.map(escaparCsv).join(';'))
      .join('\r\n')

    const arquivo = new Blob(
      ['\uFEFF', conteudo],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(arquivo)
    const link = document.createElement('a')

    link.href = url
    link.download = `relatorio-biblioteca-${inicio}-a-${fim}.csv`

    document.body.appendChild(link)
    link.click()
    link.remove()

    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <section className="rc-relatorios">
      <style>{`
        .rc-relatorios {
          --rc-vinho: #7E2429;
          --rc-vinho-escuro: #681D22;
          --rc-vinho-claro: #F7EEEE;
          --rc-fundo: #FFFCF8;
          --rc-branco: #FFFCF8;
          --rc-borda: #EFE1CE;
          --rc-texto: #4B4B4B;
          --rc-secundario: #746969;
          --rc-verde: #28724F;
          --rc-verde-fundo: #E9F4ED;
          --rc-alerta: #A66B25;
          --rc-alerta-fundo: #FBF1DF;
          width: 100%;
          min-width: 0;
          color: var(--rc-texto);
          font-family: 'Inter', sans-serif;
          padding-bottom: 24px;
        }

        .rc-relatorios * {
          box-sizing: border-box;
        }

        .rc-topo {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 18px;
          margin-bottom: 20px;
        }

        .rc-titulo {
          display: flex;
          align-items: center;
          gap: 13px;
          min-width: 0;
        }

        .rc-titulo-icone {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 46px;
          height: 46px;
          flex-shrink: 0;
          border-radius: 13px;
          color: var(--rc-vinho);
          background: var(--rc-vinho-claro);
          border: 1px solid var(--rc-borda);
        }

        .rc-titulo h1 {
          margin: 0 0 5px;
          color: var(--rc-vinho-escuro);
          font-family: 'Poppins', sans-serif;
          font-size: 30px;
          font-weight: 700;
          letter-spacing: -.4px;
        }

        .rc-titulo p {
          margin: 0;
          color: var(--rc-secundario);
          font-size: 12px;
          line-height: 1.6;
        }

        .rc-botao-atualizar {
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          min-height: 38px;
          padding: 9px 14px;
          border: 1px solid var(--rc-borda);
          border-radius: 8px;
          background: var(--rc-branco);
          color: var(--rc-vinho);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: .2s ease;
          white-space: nowrap;
        }

        .rc-botao-atualizar:hover {
          border-color: var(--rc-vinho);
          background: var(--rc-vinho-claro);
        }

        .rc-botao-atualizar:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        .rc-girando {
          animation: rc-rotacao 1s linear infinite;
        }

        @keyframes rc-rotacao {
          to { transform: rotate(360deg); }
        }

        .rc-filtros {
          display: flex;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 15px;
          padding: 17px 19px;
          margin-bottom: 17px;
          background: var(--rc-branco);
          border: 1px solid var(--rc-borda);
          border-radius: 12px;
          box-shadow: 0 3px 12px rgba(66, 28, 28, .035);
        }

        .rc-campo-data {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 155px;
        }

        .rc-campo-data label {
          color: var(--rc-vinho-escuro);
          font-size: 11px;
          font-weight: 700;
        }

        .rc-campo-data input {
          min-height: 38px;
          padding: 8px 10px;
          border: 1px solid #ded0ce;
          border-radius: 7px;
          outline: none;
          background: #fff;
          color: var(--rc-texto);
          font-family: inherit;
          font-size: 12px;
        }

        .rc-campo-data input:focus {
          border-color: var(--rc-vinho);
          box-shadow: 0 0 0 3px rgba(126, 36, 41, .09);
        }

        .rc-periodo {
          display: flex;
          align-items: center;
          gap: 11px;
          min-height: 49px;
          margin-left: auto;
          padding: 8px 14px;
          border: 1px solid var(--rc-borda);
          border-radius: 9px;
          background: #fbf5f4;
        }

        .rc-periodo-icone {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 33px;
          height: 33px;
          flex-shrink: 0;
          border-radius: 8px;
          color: var(--rc-vinho);
          background: #f2e2e1;
        }

        .rc-periodo-texto {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .rc-periodo-texto small {
          color: var(--rc-secundario);
          font-size: 10px;
        }

        .rc-periodo-texto strong {
          color: var(--rc-vinho-escuro);
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }

        .rc-acoes {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          margin: 0 0 22px;
        }

        .rc-acao {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-height: 40px;
          padding: 9px 15px;
          border: 1px solid var(--rc-vinho);
          border-radius: 8px;
          background: var(--rc-branco);
          color: var(--rc-vinho-escuro);
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: background .2s ease, color .2s ease, transform .2s ease;
        }

        .rc-acao:hover:not(:disabled) {
          color: #fff;
          background: var(--rc-vinho);
          transform: translateY(-1px);
        }

        .rc-acao:disabled {
          opacity: .45;
          cursor: not-allowed;
        }

        .rc-identificacao {
          padding: 19px 21px;
          margin-bottom: 16px;
          border: 1px solid var(--rc-borda);
          border-radius: 12px;
          background: var(--rc-branco);
          box-shadow: 0 3px 12px rgba(66, 28, 28, .035);
        }

        .rc-identificacao h2 {
          margin: 0 0 5px;
          color: var(--rc-vinho-escuro);
          font-family: 'Poppins', sans-serif;
          font-size: 25px;
          font-weight: 700;
        }

        .rc-identificacao p {
          margin: 0;
          color: var(--rc-texto);
          font-size: 12px;
          line-height: 1.6;
        }

        .rc-identificacao-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px 18px;
          margin-top: 12px;
          padding-top: 11px;
          border-top: 1px solid var(--rc-borda);
        }

        .rc-identificacao-meta span {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #765e5e;
          font-size: 10px;
        }

        .rc-indicadores {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 19px;
        }

        .rc-indicador {
          position: relative;
          display: flex;
          align-items: center;
          gap: 13px;
          min-width: 0;
          min-height: 94px;
          padding: 17px;
          overflow: hidden;
          border: 1px solid var(--rc-borda);
          border-radius: 11px;
          background: var(--rc-branco);
          box-shadow: 0 3px 12px rgba(66, 28, 28, .035);
        }

        .rc-indicador::after {
          content: "";
          position: absolute;
          right: 0;
          top: 0;
          bottom: 0;
          width: 3px;
          background: #c78d8d;
        }

        .rc-indicador-icone {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          border-radius: 11px;
          color: var(--rc-vinho);
          background: var(--rc-vinho-claro);
        }

        .rc-indicador-conteudo {
          display: flex;
          flex-direction: column;
          gap: 5px;
          min-width: 0;
        }

        .rc-indicador-conteudo small {
          color: var(--rc-secundario);
          font-size: 10px;
          line-height: 1.35;
        }

        .rc-indicador-conteudo strong {
          color: var(--rc-vinho-escuro);
          font-size: 25px;
          font-weight: 750;
          line-height: 1;
          font-variant-numeric: tabular-nums;
        }

        .rc-indicador-alerta::after {
          background: #c28b43;
        }

        .rc-indicador-alerta .rc-indicador-icone {
          color: var(--rc-alerta);
          background: var(--rc-alerta-fundo);
        }

        .rc-painel {
          padding: 20px;
          margin-bottom: 19px;
          border: 1px solid var(--rc-borda);
          border-radius: 12px;
          background: var(--rc-branco);
          box-shadow: 0 3px 12px rgba(66, 28, 28, .04);
        }

        .rc-painel-cabecalho {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 17px;
          padding-bottom: 13px;
          border-bottom: 1px solid var(--rc-borda);
        }

        .rc-painel-titulo {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .rc-painel-icone {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 35px;
          height: 35px;
          flex-shrink: 0;
          border-radius: 9px;
          color: var(--rc-vinho);
          background: var(--rc-vinho-claro);
        }

        .rc-painel-cabecalho h2 {
          margin: 0 0 4px;
          color: var(--rc-vinho-escuro);
          font-family: 'Poppins', sans-serif;
          font-size: 20px;
          font-weight: 700;
        }

        .rc-painel-cabecalho p {
          margin: 0;
          color: var(--rc-texto);
          font-size: 11px;
          line-height: 1.6;
        }

        .rc-contador {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 29px;
          height: 27px;
          padding: 0 9px;
          border-radius: 20px;
          color: var(--rc-vinho);
          background: var(--rc-vinho-claro);
          font-size: 11px;
          font-weight: 700;
        }

        .rc-uso-lista {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .rc-uso-item {
          padding: 14px 15px;
          border: 1px solid var(--rc-borda);
          border-radius: 9px;
          background: #fcfaf8;
        }

        .rc-uso-item-topo {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 11px;
        }

        .rc-uso-item-topo span {
          color: #5e4646;
          font-size: 12px;
          font-weight: 600;
        }

        .rc-uso-item-topo strong {
          color: var(--rc-vinho);
          font-size: 14px;
          font-weight: 750;
        }

        .rc-barra-fundo {
          height: 7px;
          overflow: hidden;
          border-radius: 20px;
          background: #eee5e2;
        }

        .rc-barra-preenchimento {
          height: 100%;
          border-radius: 20px;
          background: linear-gradient(90deg, #7E2429, #b65c62);
          transition: width .3s ease;
        }

        .rc-tabela-wrapper {
          width: 100%;
          overflow-x: auto;
          border: 1px solid var(--rc-borda);
          border-radius: 9px;
        }

        .rc-tabela {
          width: 100%;
          min-width: 850px;
          border-collapse: separate;
          border-spacing: 0;
          font-size: 11px;
          text-align: left;
        }

        .rc-tabela thead th {
          padding: 13px 12px;
          border-bottom: 1px solid var(--rc-borda);
          background: #722F37;
          color: #FFFFFF;
          font-size: 10px;
          font-weight: 750;
          white-space: nowrap;
        }

        .rc-tabela tbody td {
          padding: 12px;
          border-bottom: 1px solid #f0e8e5;
          color: #594747;
          vertical-align: middle;
          line-height: 1.5;
        }

        .rc-tabela tbody tr:last-child td {
          border-bottom: none;
        }

        .rc-tabela tbody tr:hover {
          background: #fdf9f7;
        }

        .rc-tabela td small {
          display: block;
          margin-top: 3px;
          color: #9a8583;
          font-size: 10px;
        }

        .rc-status {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 5px 9px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 750;
          white-space: nowrap;
        }

        .rc-status-devolvida,
        .rc-status-devolvida-com-atraso {
          color: var(--rc-verde);
          background: var(--rc-verde-fundo);
        }

        .rc-status-nao-devolvida {
          color: #a33b36;
          background: #f8e8e6;
        }

        .rc-status-emprestada,
        .rc-status-em-aberto {
          color: #96631f;
          background: #fbf0dc;
        }

        .rc-vazio {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 115px;
          padding: 20px;
          border: 1px dashed #e3d4d1;
          border-radius: 9px;
          background: #fcfaf8;
          color: var(--rc-secundario);
          font-size: 12px;
          text-align: center;
        }

        .rc-vazio svg {
          color: #b38b89;
        }

        .rc-rodape {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          padding: 13px 3px 0;
          color: #8b7776;
          font-size: 10px;
        }

        .rc-aviso {
          padding: 12px 15px;
          margin-bottom: 15px;
          border: 1px solid #e7c3c0;
          border-radius: 9px;
          background: #fbefed;
          color: #922f32;
          font-size: 12px;
          line-height: 1.5;
        }

        @media (max-width: 1050px) {
          .rc-indicadores {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .rc-topo {
            align-items: flex-start;
          }

          .rc-titulo h1 {
            font-size: 23px;
          }

          .rc-botao-atualizar {
            font-size: 0;
            padding: 10px;
          }

          .rc-botao-atualizar svg {
            width: 17px;
            height: 17px;
          }

          .rc-filtros {
            align-items: stretch;
          }

          .rc-campo-data {
            flex: 1 1 100%;
          }

          .rc-periodo {
            width: 100%;
            margin-left: 0;
          }

          .rc-acoes {
            display: grid;
            grid-template-columns: 1fr;
          }

          .rc-acao {
            width: 100%;
          }

          .rc-indicadores {
            grid-template-columns: 1fr 1fr;
            gap: 9px;
          }

          .rc-indicador {
            min-height: 83px;
            padding: 11px;
            gap: 9px;
          }

          .rc-indicador-icone {
            width: 35px;
            height: 35px;
          }

          .rc-indicador-conteudo strong {
            font-size: 21px;
          }

          .rc-indicador-conteudo small {
            font-size: 9px;
          }

          .rc-painel {
            padding: 14px;
          }

          .rc-uso-lista {
            grid-template-columns: 1fr;
          }

          .rc-painel-cabecalho h2 {
            font-size: 19px;
          }
        }

        @media print {
          @page {
            size: landscape;
            margin: 12mm;
          }

          body * {
            visibility: hidden !important;
          }

          .rc-relatorios,
          .rc-relatorios * {
            visibility: visible !important;
          }

          .rc-relatorios {
            position: absolute !important;
            inset: 0 auto auto 0 !important;
            width: 100% !important;
            max-width: none !important;
            padding: 0 !important;
            margin: 0 !important;
            background: #fff !important;
            color: #111 !important;
            font-family: Arial, sans-serif !important;
          }

          .rc-topo,
          .rc-filtros,
          .rc-acoes,
          .rc-botao-atualizar {
            display: none !important;
          }

          .rc-identificacao {
            display: block !important;
            padding: 0 0 12px !important;
            margin-bottom: 12px !important;
            border: none !important;
            border-bottom: 2px solid #7E2429 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
          }

          .rc-identificacao h2 {
            color: #681D22 !important;
            font-size: 23px !important;
          }

          .rc-indicadores {
            grid-template-columns: repeat(4, 1fr) !important;
            gap: 8px !important;
            margin-bottom: 12px !important;
          }

          .rc-indicador {
            min-height: 65px !important;
            padding: 9px !important;
            box-shadow: none !important;
            break-inside: avoid !important;
          }

          .rc-indicador-conteudo strong {
            font-size: 19px !important;
          }

          .rc-painel {
            padding: 12px !important;
            margin-bottom: 12px !important;
            border: 1px solid #d8c9c7 !important;
            border-radius: 6px !important;
            box-shadow: none !important;
            break-inside: avoid !important;
          }

          .rc-painel-cabecalho h2 {
            color: #681D22 !important;
          }

          .rc-tabela-wrapper {
            overflow: visible !important;
          }

          .rc-tabela {
            min-width: 0 !important;
            width: 100% !important;
            font-size: 8px !important;
          }

          .rc-tabela thead th,
          .rc-tabela tbody td {
            padding: 6px !important;
            color: #222 !important;
          }

          .rc-rodape {
            color: #555 !important;
          }

          .rc-barra-preenchimento {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .rc-status,
          .rc-indicador-icone,
          .rc-painel-icone {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>

      <header className="rc-topo">
        <div className="rc-titulo">
          <span className="rc-titulo-icone">
            <FileText size={22} />
          </span>

          <div>
            <h1>Relatórios</h1>
            <p>
              Acompanhe as retiradas, devoluções e utilização
              das chaves da biblioteca.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="rc-botao-atualizar"
          onClick={() => carregarDados()}
          disabled={carregando}
        >
          <RefreshCw
            size={15}
            className={carregando ? 'rc-girando' : ''}
          />
          {carregando ? 'Atualizando...' : 'Atualizar dados'}
        </button>
      </header>

      {erro && (
        <div className="rc-aviso" role="alert">
          {erro}
        </div>
      )}

      <section className="rc-filtros">
        <div className="rc-campo-data">
          <label htmlFor="relatorio-inicio">
            Data inicial
          </label>

          <input
            id="relatorio-inicio"
            type="date"
            value={inicio}
            max={fim || undefined}
            onChange={evento => setInicio(evento.target.value)}
          />
        </div>

        <div className="rc-campo-data">
          <label htmlFor="relatorio-fim">
            Data final
          </label>

          <input
            id="relatorio-fim"
            type="date"
            value={fim}
            min={inicio || undefined}
            onChange={evento => setFim(evento.target.value)}
          />
        </div>

        <div className="rc-periodo">
          <span className="rc-periodo-icone">
            <CalendarDays size={19} />
          </span>

          <div className="rc-periodo-texto">
            <small>Período selecionado</small>
            <strong>
              {formatarData(inicio)} a {formatarData(fim)}
            </strong>
          </div>
        </div>
      </section>

      {!periodoValido && (
        <div className="rc-aviso" role="alert">
          A data inicial deve ser anterior ou igual à data final.
        </div>
      )}

      <div className="rc-acoes">
        <button
          type="button"
          className="rc-acao"
          onClick={visualizarRelatorio}
          disabled={carregando || !periodoValido}
        >
          <Eye size={17} />
          Visualizar relatório
        </button>

        <button
          type="button"
          className="rc-acao"
          onClick={imprimirRelatorio}
          disabled={carregando || !periodoValido}
        >
          <Printer size={17} />
          Imprimir / Salvar PDF
        </button>

        <button
          type="button"
          className="rc-acao"
          onClick={exportarCsv}
          disabled={
            carregando ||
            !periodoValido ||
            registrosDetalhados.length === 0
          }
        >
          <Download size={17} />
          Baixar relatório
        </button>
      </div>

      <div
        ref={relatorioRef}
        className="rc-area-impressao"
      >
        <section className="rc-identificacao">
          <h2>Biblioteca Conectada</h2>

          <p>
            Relatório gerencial de movimentações de chaves
          </p>

          <div className="rc-identificacao-meta">
            <span>
              <CalendarDays size={13} />
              Período: {formatarData(inicio)} a {formatarData(fim)}
            </span>

            {ultimaAtualizacao && (
              <span>
                <Clock3 size={13} />
                Dados consultados em {ultimaAtualizacao}
              </span>
            )}
          </div>
        </section>

        <section
          className="rc-indicadores"
          aria-live="polite"
        >
          <article className="rc-indicador">
            <span className="rc-indicador-icone">
              <KeyRound size={20} />
            </span>

            <div className="rc-indicador-conteudo">
              <small>Retiradas no período</small>
              <strong>
                {carregando ? '—' : retiradasNoPeriodo.length}
              </strong>
            </div>
          </article>

          <article className="rc-indicador">
            <span className="rc-indicador-icone">
              <CheckCircle2 size={20} />
            </span>

            <div className="rc-indicador-conteudo">
              <small>Devoluções no período</small>
              <strong>
                {carregando ? '—' : devolucoesNoPeriodo.length}
              </strong>
            </div>
          </article>

          <article className="rc-indicador">
            <span className="rc-indicador-icone">
              <Clock3 size={20} />
            </span>

            <div className="rc-indicador-conteudo">
              <small>Em aberto das retiradas</small>
              <strong>
                {carregando ? '—' : totalEmAberto}
              </strong>
            </div>
          </article>

          <article className="rc-indicador rc-indicador-alerta">
            <span className="rc-indicador-icone">
              <AlertTriangle size={20} />
            </span>

            <div className="rc-indicador-conteudo">
              <small>Não devolvidas</small>
              <strong>
                {carregando ? '—' : totalNaoDevolvidas}
              </strong>
            </div>
          </article>
        </section>

        <section className="rc-painel">
          <div className="rc-painel-cabecalho">
            <div className="rc-painel-titulo">
              <span className="rc-painel-icone">
                <ChartNoAxesColumnIncreasing size={18} />
              </span>

              <div>
                <h2>Utilização das chaves</h2>
                <p>
                  Quantidade de retiradas registradas para cada chave
                  no período selecionado.
                </p>
              </div>
            </div>

            <span className="rc-contador">
              {carregando ? '—' : usoPorChave.length}
            </span>
          </div>

          {carregando ? (
            <div className="rc-vazio">
              Carregando dados de utilização...
            </div>
          ) : usoPorChave.length === 0 ? (
            <div className="rc-vazio">
              <KeyRound size={23} />
              Não há retiradas registradas nesse período.
            </div>
          ) : (
            <div className="rc-uso-lista">
              {usoPorChave.map(item => (
                <article
                  className="rc-uso-item"
                  key={item.id}
                >
                  <div className="rc-uso-item-topo">
                    <span>{item.identificacao}</span>
                    <strong>
                      {item.total} {item.total === 1 ? 'retirada' : 'retiradas'}
                    </strong>
                  </div>

                  <div className="rc-barra-fundo">
                    <div
                      className="rc-barra-preenchimento"
                      style={{
                        width: `${(item.total / maiorUso) * 100}%`
                      }}
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="rc-painel">
          <div className="rc-painel-cabecalho">
            <div className="rc-painel-titulo">
              <span className="rc-painel-icone">
                <ClipboardList size={18} />
              </span>

              <div>
                <h2>Movimentações do período</h2>
                <p>
                  Histórico de retiradas, devoluções e responsáveis
                  pelas operações.
                </p>
              </div>
            </div>

            <span className="rc-contador">
              {carregando ? '—' : registrosDetalhados.length}
            </span>
          </div>

          {carregando ? (
            <div className="rc-vazio">
              Carregando movimentações...
            </div>
          ) : registrosDetalhados.length === 0 ? (
            <div className="rc-vazio">
              <FileSpreadsheet size={23} />
              Nenhuma movimentação encontrada para as datas selecionadas.
            </div>
          ) : (
            <div className="rc-tabela-wrapper">
              <table className="rc-tabela">
                <thead>
                  <tr>
                    <th>Retirada</th>
                    <th>Usuário</th>
                    <th>CPF/CGU</th>
                    <th>Chave / armário</th>
                    <th>Operador</th>
                    <th>Devolução</th>
                    <th>Operador devolução</th>
                    <th>Situação</th>
                  </tr>
                </thead>

                <tbody>
                  {registrosDetalhados.map(item => (
                    <tr key={item.id}>
                      <td>
                        {formatarData(item.data)}
                        <small>{formatarHora(item.hora)}</small>
                      </td>

                      <td>{item.nomeUsuario}</td>

                      <td>{item.documento}</td>

                      <td>
                        {item.chave}
                        <small>{item.armario}</small>
                      </td>

                      <td>{item.operadorEntrada}</td>

                      <td>
                        {item.dataDevolucao
                          ? `${formatarData(item.dataDevolucao)} · ${formatarHora(item.horaSaida)}`
                          : '—'}
                      </td>

                      <td>{item.operadorSaida}</td>

                      <td>
                        <span
                          className={
                            `rc-status rc-status-${normalizar(item.situacao).replace(/\s+/g, '-')}`
                          }
                        >
                          {item.situacao}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="rc-rodape">
          <span>
            Relatório gerado pelo sistema Biblioteca Conectada.
          </span>

          <span>
            Dados consultados no banco de dados do sistema.
          </span>
        </footer>
      </div>
    </section>
  )
}

export default Relatorios