import { supabase } from '../lib/supabase'

export async function entrar(email, senha) {
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
  if (error) throw error
}

export async function cadastrar(email, senha) {
  const { error } = await supabase.auth.signUp({ email, password: senha })
  if (error) throw error
}

export async function sair() {
  await supabase.auth.signOut()
}

export function aoMudarSessao(callback) {
  const { data } = supabase.auth.onAuthStateChange((_evento, sessao) => {
    callback(sessao?.user ?? null)
  })
  return () => data.subscription.unsubscribe()
}

export async function sessaoAtual() {
  const { data } = await supabase.auth.getSession()
  return data.session?.user ?? null
}