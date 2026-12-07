const contaGitHub = /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i
const contaLinkedIn = /^\/in\/((?:[a-z0-9_-]|%[a-f0-9]{2})+)\/?$/i

export function linkProfissional(rede, valor) {
  const texto = valor.trim()
  if (!texto) return ''
  const url = URL.parse(texto)
  if (!url || url.protocol !== 'https:' || url.username || url.password || url.port) return null

  if (rede === 'github' && ['github.com', 'www.github.com'].includes(url.hostname)) {
    const conta = url.pathname.slice(1).replace(/\/$/, '')
    return contaGitHub.test(conta) ? `https://github.com/${conta}` : null
  }
  if (rede === 'linkedin' && /^(?:[a-z]{2,3}\.)?linkedin\.com$/.test(url.hostname)) {
    const perfil = url.pathname.match(contaLinkedIn)
    const link = perfil && `https://www.linkedin.com/in/${perfil[1]}`
    return link && link.length <= 240 ? link : null
  }
  return null
}

export function competenciasCadastradas(texto) {
  return [...new Set(texto.split(/[,;\n]+/).map((nome) => nome.replace(/^[ \t\r\n]+|[ \t\r\n]+$/g, '')).filter(Boolean))]
}
