import { useState } from 'react'

import {
  LockKeyhole,
  UserRound,
  LogIn,
  ShieldCheck
} from 'lucide-react'

import '../styles/login.css'

const API_BASE = (
  import.meta.env.VITE_API_URL || 'http://localhost:8080'
).replace(/\/+$/, '')

function criarAutorizacao(usuario, senha) {
  const bytes = new TextEncoder().encode(`${usuario}:${senha}`)
  let binario = ''

  bytes.forEach(byte => {
    binario += String.fromCharCode(byte)
  })

  return `Basic ${window.btoa(binario)}`
}

function LoginOperador({ onLogin }) {
  const [usuario, setUsuario] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function entrar(evento) {
    evento.preventDefault()
    setErro('')

    if (!usuario.trim() || !senha) {
      setErro('Informe seu nome de usuário e sua senha.')
      return
    }

    setEnviando(true)

    try {
      const autorizacao = criarAutorizacao(usuario.trim(), senha)

      const resposta = await fetch(
        `${API_BASE}/api/operadores/me`,
        {
          method: 'GET',
          headers: {
            Authorization: autorizacao
          }
        }
      )

      if (resposta.status === 401) {
        throw new Error('Usuário ou senha incorretos.')
      }

      if (!resposta.ok) {
        throw new Error('Não foi possível realizar o acesso ao sistema.')
      }

      const perfil = await resposta.json()
      onLogin(autorizacao, perfil)

    } catch (erroLogin) {
      if (erroLogin instanceof TypeError) {
        setErro('Não foi possível conectar ao servidor. Tente novamente.')
      } else {
        setErro(erroLogin.message || 'Não foi possível realizar o login.')
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="login-layout">
      <div className="login-faixa-superior" />

      <section className="login-area">
        <div className="login-card">

          {/* Identidade visual: somente a logo centralizada */}
          <header className="login-identidade">
            <div className="login-marca">
              <img
                className="login-logo"
                src="/logo-biblioteca.png"
                alt="Logotipo da Biblioteca Conectada"
              />
            </div>
          </header>

          <div className="login-conteudo">
            <div className="login-divisoria" />

            <div className="login-titulo">
              <h2>Acesso do Operador</h2>
              <p>
                Entre com suas credenciais para acessar o painel do sistema.
              </p>
            </div>

            {/* RF09: autenticação do operador */}
            <form
              onSubmit={entrar}
              className="login-formulario"
            >
              <div className="login-campo">
                <label htmlFor="usuario">Usuário</label>

                <div className="login-input-wrapper">
                  <UserRound
                    size={19}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />

                  <input
                    id="usuario"
                    type="text"
                    value={usuario}
                    onChange={evento => setUsuario(evento.target.value)}
                    placeholder="Digite seu usuário"
                    autoComplete="username"
                    maxLength={60}
                    required
                  />
                </div>
              </div>

              <div className="login-campo">
                <label htmlFor="senha">Senha</label>

                <div className="login-input-wrapper">
                  <LockKeyhole
                    size={19}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />

                  <input
                    id="senha"
                    type="password"
                    value={senha}
                    onChange={evento => setSenha(evento.target.value)}
                    placeholder="Digite sua senha"
                    autoComplete="current-password"
                    required
                  />
                </div>
              </div>

              {erro && (
                <div className="login-erro" role="alert">
                  {erro}
                </div>
              )}

              <button
                type="submit"
                className="botao-login"
                disabled={enviando}
              >
                <LogIn
                  size={19}
                  strokeWidth={2}
                  aria-hidden="true"
                />

                {enviando ? 'Verificando acesso...' : 'Entrar'}
              </button>
            </form>

            {/* Acesso público ao formulário de cadastro */}
            <div
              className="login-cadastro-acesso"
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '5px',
                marginTop: '17px',
                padding: '12px 8px',
                textAlign: 'center',
                fontSize: '12px',
                lineHeight: 1.5
              }}
            >
              <span
                style={{
                  color: 'var(--cor-texto-secundario, #625D59)'
                }}
              >
                Precisa cadastrar um novo usuário?
              </span>

              <a
                href="/cadastro"
                style={{
                  color: 'var(--cor-vinho, #7E2429)',
                  fontWeight: 700,
                  textDecoration: 'underline',
                  textUnderlineOffset: '3px'
                }}
              >
                Acessar formulário de cadastro
              </a>
            </div>

            <div className="login-orientacao">
              <ShieldCheck
                size={19}
                strokeWidth={1.8}
                aria-hidden="true"
              />

              <p>
                Acesso restrito aos operadores cadastrados.
                Utilize seu nome de usuário e sua senha.
              </p>
            </div>
          </div>

          {/* Identificação institucional */}
          <footer className="login-rodape">
            <p>Sistema Integrado de Biblioteca — CEULP/ULBRA</p>
          </footer>
        </div>
      </section>
    </main>
  )
}

export default LoginOperador
