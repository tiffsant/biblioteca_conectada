import { useEffect, useState } from 'react'
import {
  UsersRound,
  Search,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Save,
  X,
  UserRound,
  GraduationCap,
  Presentation,
  BriefcaseBusiness,
  FileText,
  ExternalLink
} from 'lucide-react'

import { validarEmailUsuario } from '../utils/validarEmailUsuario'
import '../styles/usuarios.css'

const API_BASE = (
  import.meta.env.VITE_API_URL || 'http://localhost:8080'
).replace(/\/+$/, '')

const API = `${API_BASE}/api/usuarios`
const API_DOCUMENTOS = `${API_BASE}/api/documentos`

const formularioInicial = {
  nome: '',
  cpf_cgu: '',
  tipo_vinculo: 'ALUNO',
  cod_barras: '',
  email_institucional: '',
  email_contato: '',
  curso: '',
  comprovante_matricula_conferido: false
}

function Usuarios({ autorizacao }) {
  const [usuarios, setUsuarios] = useState([])
  const [busca, setBusca] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [erroImagem, setErroImagem] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [usuarioSelecionado, setUsuarioSelecionado] = useState(null)
  const [formulario, setFormulario] = useState(formularioInicial)
  const [imagemCodigoBarras, setImagemCodigoBarras] = useState('')

  const [documentosUsuario, setDocumentosUsuario] = useState([])
  const [carregandoDocumentos, setCarregandoDocumentos] = useState(false)
  const [erroDocumento, setErroDocumento] = useState('')
  const [documentoVisualizadoId, setDocumentoVisualizadoId] = useState(null)
  const [abrindoDocumentoId, setAbrindoDocumentoId] = useState(null)

  async function carregarUsuarios() {
    setCarregando(true)
    setErro('')

    try {
      const resposta = await fetch(API, {
        headers: {
          Authorization: autorizacao
        }
      })

      if (resposta.status === 401 || resposta.status === 403) {
        throw new Error(
          'Sua sessão não está autorizada. Entre novamente no sistema.'
        )
      }

      if (!resposta.ok) {
        throw new Error('Não foi possível consultar os usuários.')
      }

      const dados = await resposta.json()
      const lista = Array.isArray(dados) ? dados : []

      setUsuarios(lista)
      return lista
    } catch (erroConsulta) {
      if (erroConsulta instanceof TypeError) {
        setErro(
          'Não foi possível conectar ao servidor. Verifique se o backend está em execução.'
        )
      } else {
        setErro(erroConsulta.message || 'Erro ao carregar os usuários.')
      }

      return null
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregarUsuarios()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autorizacao])

  useEffect(() => {
    if (usuarioSelecionado === null) {
      setImagemCodigoBarras('')
      setErroImagem('')
      return
    }

    let cancelado = false
    let urlTemporaria = ''

    async function carregarImagemCodigo() {
      setImagemCodigoBarras('')
      setErroImagem('')

      try {
        const resposta = await fetch(
          `${API}/${usuarioSelecionado}/codigo-barras/imagem`,
          {
            headers: {
              Authorization: autorizacao
            }
          }
        )

        if (!resposta.ok) {
          throw new Error('Imagem do código de barras indisponível.')
        }

        const imagem = await resposta.blob()
        urlTemporaria = URL.createObjectURL(imagem)

        if (!cancelado) {
          setImagemCodigoBarras(urlTemporaria)
        } else {
          URL.revokeObjectURL(urlTemporaria)
        }
      } catch {
        if (!cancelado) {
          setErroImagem(
            'Não foi possível carregar a imagem do código de barras.'
          )
        }
      }
    }

    carregarImagemCodigo()

    return () => {
      cancelado = true

      if (urlTemporaria) {
        URL.revokeObjectURL(urlTemporaria)
      }
    }
  }, [usuarioSelecionado, autorizacao])

  useEffect(() => {
    if (usuarioSelecionado === null) {
      setDocumentosUsuario([])
      setCarregandoDocumentos(false)
      setErroDocumento('')
      setDocumentoVisualizadoId(null)
      setAbrindoDocumentoId(null)
      return
    }

    let cancelado = false

    async function carregarDocumentos() {
      setCarregandoDocumentos(true)
      setDocumentosUsuario([])
      setErroDocumento('')
      setDocumentoVisualizadoId(null)

      try {
        const resposta = await fetch(
          `${API_DOCUMENTOS}/usuario/${usuarioSelecionado}`,
          {
            headers: {
              Authorization: autorizacao
            }
          }
        )

        if (resposta.status === 401 || resposta.status === 403) {
          throw new Error(
            'Sua sessão não está autorizada a consultar os comprovantes.'
          )
        }

        if (!resposta.ok) {
          throw new Error(
            'Não foi possível consultar os comprovantes deste usuário.'
          )
        }

        const dados = await resposta.json()
        const lista = Array.isArray(dados) ? dados : []

        if (!cancelado) {
          setDocumentosUsuario(lista)
        }
      } catch (erroConsulta) {
        if (!cancelado) {
          setErroDocumento(
            erroConsulta.message ||
            'Não foi possível carregar os comprovantes.'
          )
        }
      } finally {
        if (!cancelado) {
          setCarregandoDocumentos(false)
        }
      }
    }

    carregarDocumentos()

    return () => {
      cancelado = true
    }
  }, [usuarioSelecionado, autorizacao])

  function normalizarTexto(valor = '') {
    return String(valor)
      .toLocaleLowerCase('pt-BR')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
  }

  function formatarVinculo(vinculo = '') {
    const vinculos = {
      ALUNO: 'Aluno(a)',
      PROFESSOR: 'Professor(a)',
      FUNCIONARIO: 'Funcionário(a)',
      VISITANTE: 'Visitante'
    }

    return vinculos[String(vinculo).toUpperCase()] || vinculo || 'Não informado'
  }

  function classeVinculo(vinculo = '') {
    return normalizarTexto(vinculo)
  }

  function ehAluno() {
    return formulario.tipo_vinculo === 'ALUNO'
  }

  function ehVisitante() {
    return formulario.tipo_vinculo === 'VISITANTE'
  }

  function possuiEmailInstitucional() {
    return ['ALUNO', 'PROFESSOR', 'FUNCIONARIO'].includes(
      formulario.tipo_vinculo
    )
  }

  function rotuloCampoDocumento(vinculo) {
    return String(vinculo).toUpperCase() === 'VISITANTE'
      ? 'CPF'
      : 'CPF ou CGU'
  }

  function identificarDocumento(vinculo, documento) {
    if (String(vinculo).toUpperCase() === 'VISITANTE') {
      return 'CPF'
    }

    const quantidadeDigitos =
      String(documento || '').replace(/\D/g, '').length

    if (quantidadeDigitos === 11) {
      return 'CPF'
    }

    if (quantidadeDigitos === 9) {
      return 'CGU'
    }

    return 'Documento'
  }

  function placeholderDocumento(vinculo) {
    return String(vinculo).toUpperCase() === 'VISITANTE'
      ? 'Digite seu CPF'
      : 'Digite seu CPF ou CGU'
  }

  const termo = normalizarTexto(busca)
  const documentoBusca = busca.replace(/\D/g, '')

  const usuariosFiltrados = usuarios.filter(usuario => {
    const nome = normalizarTexto(usuario.nome)
    const documento = String(usuario.cpf_cgu || '').replace(/\D/g, '')
    const vinculo = normalizarTexto(formatarVinculo(usuario.tipo_vinculo))
    const curso = normalizarTexto(usuario.curso)
    const codigoBarras = String(usuario.cod_barras || '')

    return (
      nome.includes(termo) ||
      vinculo.includes(termo) ||
      curso.includes(termo) ||
      codigoBarras.includes(busca.trim()) ||
      (documentoBusca !== '' && documento.includes(documentoBusca))
    )
  })

  const quantidadeAlunos = usuarios.filter(
    usuario => String(usuario.tipo_vinculo).toUpperCase() === 'ALUNO'
  ).length

  const quantidadeProfessores = usuarios.filter(
    usuario => String(usuario.tipo_vinculo).toUpperCase() === 'PROFESSOR'
  ).length

  const quantidadeFuncionarios = usuarios.filter(
    usuario => String(usuario.tipo_vinculo).toUpperCase() === 'FUNCIONARIO'
  ).length

  const quantidadeVisitantes = usuarios.filter(
    usuario => String(usuario.tipo_vinculo).toUpperCase() === 'VISITANTE'
  ).length

  const documentoMaisRecente = documentosUsuario[0] || null

  const comprovanteMaisRecenteVisualizado =
    documentoMaisRecente !== null &&
    documentoVisualizadoId === documentoMaisRecente.id_documento

  function selecionarUsuario(usuario) {
    if (usuarioSelecionado === usuario.id_usuario) {
      setUsuarioSelecionado(null)
      setFormulario(formularioInicial)
      setMensagem('')
      setErro('')
      setErroDocumento('')
      return
    }

    setUsuarioSelecionado(usuario.id_usuario)
    setMensagem('')
    setErro('')
    setErroImagem('')
    setErroDocumento('')
    setDocumentosUsuario([])
    setDocumentoVisualizadoId(null)

    setFormulario({
      nome: usuario.nome || '',
      cpf_cgu: usuario.cpf_cgu || '',
      tipo_vinculo: String(usuario.tipo_vinculo || 'ALUNO').toUpperCase(),
      cod_barras: usuario.cod_barras || '',
      email_institucional: usuario.email_institucional || '',
      email_contato: usuario.email_contato || '',
      curso: usuario.curso || '',
      comprovante_matricula_conferido: Boolean(
        usuario.comprovante_matricula_conferido
      )
    })
  }

  function alterarCampo(evento) {
    const { name, value, type, checked } = evento.target

    if (name === 'tipo_vinculo') {
      setFormulario(anterior => {
        const quantidadeDigitos =
          String(anterior.cpf_cgu || '').replace(/\D/g, '').length

        const limparDocumento =
          value === 'VISITANTE' && quantidadeDigitos !== 11

        return {
          ...anterior,
          tipo_vinculo: value,
          cpf_cgu: limparDocumento ? '' : anterior.cpf_cgu,
          curso: value === 'ALUNO' ? anterior.curso : '',
          email_institucional:
            value === 'VISITANTE' ? '' : anterior.email_institucional,
          email_contato:
            value === 'VISITANTE' ? anterior.email_contato : '',
          comprovante_matricula_conferido:
            value === 'ALUNO'
              ? anterior.comprovante_matricula_conferido
              : false
        }
      })

      return
    }

    setFormulario(anterior => ({
      ...anterior,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  function validarEmail() {
    return validarEmailUsuario({
      tipo_vinculo: formulario.tipo_vinculo,
      email_institucional: formulario.email_institucional,
      email_contato: formulario.email_contato
    })
  }

  async function visualizarDocumento(documento) {
    setErroDocumento('')
    setAbrindoDocumentoId(documento.id_documento)

    const novaJanela = window.open('about:blank', '_blank')

    if (!novaJanela) {
      setErroDocumento(
        'O navegador bloqueou a nova janela. Permita pop-ups para visualizar o comprovante.'
      )
      setAbrindoDocumentoId(null)
      return
    }

    try {
      novaJanela.opener = null
      novaJanela.document.title = 'Comprovante de matrícula'

      const resposta = await fetch(
        `${API_DOCUMENTOS}/${documento.id_documento}/arquivo`,
        {
          headers: {
            Authorization: autorizacao
          }
        }
      )

      if (resposta.status === 401 || resposta.status === 403) {
        throw new Error(
          'Sua sessão não está autorizada a abrir este comprovante.'
        )
      }

      if (resposta.status === 404) {
        throw new Error(
          'O arquivo não foi encontrado no armazenamento.'
        )
      }

      if (!resposta.ok) {
        throw new Error('Não foi possível abrir o comprovante.')
      }

      const arquivo = await resposta.blob()
      const urlTemporaria = URL.createObjectURL(arquivo)

      novaJanela.location.href = urlTemporaria

      window.setTimeout(() => {
        URL.revokeObjectURL(urlTemporaria)
      }, 120000)

      if (documentoMaisRecente?.id_documento === documento.id_documento) {
        setDocumentoVisualizadoId(documento.id_documento)
      }
    } catch (erroConsulta) {
      novaJanela.close()

      setErroDocumento(
        erroConsulta.message ||
        'Não foi possível abrir o comprovante.'
      )
    } finally {
      setAbrindoDocumentoId(null)
    }
  }

  async function atualizarUsuario(evento) {
    evento.preventDefault()

    if (!usuarioSelecionado) {
      return
    }

    const erroEmail = validarEmail()

    if (erroEmail) {
      setErro(erroEmail)
      setMensagem('')
      return
    }

    const usuarioOriginal = usuarios.find(
      item => item.id_usuario === usuarioSelecionado
    )

    const comprovanteJaConferido = Boolean(
      usuarioOriginal?.comprovante_matricula_conferido
    )

    const estaTentandoConferirAgora =
      ehAluno() &&
      formulario.comprovante_matricula_conferido &&
      !comprovanteJaConferido

    if (estaTentandoConferirAgora) {
      if (!documentoMaisRecente) {
        setErro(
          'Não é possível confirmar a matrícula porque nenhum comprovante está associado a este usuário.'
        )
        setMensagem('')
        return
      }

      if (!comprovanteMaisRecenteVisualizado) {
        setErro(
          'Abra o comprovante mais recente antes de marcar a matrícula como conferida.'
        )
        setMensagem('')
        return
      }
    }

    setSalvando(true)
    setErro('')
    setMensagem('')

    const aluno = ehAluno()
    const visitante = ehVisitante()
    const emailInstitucional = possuiEmailInstitucional()

    try {
      const resposta = await fetch(`${API}/${usuarioSelecionado}`, {
        method: 'PUT',
        headers: {
          Authorization: autorizacao,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nome: formulario.nome.trim(),
          cpf_cgu: formulario.cpf_cgu.trim(),
          tipo_vinculo: formulario.tipo_vinculo,
          cod_barras: formulario.cod_barras,
          email_institucional: emailInstitucional
            ? formulario.email_institucional.trim()
            : '',
          email_contato: visitante
            ? formulario.email_contato.trim()
            : '',
          curso: aluno ? formulario.curso.trim() : '',
          comprovante_matricula_conferido: aluno
            ? formulario.comprovante_matricula_conferido
            : false
        })
      })

      if (resposta.status === 401 || resposta.status === 403) {
        throw new Error('Sua sessão expirou. Entre novamente no sistema.')
      }

      if (!resposta.ok) {
        const detalhe = await resposta.text()
        throw new Error(
          detalhe || 'Não foi possível atualizar o cadastro.'
        )
      }

      const listaAtualizada = await carregarUsuarios()

      if (listaAtualizada) {
        const usuarioAtualizado = listaAtualizada.find(
          item => item.id_usuario === usuarioSelecionado
        )

        if (usuarioAtualizado) {
          setFormulario({
            nome: usuarioAtualizado.nome || '',
            cpf_cgu: usuarioAtualizado.cpf_cgu || '',
            tipo_vinculo: String(
              usuarioAtualizado.tipo_vinculo || 'ALUNO'
            ).toUpperCase(),
            cod_barras: usuarioAtualizado.cod_barras || '',
            email_institucional:
              usuarioAtualizado.email_institucional || '',
            email_contato: usuarioAtualizado.email_contato || '',
            curso: usuarioAtualizado.curso || '',
            comprovante_matricula_conferido: Boolean(
              usuarioAtualizado.comprovante_matricula_conferido
            )
          })
        }

        setMensagem('Cadastro atualizado com sucesso!')
      }
    } catch (erroAtualizacao) {
      setErro(
        erroAtualizacao.message || 'Erro ao atualizar o cadastro.'
      )
    } finally {
      setSalvando(false)
    }
  }

  function cancelarEdicao() {
    const usuario = usuarios.find(
      item => item.id_usuario === usuarioSelecionado
    )

    if (!usuario) {
      setUsuarioSelecionado(null)
      setFormulario(formularioInicial)
      return
    }

    setFormulario({
      nome: usuario.nome || '',
      cpf_cgu: usuario.cpf_cgu || '',
      tipo_vinculo: String(usuario.tipo_vinculo || 'ALUNO').toUpperCase(),
      cod_barras: usuario.cod_barras || '',
      email_institucional: usuario.email_institucional || '',
      email_contato: usuario.email_contato || '',
      curso: usuario.curso || '',
      comprovante_matricula_conferido: Boolean(
        usuario.comprovante_matricula_conferido
      )
    })

    setErro('')
    setMensagem('')
  }

  return (
    <section className="usuarios-container">
      <div className="usuarios-introducao">
        <div>
          <h1>Usuários</h1>
          <p>
            Consulte e gerencie os usuários cadastrados na Biblioteca Conectada.
          </p>
        </div>

        <button
          type="button"
          className="usuarios-atualizar"
          onClick={carregarUsuarios}
          disabled={carregando}
        >
          <RefreshCw size={16} />
          Atualizar
        </button>
      </div>

      <div className="usuarios-resumo">
        <article className="resumo-total">
          <div className="resumo-icone">
            <UsersRound size={21} />
          </div>
          <span>Total cadastrados</span>
          <strong>{usuarios.length}</strong>
          <small>Registros encontrados</small>
        </article>

        <article className="resumo-alunos">
          <div className="resumo-icone">
            <GraduationCap size={21} />
          </div>
          <span>Alunos</span>
          <strong>{quantidadeAlunos}</strong>
          <small>Vínculo acadêmico</small>
        </article>

        <article className="resumo-professores">
          <div className="resumo-icone">
            <Presentation size={21} />
          </div>
          <span>Professores</span>
          <strong>{quantidadeProfessores}</strong>
          <small>Vínculo docente</small>
        </article>

        <article className="resumo-funcionarios">
          <div className="resumo-icone">
            <BriefcaseBusiness size={21} />
          </div>
          <span>Funcionários</span>
          <strong>{quantidadeFuncionarios}</strong>
          <small>Vínculo institucional</small>
        </article>

        <article className="resumo-visitantes">
          <div className="resumo-icone">
            <UserRound size={21} />
          </div>
          <span>Visitantes</span>
          <strong>{quantidadeVisitantes}</strong>
          <small>Acesso como visitante</small>
        </article>
      </div>

      <section className="usuarios-cartao">
        <div className="usuarios-listagem-cabecalho">
          <div className="usuarios-titulo">
            <UsersRound size={21} />

            <div>
              <h2>Usuários cadastrados</h2>
              <p>
                Consulte os registros e selecione um usuário para visualizar
                ou atualizar suas informações.
              </p>
            </div>
          </div>

          <div className="usuarios-busca">
            <Search size={17} />

            <input
              type="search"
              value={busca}
              onChange={evento => setBusca(evento.target.value)}
              placeholder="Busque por..."
              aria-label="Buscar usuário"
            />
          </div>
        </div>

        {erro && (
          <p className="usuarios-mensagem erro" role="alert">
            {erro}
          </p>
        )}

        {carregando ? (
          <p className="usuarios-vazio">Carregando usuários...</p>
        ) : usuariosFiltrados.length === 0 ? (
          <p className="usuarios-vazio">
            {usuarios.length === 0
              ? 'Nenhum usuário cadastrado.'
              : 'Nenhum usuário encontrado para essa pesquisa.'}
          </p>
        ) : (
          <div className="usuarios-tabela-scroll">
            <table className="usuarios-tabela">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome completo</th>
                  <th>Documento</th>
                  <th>Tipo de vínculo</th>
                  <th>Curso</th>
                  <th>Código de barras</th>
                  <th aria-label="Selecionar usuário"></th>
                </tr>
              </thead>

              <tbody>
                {usuariosFiltrados.map(usuario => (
                  <tr
                    key={usuario.id_usuario}
                    className={
                      usuarioSelecionado === usuario.id_usuario
                        ? 'usuario-selecionado'
                        : ''
                    }
                    onClick={() => selecionarUsuario(usuario)}
                    onKeyDown={evento => {
                      if (evento.key === 'Enter' || evento.key === ' ') {
                        evento.preventDefault()
                        selecionarUsuario(usuario)
                      }
                    }}
                    tabIndex={0}
                    aria-selected={
                      usuarioSelecionado === usuario.id_usuario
                    }
                  >
                    <td>{usuario.id_usuario}</td>

                    <td className="usuarios-nome">
                      {usuario.nome || 'Não informado'}
                    </td>

                    <td className="usuarios-documento">
                      {usuario.cpf_cgu
                        ? `${identificarDocumento(usuario.tipo_vinculo, usuario.cpf_cgu)}: ${usuario.cpf_cgu}`
                        : 'Não informado'}
                    </td>

                    <td>
                      <span
                        className={`usuarios-vinculo ${classeVinculo(usuario.tipo_vinculo)}`}
                      >
                        {formatarVinculo(usuario.tipo_vinculo)}
                      </span>
                    </td>

                    <td>
                      {String(usuario.tipo_vinculo).toUpperCase() === 'ALUNO'
                        ? usuario.curso || '—'
                        : '—'}
                    </td>

                    <td className="usuarios-codigo">
                      {usuario.cod_barras || '—'}
                    </td>

                    <td className="usuarios-acao-linha">
                      {usuarioSelecionado === usuario.id_usuario
                        ? <ChevronUp size={17} />
                        : <ChevronDown size={17} />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="usuarios-total">
          Exibindo {usuariosFiltrados.length} de {usuarios.length} usuário(s).
        </p>
      </section>

      {usuarioSelecionado !== null && (
        <section className="usuarios-detalhes">
          <div className="usuarios-detalhes-cabecalho">
            <div className="usuarios-detalhes-titulo">
              <UserRound size={22} />

              <div>
                <h2>Dados do Usuário</h2>
                <p>
                  Consulte e atualize as informações do cadastro selecionado.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="usuarios-fechar-detalhes"
              onClick={() => {
                setUsuarioSelecionado(null)
                setFormulario(formularioInicial)
                setErro('')
                setErroImagem('')
                setErroDocumento('')
                setMensagem('')
              }}
              aria-label="Fechar dados do usuário"
            >
              <X size={19} />
            </button>
          </div>

          <form
            className="usuarios-formulario"
            onSubmit={atualizarUsuario}
          >
            <div className="usuarios-campo">
              <label htmlFor="usuario-id">ID do usuário</label>
              <input
                id="usuario-id"
                type="text"
                value={usuarioSelecionado}
                disabled
              />
            </div>

            <div className="usuarios-campo usuarios-campo-destaque">
              <label htmlFor="usuario-nome">Nome completo</label>
              <input
                id="usuario-nome"
                name="nome"
                value={formulario.nome}
                onChange={alterarCampo}
                required
              />
            </div>

            <div className="usuarios-campo">
              <label htmlFor="usuario-documento">
                {rotuloCampoDocumento(formulario.tipo_vinculo)}
              </label>
              <input
                id="usuario-documento"
                name="cpf_cgu"
                value={formulario.cpf_cgu}
                onChange={alterarCampo}
                placeholder={placeholderDocumento(formulario.tipo_vinculo)}
                maxLength={20}
                inputMode="numeric"
                required
              />
            </div>

            <div className="usuarios-campo">
              <label htmlFor="usuario-vinculo">Tipo de vínculo</label>
              <select
                id="usuario-vinculo"
                name="tipo_vinculo"
                value={formulario.tipo_vinculo}
                onChange={alterarCampo}
                required
              >
                <option value="ALUNO">Aluno(a)</option>
                <option value="PROFESSOR">Professor(a)</option>
                <option value="FUNCIONARIO">Funcionário(a)</option>
                <option value="VISITANTE">Visitante</option>
              </select>
            </div>

            {ehAluno() && (
              <div className="usuarios-campo">
                <label htmlFor="usuario-curso">Curso</label>
                <input
                  id="usuario-curso"
                  name="curso"
                  value={formulario.curso}
                  onChange={alterarCampo}
                />
              </div>
            )}

            <div className="usuarios-campo usuarios-campo-barcode">
              <label>Código de barras</label>

              <div className="usuarios-barcode-imagem">
                {imagemCodigoBarras ? (
                  <img
                    src={imagemCodigoBarras}
                    alt={`Código de barras do usuário ${usuarioSelecionado}`}
                  />
                ) : (
                  <span>
                    {erroImagem || 'Carregando código de barras...'}
                  </span>
                )}
              </div>

              <small>
                Identificador exclusivo: {formulario.cod_barras || 'Não informado'}
              </small>
            </div>

            {possuiEmailInstitucional() && (
              <div className="usuarios-campo">
                <label htmlFor="usuario-email-institucional">
                  E-mail institucional
                </label>
                <input
                  id="usuario-email-institucional"
                  name="email_institucional"
                  type="email"
                  value={formulario.email_institucional}
                  onChange={alterarCampo}
                  placeholder={
                    ehAluno()
                      ? 'nome@rede.ulbra.br'
                      : 'nome@ulbra.br'
                  }
                  maxLength={150}
                  required
                />
                <small>
                  {ehAluno()
                    ? 'Alunos devem utilizar exclusivamente o domínio @rede.ulbra.br.'
                    : 'Professores e funcionários devem utilizar exclusivamente o domínio @ulbra.br.'}
                </small>
              </div>
            )}

            {ehVisitante() && (
              <div className="usuarios-campo">
                <label htmlFor="usuario-email-contato">
                  E-mail para contato
                </label>
                <input
                  id="usuario-email-contato"
                  name="email_contato"
                  type="email"
                  value={formulario.email_contato}
                  onChange={alterarCampo}
                  placeholder="Digite o e-mail para contato"
                  maxLength={150}
                  required
                />
                <small>
                  Informe um endereço de e-mail válido. Não há restrição de domínio para visitantes.
                </small>
              </div>
            )}

            {ehAluno() && (
              <div className="usuarios-comprovante">
                <div className="usuarios-comprovante-cabecalho">
                  <div>
                    <strong>Comprovante de matrícula</strong>
                    <small>
                      Consulte o documento enviado antes de confirmar a conferência.
                    </small>
                  </div>

                  <FileText size={22} />
                </div>

                {carregandoDocumentos ? (
                  <p className="usuarios-documento-mensagem">
                    Buscando comprovantes...
                  </p>
                ) : documentosUsuario.length > 0 ? (
                  <div className="usuarios-documentos-lista">
                    {documentosUsuario.map((documento, indice) => (
                      <div
                        className="usuarios-documento-item"
                        key={documento.id_documento}
                      >
                        <div className="usuarios-documento-identificacao">
                          <FileText size={18} />

                          <div>
                            <strong>
                              {documento.nome_arquivo || 'Comprovante de matrícula'}
                            </strong>
                            <small>
                              {indice === 0
                                ? 'Documento mais recente'
                                : 'Documento anterior'}
                            </small>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="usuarios-documento-abrir"
                          onClick={() => visualizarDocumento(documento)}
                          disabled={
                            abrindoDocumentoId === documento.id_documento
                          }
                        >
                          <ExternalLink size={15} />
                          {abrindoDocumentoId === documento.id_documento
                            ? 'Abrindo...'
                            : 'Visualizar'}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="usuarios-documento-mensagem">
                    Nenhum comprovante foi localizado para este cadastro.
                    A situação de conferência já registrada será preservada.
                  </p>
                )}

                {erroDocumento && (
                  <p
                    className="usuarios-mensagem erro"
                    role="alert"
                  >
                    {erroDocumento}
                  </p>
                )}

                <div className="usuarios-comprovante-status">
                  <label>
                    <input
                      type="checkbox"
                      name="comprovante_matricula_conferido"
                      checked={formulario.comprovante_matricula_conferido}
                      onChange={alterarCampo}
                      disabled={
                        carregandoDocumentos ||
                        (
                          documentosUsuario.length === 0 &&
                          !formulario.comprovante_matricula_conferido
                        ) ||
                        (
                          !formulario.comprovante_matricula_conferido &&
                          !comprovanteMaisRecenteVisualizado
                        )
                      }
                    />
                    Comprovante de matrícula conferido
                  </label>

                  {!formulario.comprovante_matricula_conferido &&
                    documentoMaisRecente &&
                    !comprovanteMaisRecenteVisualizado && (
                      <small>
                        Abra o documento mais recente para liberar a confirmação.
                      </small>
                    )}

                  {comprovanteMaisRecenteVisualizado && (
                    <small className="usuarios-documento-visualizado">
                      Documento mais recente aberto nesta consulta.
                    </small>
                  )}
                </div>
              </div>
            )}

            {mensagem && (
              <p className="usuarios-mensagem sucesso">
                {mensagem}
              </p>
            )}

            {erro && (
              <p className="usuarios-mensagem erro">
                {erro}
              </p>
            )}

            <div className="usuarios-formulario-acoes">
              <button
                type="button"
                className="usuarios-cancelar"
                onClick={cancelarEdicao}
                disabled={salvando}
              >
                <X size={16} />
                Descartar alterações
              </button>

              <button
                type="submit"
                className="usuarios-salvar"
                disabled={salvando}
              >
                <Save size={16} />
                {salvando ? 'Salvando...' : 'Atualizar cadastro'}
              </button>
            </div>
          </form>
        </section>
      )}
    </section>
  )
}

export default Usuarios
