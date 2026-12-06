import { supabase } from '../lib/supabase'

async function usuarioAtual() {
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) throw new Error('Faça login para salvar o perfil.')
  return data.user
}

export async function buscarPerfil() {
  const user = await usuarioAtual()
  const { data, error } = await supabase
    .from('perfis')
    .select('habilidades, interesses, modalidade')
    .eq('id', user.id)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function salvarPerfil({ habilidades, interesses, modalidade }) {
  const user = await usuarioAtual()
  const { error } = await supabase.from('perfis').upsert({
    id: user.id,
    habilidades,
    interesses,
    modalidade,
    atualizado_em: new Date().toISOString(),
  })
  if (error) throw error
}