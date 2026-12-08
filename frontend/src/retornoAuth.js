export function avisoDoLink(endereco) {
  const url = new URL(endereco)
  const parametros = [url.searchParams, new URLSearchParams(url.hash.slice(1))]

  if (parametros.some((p) => p.get('error_code') === 'otp_expired')) {
    return 'O link de confirmação é inválido ou expirou. Solicite um novo e-mail de confirmação.'
  }
  if (parametros.some((p) => p.get('error') === 'access_denied')) {
    return 'Não foi possível confirmar o e-mail com este link. Solicite um novo e-mail de confirmação.'
  }
  return ''
}

export function erroDeReenvioPodeSerExibido(erro) {
  // Erros do provedor de e-mail podem indicar a existência de um cadastro pendente.
  return Boolean(erro && !erro.status)
}
