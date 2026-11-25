const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validarEmailUsuario({
  tipo_vinculo,
  email_institucional,
  email_contato
}) {
  const tipo = String(tipo_vinculo || '')
    .trim()
    .toUpperCase()

  const tiposValidos = [
    'ALUNO',
    'PROFESSOR',
    'FUNCIONARIO',
    'VISITANTE'
  ]

  if (!tiposValidos.includes(tipo)) {
    return 'Selecione um tipo de vínculo válido.'
  }

  const email = String(
    tipo === 'VISITANTE'
      ? email_contato || ''
      : email_institucional || ''
  )
    .trim()
    .toLowerCase()

  if (!email) {
    return tipo === 'VISITANTE'
      ? 'Informe seu e-mail de contato.'
      : 'Informe seu e-mail institucional.'
  }

  if (email.length > 150) {
    return 'O e-mail deve ter no máximo 150 caracteres.'
  }

  if (!EMAIL_VALIDO.test(email)) {
    return 'Informe um endereço de e-mail válido.'
  }

  if (
    tipo === 'ALUNO' &&
    !email.endsWith('@rede.ulbra.br')
  ) {
    return 'Alunos devem utilizar um e-mail terminado em @rede.ulbra.br.'
  }

  if (
    ['PROFESSOR', 'FUNCIONARIO'].includes(tipo) &&
    !email.endsWith('@ulbra.br')
  ) {
    return 'Professores e funcionários devem utilizar um e-mail terminado em @ulbra.br.'
  }

  return ''
}
