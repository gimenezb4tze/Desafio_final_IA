import { useEffect, useId, useRef, useState } from 'react'
import CartaoPerfilSocial from './CartaoPerfilSocial'
import { Espera } from './Interface'
import { buscarPerfilSocial, retirarPerfilSocial, salvarPerfilSocial } from './services/social'
import { competenciasCadastradas, linkProfissional } from './dadosSocial'
import './Social.css'

const perfilVazio = {
  visivel: false, nome: '', estudo: '', trabalho: '', habilidades: [], github: '', linkedin: '',
}

const campos = [
  { chave: 'nome', rotulo: 'Nome de exibição', maxLength: 80 },
  { chave: 'estudo', rotulo: 'Onde estuda', maxLength: 120 },
  { chave: 'trabalho', rotulo: 'Onde trabalha', maxLength: 120 },
  { chave: 'github', rotulo: 'Link do GitHub', inputMode: 'url', placeholder: 'https://github.com/seu-usuario' },
  { chave: 'linkedin', rotulo: 'Link do LinkedIn', inputMode: 'url', placeholder: 'https://www.linkedin.com/in/seu-perfil' },
]

function EditorSocial({ inicial, usuarioId, habilidadesSalvas, personalizacao }) {
  const id = useId()
  const formulario = useRef(null)
  const [perfil, setPerfil] = useState(inicial)
  const [publicado, setPublicado] = useState(inicial.visivel)
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState('')
  const [erro, setErro] = useState('')
  const [invalidos, setInvalidos] = useState({})
  const opcoes = competenciasCadastradas(habilidadesSalvas)
  const selecionadas = perfil.habilidades.filter((habilidade) => opcoes.includes(habilidade))

  function editar(chave, valor) {
    setPerfil((anterior) => ({ ...anterior, [chave]: valor }))
    setInvalidos((anteriores) => ({ ...anteriores, [chave]: '' }))
    setAviso('')
    setErro('')
  }

  async function salvar(evento) {
    evento.preventDefault()
    const dados = {
      ...perfil,
      nome: perfil.nome.trim(),
      estudo: perfil.estudo.trim(),
      trabalho: perfil.trabalho.trim(),
      habilidades: selecionadas,
      github: linkProfissional('github', perfil.github),
      linkedin: linkProfissional('linkedin', perfil.linkedin),
    }
    const falhas = {}
    if (dados.visivel && !dados.nome) falhas.nome = 'Informe o nome que será exibido no Social.'
    if (dados.github === null) falhas.github = 'Informe o link HTTPS de um perfil do GitHub.'
    if (dados.linkedin === null) falhas.linkedin = 'Informe o link HTTPS de um perfil pessoal do LinkedIn.'
    setInvalidos(falhas)
    setAviso('')
    setErro('')
    const primeiro = Object.keys(falhas)[0]
    if (primeiro) {
      formulario.current.elements.namedItem(primeiro).focus()
      return
    }

    setOcupado(true)
    try {
      await salvarPerfilSocial(usuarioId, dados)
      setPerfil(dados)
      setPublicado(dados.visivel)
      setAviso(dados.visivel ? 'Perfil salvo e visível no Social.' : 'Perfil salvo. A participação continua desativada.')
    } catch {
      setErro('Não foi possível salvar o perfil social. Tente novamente.')
    } finally {
      setOcupado(false)
    }
  }

  async function retirar() {
    setOcupado(true)
    setAviso('')
    setErro('')
    try {
      await retirarPerfilSocial(usuarioId)
      setPerfil((anterior) => ({ ...anterior, visivel: false }))
      setInvalidos((anteriores) => ({ ...anteriores, nome: '' }))
      setPublicado(false)
      setAviso('Seu perfil foi retirado do Social.')
      formulario.current?.querySelector('h2').focus()
    } catch {
      setErro('Não foi possível retirar seu perfil. Tente novamente.')
    } finally {
      setOcupado(false)
    }
  }

  return <div className="social-editor">
    <form ref={formulario} onSubmit={salvar} aria-labelledby={id + '-titulo'} noValidate>
      <h2 id={id + '-titulo'} tabIndex={-1}>Seu perfil no Social</h2>
      <p>Estudantes com conta no ImPulsa poderão ver os dados da prévia. Os campos de estudo, trabalho e links são opcionais.</p>
      <fieldset className="social-campos" disabled={ocupado}>
        {publicado
          ? <p>Seu perfil está visível no Social.</p>
          : <label className="social-escolha"><input type="checkbox" checked={perfil.visivel}
              onChange={(evento) => editar('visivel', evento.target.checked)} /> Aparecer na aba Social</label>}
        {campos.map(({ chave, rotulo, ...opcoesCampo }) => <div className="social-campo" key={chave}>
          <label htmlFor={id + chave}>{rotulo}</label>
          <input id={id + chave} name={chave} value={perfil[chave]} {...opcoesCampo}
            required={chave === 'nome' && perfil.visivel} aria-invalid={Boolean(invalidos[chave])}
            aria-describedby={invalidos[chave] ? id + chave + '-erro' : undefined}
            onChange={(evento) => editar(chave, evento.target.value)} />
          {invalidos[chave] && <p id={id + chave + '-erro'} role="alert">{invalidos[chave]}</p>}
        </div>)}
        <fieldset className="social-competencias" aria-describedby={id + '-competencias'}>
          <legend>Competências em destaque</legend>
          <p id={id + '-competencias'}>{opcoes.length
            ? 'Escolha quais habilidades salvas quer compartilhar.'
            : 'Cadastre e salve suas habilidades técnicas acima para escolher os destaques.'}</p>
          <div className="social-opcoes">
            {opcoes.map((habilidade) => <label className="social-escolha" key={habilidade}>
              <input type="checkbox" checked={selecionadas.includes(habilidade)}
                onChange={(evento) => editar('habilidades', evento.target.checked
                  ? [...selecionadas, habilidade] : selecionadas.filter((nome) => nome !== habilidade))} />
              {habilidade}
            </label>)}
          </div>
        </fieldset>
      </fieldset>
      <div className="social-acoes">
        <button className="btn-sec social-salvar" disabled={ocupado}>Salvar perfil social</button>
        {publicado && <button type="button" className="btn-sec" disabled={ocupado} onClick={retirar}>Retirar da aba Social</button>}
      </div>
      <p className="social-aviso" role="status">{ocupado ? 'Salvando perfil social…' : aviso}</p>
      {erro && <p className="social-erro" role="alert">{erro}</p>}
    </form>
    <div className="social-previa">
      <h3>Prévia do cartão</h3>
      <CartaoPerfilSocial previa perfil={{
        ...perfil, estudo: perfil.estudo.trim(), trabalho: perfil.trabalho.trim(),
        habilidades: selecionadas, personalizacao,
      }} />
    </div>
  </div>
}

export default function PerfilSocial({ usuarioId, habilidadesSalvas, personalizacao }) {
  const [estado, setEstado] = useState(null)
  const [tentativa, setTentativa] = useState(0)
  useEffect(() => {
    const controle = new AbortController()
    buscarPerfilSocial(usuarioId, controle.signal).then((dados) => {
      if (!controle.signal.aborted) setEstado(dados ?? perfilVazio)
    }).catch(() => {
      if (!controle.signal.aborted) setEstado('erro')
    })
    return () => controle.abort()
  }, [usuarioId, tentativa])

  if (!estado) return <p><Espera ativa texto="Carregando perfil social…" /></p>
  if (estado === 'erro') return <div className="social-estado">
    <h2>Seu perfil no Social</h2>
    <p role="alert">Não foi possível carregar as opções do Social.</p>
    <button className="btn-sec" onClick={() => { setEstado(null); setTentativa((atual) => atual + 1) }}>
      Tentar novamente
    </button>
  </div>
  return <EditorSocial inicial={estado} usuarioId={usuarioId}
    habilidadesSalvas={habilidadesSalvas} personalizacao={personalizacao} />
}
