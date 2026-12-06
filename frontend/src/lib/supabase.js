import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const chave = import.meta.env.VITE_SUPABASE_KEY?.trim()

function chavePublica(valor) {
  if (valor?.startsWith('sb_publishable_') && valor.length > 'sb_publishable_'.length) return true
  try {
    const payload = valor.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
    return JSON.parse(atob(payload)).role === 'anon'
  } catch {
    return false
  }
}

function criarCliente() {
  if (!chavePublica(chave)) return null
  const endereco = URL.parse(url ?? '')
  if (!endereco) return null
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(endereco.hostname)
  if (endereco.protocol !== 'https:' && !(local && endereco.protocol === 'http:')) return null
  return createClient(endereco.origin, chave)
}

export const supabase = criarCliente()
