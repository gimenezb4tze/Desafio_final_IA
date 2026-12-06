import { useEffect, useId, useRef, useState } from 'react'
import './Interface.css'

export function Espera({ texto, ativa }) {
  const [visivel, setVisivel] = useState(false)
  useEffect(() => {
    if (!ativa) return
    const timer = window.setTimeout(() => setVisivel(true), 240)
    return () => window.clearTimeout(timer)
  }, [ativa])
  return <>
    {ativa && visivel && <span className="bars-spinner" aria-hidden="true"><i /><i /><i /><i /></span>}
    <span role="status">{texto}</span>
  </>
}

export function LightRays() {
  return <div className="light-rays" aria-hidden="true"><span /></div>
}

export function FluidTooltip({ texto, children }) {
  const id = useId()
  const [dispensado, setDispensado] = useState(false)
  return <span className="fluid-tooltip" data-dispensado={dispensado}
    onPointerEnter={() => setDispensado(false)}
    onFocus={() => setDispensado(false)}
    onKeyDown={(evento) => { if (evento.key === 'Escape') setDispensado(true) }}>
    {children(id)}
    <span id={id} role="tooltip" className="fluid-tooltip-balao">{texto}</span>
  </span>
}

export function CopiarLink({ url }) {
  const [aviso, setAviso] = useState('')
  async function copiar() {
    try {
      await navigator.clipboard.writeText(url)
      setAviso('Link copiado.')
    } catch {
      setAviso('Não foi possível copiar. Abra a fonte oficial para acessar o endereço.')
    }
  }
  return <div className="copiar-link">
    <FluidTooltip texto="Copia o endereço publicado pela instituição.">
      {(id) => <button className="btn-sec" type="button" aria-describedby={id} onClick={copiar}>
        {aviso === 'Link copiado.' ? 'Copiado' : 'Copiar link'}
      </button>}
    </FluidTooltip>
    <span role="status" className="copiar-retorno">{aviso}</span>
  </div>
}

export function FlyingDropdown({ rotulo, valor, opcoes, onChange, disabled }) {
  const id = useId()
  const controle = useRef(null)
  const menu = useRef(null)
  const [aberto, setAberto] = useState(false)
  const [saidas, setSaidas] = useState(0)
  const atual = opcoes.find((opcao) => opcao.id === valor) ?? opcoes[0]
  const expandido = aberto && !disabled

  function fechar(restaurar = false) {
    setAberto(false)
    setSaidas((total) => total + 1)
    if (restaurar) controle.current.focus()
  }

  useEffect(() => {
    if (!expandido) return
    const alvo = menu.current.querySelector('[aria-checked="true"]') ?? menu.current.querySelector('button')
    alvo?.focus()
    function fora(evento) {
      if (!controle.current.contains(evento.target) && !menu.current.contains(evento.target)) {
        setAberto(false)
      }
    }
    document.addEventListener('pointerdown', fora)
    return () => document.removeEventListener('pointerdown', fora)
  }, [expandido])

  function aoTeclar(evento) {
    if (disabled) return
    if (evento.key === 'Escape' && expandido) {
      evento.stopPropagation()
      fechar(true)
    }
    if (['ArrowDown', 'ArrowUp'].includes(evento.key)) {
      evento.preventDefault()
      if (!expandido) {
        setAberto(true)
        return
      }
      const itens = [...menu.current.querySelectorAll('button')]
      const passo = evento.key === 'ArrowDown' ? 1 : -1
      itens[(itens.indexOf(document.activeElement) + passo + itens.length) % itens.length].focus()
    }
  }

  return <div className="flying-dropdown" onKeyDown={aoTeclar} onBlur={(evento) => {
    if (expandido && evento.relatedTarget && !evento.currentTarget.contains(evento.relatedTarget)) fechar()
  }}>
    <span id={id + '-rotulo'}>{rotulo}</span>
    <button ref={controle} id={id + '-botao'} type="button" className="flying-controle"
      aria-labelledby={id + '-rotulo ' + id + '-botao'} aria-expanded={expandido}
      aria-controls={id + '-opcoes'} disabled={disabled}
      onClick={() => expandido ? fechar() : setAberto(true)}>
      {atual.nome}<svg className="flying-seta" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
    </button>
    <div ref={menu} id={id + '-opcoes'} role="radiogroup" aria-labelledby={id + '-rotulo'}
      className="flying-opcoes" hidden={!expandido}>
      {opcoes.map((opcao) => <button key={opcao.id} type="button" role="radio" tabIndex={-1}
        aria-checked={valor === opcao.id} onClick={() => { onChange(opcao.id); fechar(true) }}>
        {opcao.nome}{valor === opcao.id && <span aria-hidden="true">✓</span>}
      </button>)}
    </div>
    {saidas > 0 && !expandido && <span key={saidas} className="flying-particulas" aria-hidden="true"><i /><i /><i /></span>}
  </div>
}
