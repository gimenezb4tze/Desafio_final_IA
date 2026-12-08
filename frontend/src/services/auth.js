import { supabase } from '../lib/supabase'
import { erroDeReenvioPodeSerExibido } from '../retornoAuth'

export async function entrar(email, senha) {
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
  if (error) throw error
}

export async function cadastrar(email, senha) {
  const { data, error } = await supabase.auth.signUp({ email, password: senha })
  if (['email_exists', 'user_already_exists'].includes(error?.code)) return null
  if (error) throw error
  return data.session
}

export async function reenviarConfirmacao(email) {
  const { error } = await supabase.auth.resend({ type: 'signup', email })
  if (erroDeReenvioPodeSerExibido(error)) throw error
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
