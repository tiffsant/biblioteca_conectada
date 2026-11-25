import { Printer } from 'lucide-react'
import '../styles/carteirinha.css'

const nomesVinculo = {
  ALUNO: 'Aluno(a)',
  PROFESSOR: 'Professor(a)',
  FUNCIONARIO: 'Funcionário(a)',
  VISITANTE: 'Visitante'
}

function Carteirinha({ dados }) {
  if (!dados) {
    return null
  }

  const nomeVinculo =
    nomesVinculo[dados.tipoVinculo] || dados.tipoVinculo

  const imagemCodigo = dados.imagemCodigoBarras
    ? `data:image/png;base64,${dados.imagemCodigoBarras}`
    : null

  // Prioriza o documento integral, caso esteja disponível.
  const documento =
    dados.cpfCgu ||
    dados.cpf_cgu ||
    dados.cpf ||
    dados.cgu ||
    dados.cpfCguMascarado ||
    dados.cpf_cgu_mascarado ||
    ''

  function imprimirCarteirinha() {
    window.print()
  }

  return (
    <main className="carteirinha-pagina">
      <section
        className="carteirinha"
        aria-label="Carteirinha digital"
      >
        <div className="carteirinha-parte-superior">
          <header className="carteirinha-cabecalho">
            <div className="carteirinha-marca">
              <img
                src="/logo-biblioteca.png"
                alt="Logotipo da biblioteca"
              />
            </div>

            <p className="carteirinha-titulo">
              CARTEIRA DE
              <br />
              IDENTIFICAÇÃO
            </p>
          </header>

          <div className="carteirinha-dados">
            <div className="carteirinha-campo">
              <span>NOME</span>
              <strong>{dados.nome}</strong>
            </div>

            {dados.curso && (
              <div className="carteirinha-campo">
                <span>CURSO</span>
                <strong>{dados.curso}</strong>
              </div>
            )}

            <div className="carteirinha-inferior">
              <div className="carteirinha-campo">
                <span>CPF / CGU</span>
                <strong>{documento || 'Não informado'}</strong>
              </div>

              <div className="carteirinha-campo">
                <span>TIPO DE VÍNCULO</span>
                <strong>{nomeVinculo}</strong>
              </div>
            </div>
          </div>
        </div>

        <footer className="carteirinha-rodape">
          <div className="codigo-barras-area">
            {imagemCodigo ? (
              <img
                src={imagemCodigo}
                alt="Código de barras individual da carteirinha"
              />
            ) : (
              <p className="codigo-barras-indisponivel">
                Código de barras indisponível
              </p>
            )}
          </div>
        </footer>
      </section>

      <div className="carteirinha-acoes">
        <button
          type="button"
          className="botao-imprimir-carteirinha"
          onClick={imprimirCarteirinha}
        >
          <Printer size={18} aria-hidden="true" />
          Salvar ou imprimir carteirinha
        </button>

        <p>
          Na janela de impressão, selecione "Salvar como PDF" para guardar
          sua carteirinha digital.
        </p>
      </div>
    </main>
  )
}

export default Carteirinha
