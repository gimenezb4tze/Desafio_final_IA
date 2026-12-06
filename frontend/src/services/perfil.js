import { supabase } from '../lib/supabase'

export async function buscarPerfil(usuarioId) {
  const { data, error } = await supabase
    .from('perfis')
    .select('habilidades, interesses, modalidade, personalizacao')
    .eq('id', usuarioId)
    .maybeSingle()
  if (error) throw error
  return data
}

async function gravar(usuarioId, campos) {
  const { error } = await supabase.from('perfis').upsert({
    id: usuarioId,
    ...campos,
    atualizado_em: new Date().toISOString(),
  }, { defaultToNull: false })
  if (error) throw error
}

export function salvarPerfil(usuarioId, { habilidades, interesses, modalidade }) {
  return gravar(usuarioId, { habilidades, interesses, modalidade })
}

export function salvarPersonagem(usuarioId, personalizacao) {
  return gravar(usuarioId, { personalizacao })
}
