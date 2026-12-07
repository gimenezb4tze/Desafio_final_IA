import { supabase } from '../lib/supabase'

export async function entrar(email, senha) {
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
  if (error) throw error
}

export async function cadastrar(email, senha) {
  const { data, error } = await supabase.auth.signUp({ email, password: senha })
  if (error) throw error
  return data.session
}

export async function sair() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export function aoMudarSessao(callback) {
  const { data } = supabase.auth.onAuthStateChange((_evento, sessao) => {
    callback(sessao?.user ?? null)
  })
  return () => data.subscription.unsubscribe()
}

export async function sessaoAtual() {
  const { error } = await supabase.auth.getSession()
  if (error) throw error
}
