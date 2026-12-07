import base from '../../../dados/catalogo-if03.json'
import ia from '../../../analise/resultado-recomendacoes.json'
import { supabase } from './supabase'

export let catalogoPublico = { registros: base.registros, interpretacoes: ia.interpretacoes }

function pacoteValido(pacote) {
  if (pacote?.versao !== 1 || !pacote.execucao || !Array.isArray(pacote.registros)
    || !pacote.interpretacoes || pacote.registros.length === 0) return false
  const ids = new Set()
  for (const item of pacote.registros) {
    if (typeof item.id !== 'string' || ids.has(item.id) || typeof item.titulo !== 'string'
      || !['vaga', 'curso', 'projeto_ensino'].includes(item.tipo)
      || !['aberto', 'encerrado', 'historico'].includes(item.status)
      || !/^https:\/\//i.test(item.url_oficial ?? '')) return false
    if (item.tipo === 'vaga' && !pacote.interpretacoes[item.id]?.obrigatorias) return false
    ids.add(item.id)
  }
  return Object.keys(pacote.interpretacoes).length === pacote.registros.filter(r => r.tipo === 'vaga').length
}

export async function carregarCatalogoPublico() {
  if (!supabase || import.meta.env.VITE_CATALOGO_DINAMICO !== 'true') return
  try {
    const { data, error } = await supabase.from('catalogo_impulsa').select('pacote').eq('id', 1)
      .abortSignal(AbortSignal.timeout(3500)).maybeSingle()
    if (!error && pacoteValido(data?.pacote)) catalogoPublico = data.pacote
  } catch {
    // Em indisponibilidade, o catálogo revisado que veio no build continua acessível.
  }
}
