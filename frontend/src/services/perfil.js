import { supabase } from '../lib/supabase'

export async function buscarPerfil(usuarioId) {
  const { data, error } = await supabase
    .from('perfis')
    .select('habilidades, interesses, modalidade')
    .eq('id', usuarioId)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function salvarPerfil(usuarioId, { habilidades, interesses, modalidade }) {
  const { error } = await supabase.from('perfis').upsert({
    id: usuarioId,
    habilidades,
    interesses,
    modalidade,
    atualizado_em: new Date().toISOString(),
  })
  if (error) throw error
}
