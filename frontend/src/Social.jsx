import { useEffect, useRef, useState } from 'react'
import CartaoPerfilSocial from './CartaoPerfilSocial'
import { normalizar } from './habilidades'
import { Espera, TituloAba } from './Interface'
import { listarPerfisSociais } from './services/social'
import './Social.css'

export default function Social({ icone }) {
  const [busca, setBusca] = useState('')
  const [estado, setEstado] = useState(null)
  const [tentativa, setTentativa] = useState(0)
  const campo = useRef(null)

  useEffect(() => {
    let controle
    function carregar() {
      controle?.abort()
      const chamada = new AbortController()
      controle = chamada
      listarPerfisSociais(chamada.signal).then((perfis) => {
        if (!chamada.signal.aborted) setEstado({ perfis })
      }).catch(() => {
        if (!chamada.signal.aborted) setEstado({ erro: true })
      })
    }
    carregar()
    window.addEventListener('focus', carregar)
    return () => {
      controle.abort()
      window.removeEventListener('focus', carregar)
    }
  }, [tentativa])

  const consulta = normalizar(busca)
  const perfis = estado?.perfis ?? []
  const resultados = perfis.map((perfil, indice) => ({ perfil, indice })).filter(({ perfil }) =>
    [perfil.nome, ...perfil.habilidades].some((texto) => normalizar(texto).includes(consulta)))

  return <div className="social-pagina">
    <TituloAba icone={icone}>Social</TituloAba>
    <div className="social-barra">
      <label className="social-campo">Buscar por nome ou competência
        <input ref={campo} type="search" value={busca} onChange={(evento) => setBusca(evento.target.value)} />
      </label>
      <button type="button" className="btn-sec"
        onClick={() => setTentativa((atual) => atual + 1)}>Atualizar perfis</button>
    </div>
    {!estado && <p><Espera ativa texto="Carregando perfis…" /></p>}
    {estado?.erro && <p className="social-estado" role="alert">Não foi possível carregar os perfis. Tente atualizar a lista.</p>}
    {estado?.perfis && <>
      <p className={resultados.length ? 'social-contagem' : 'social-estado'} role="status">
        {perfis.length === 0 ? 'A comunidade ainda não tem perfis compartilhados.' :
          resultados.length === 0 ? 'Nenhum perfil encontrado para esta busca.' :
            resultados.length === 1 ? '1 perfil encontrado' : `${resultados.length} perfis encontrados`}
      </p>
      {perfis.length === 0 && <a href="#perfil">Configure seu perfil social</a>}
      {perfis.length > 0 && resultados.length === 0 && <button type="button" className="btn-sec"
        onClick={() => { setBusca(''); campo.current.focus() }}>Limpar busca</button>}
      {resultados.length > 0 && <ul className="social-grade" aria-label="Perfis compartilhados">
        {resultados.map(({ perfil, indice }) => <li key={indice}><CartaoPerfilSocial perfil={perfil} /></li>)}
      </ul>}
    </>}
  </div>
}
