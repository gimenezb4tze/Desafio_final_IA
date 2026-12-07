import { supabase } from '../lib/supabase'

export async function buscarPerfilSocial(usuarioId, sinal) {
  const { data, error } = await supabase.from('perfis')
    .select('visivel:social_visivel, nome:social_nome, estudo:social_estudo, trabalho:social_trabalho, habilidades:social_habilidades, github:social_github, linkedin:social_linkedin')
    .eq('id', usuarioId)
    .abortSignal(sinal)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function salvarPerfilSocial(usuarioId, perfil) {
  const { error } = await supabase.from('perfis').upsert({
    id: usuarioId,
    social_visivel: perfil.visivel,
    social_nome: perfil.nome,
    social_estudo: perfil.estudo,
    social_trabalho: perfil.trabalho,
    social_habilidades: perfil.habilidades,
    social_github: perfil.github,
    social_linkedin: perfil.linkedin,
  }, { defaultToNull: false })
  if (error) throw error
}

export async function retirarPerfilSocial(usuarioId) {
  const { error } = await supabase.from('perfis')
    .update({ social_visivel: false })
    .eq('id', usuarioId)
  if (error) throw error
}

export async function listarPerfisSociais(sinal) {
  const { data, error } = await supabase.rpc('listar_perfis_sociais').abortSignal(sinal)
  if (error) throw error
  return data
}
