const calendario = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
})

export function diaBrasilia(agora = new Date()) {
  return Date.parse(calendario.format(agora)) / 86400000
}

export function lerRegistro(chave, padrao) {
  try { return JSON.parse(localStorage.getItem(chave)) ?? padrao }
  catch { return padrao }
}

export function contarSequencia(registro, hoje = diaBrasilia()) {
  if (!registro || ![0, 1].includes(hoje - registro.dia)) return 0
  return registro.total
}

export function registrarAbertura() {
  const dia = diaBrasilia()
  const anterior = lerRegistro('ifstart.atividade', null)
  if (anterior?.dia === dia) return anterior
  const registro = { dia, total: contarSequencia(anterior, dia) + 1 }
  localStorage.setItem('ifstart.atividade', JSON.stringify(registro))
  return registro
}
