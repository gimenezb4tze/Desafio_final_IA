import { useEffect, useEffectEvent, useId, useRef, useState } from 'react'
import './Interface.css'

export function TituloAba({ id, icone, children }) {
  return <h1 id={id} className="catalogo-titulo">
    {icone}
    <span className="catalogo-barras" aria-hidden="true">//</span>
    <span>{children}</span>
  </h1>
}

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

// Adaptações de Flow Button e Copy Button do Spell UI (MIT). Veja SPELL-UI-LICENSE.txt.
export function FlowButton({ href, className = '', children, ...props }) {
  const Elemento = href ? 'a' : 'button'
  return <Elemento {...(href ? { href } : { type: 'button' })} {...props} className={`spell-flow ${className}`}>
    {children}
    <svg className="spell-flow-borda" aria-hidden="true">
      <rect x=".5" y=".5" />
    </svg>
  </Elemento>
}

export function CopyButton({ value, size = 'default' }) {
  const [estado, setEstado] = useState('')
  const copiado = estado === 'copiado'
  useEffect(() => {
    if (!copiado) return
    const timer = window.setTimeout(() => setEstado(''), 1500)
    return () => window.clearTimeout(timer)
  }, [copiado])

  async function copiar() {
    if (copiado) return
    try {
      await navigator.clipboard.writeText(value)
      setEstado('copiado')
    } catch {
      setEstado('erro')
    }
  }

  return <div className="copiar-link">
    <FluidTooltip texto={copiado ? 'Link copiado' : 'Copiar link'}>
      {() => <button className="spell-copy" type="button" aria-label="Copiar link"
        aria-disabled={copiado} data-size={size} data-copiado={copiado} onClick={copiar}>
        <svg className="spell-copy-icone" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="8" y="8" width="12" height="12" rx="2" />
          <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
        </svg>
        <svg className="spell-copy-sinal" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5 12 4 4L19 6" />
        </svg>
      </button>}
    </FluidTooltip>
    <span role="status" className="copiar-retorno">
      {copiado ? 'Link copiado.' : estado === 'erro' ? 'Não foi possível copiar. Abra a fonte oficial para acessar o endereço.' : ''}
    </span>
  </div>
}

const paletasFragmentos = [
  ['#7490d5', '#87a3e9', '#9cb1f1', '#536fc0', '#c2d0ff'],
  ['#b87953', '#f39b67', '#ffb37f', '#e08a6f', '#ffd0a9'],
  ['#7d69bc', '#a391e4', '#b9acf0', '#8f78c9', '#d5caff'],
  ['#5f9c92', '#79b7ab', '#a5dbce', '#69aeba', '#c3ebdf'],
]

function animarFragmentos(painel, canvas, saindo, cores) {
  const largura = painel.offsetWidth
  const altura = painel.offsetHeight
  const ctx = canvas.getContext('2d')
  if (!ctx || !largura || !altura) return

  const rect = painel.getBoundingClientRect()
  const zoom = rect.width / largura || 1
  const esquerda = Math.max(0, Math.min(54, rect.left / zoom))
  const direita = Math.max(0, Math.min(54, (window.innerWidth - rect.right) / zoom))
  const larguraCanvas = largura + esquerda + direita
  const alturaCanvas = altura + 100
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.style.left = `-${esquerda}px`
  canvas.style.width = `${larguraCanvas}px`
  canvas.style.height = `${alturaCanvas}px`
  canvas.width = Math.ceil(larguraCanvas * dpr)
  canvas.height = Math.ceil(alturaCanvas * dpr)
  ctx.scale(dpr, dpr)

  const celula = Math.max(5, Math.sqrt(largura * altura / 2700))
  const fragmentos = []
  for (let y = 0; y < altura; y += celula) {
    for (let x = 0; x < largura; x += celula) {
      if (Math.random() > .78 || (!saindo && y < altura * .73)) continue
      const espalhar = (x / largura - .5) * 54 + (Math.random() - .5) * 90
      fragmentos.push({
        x: esquerda + x, y, espalhar,
        queda: 20 + Math.random() * 76,
        tamanho: celula * (.56 + Math.random() * .43),
        atraso: (1 - y / altura) * .33 + Math.random() * .13,
        cor: cores[Math.floor(Math.random() * cores.length)],
      })
    }
  }

  const inicio = performance.now()
  const duracao = saindo ? 490 : 220
  let quadro
  function desenhar(agora) {
    const progresso = (agora - inicio) / duracao
    ctx.clearRect(0, 0, larguraCanvas, alturaCanvas)
    if (progresso >= 1) return
    for (const { x, y, espalhar, queda, tamanho, atraso, cor } of fragmentos) {
      if (progresso < atraso) continue
      const tempo = (progresso - atraso) / (1 - atraso)
      const distancia = saindo ? tempo : 1 - tempo
      ctx.globalAlpha = saindo ? Math.min(1, tempo * 12) * (1 - tempo ** 1.7) : .46 * (1 - tempo)
      ctx.fillStyle = cor
      ctx.fillRect(x + espalhar * distancia, y + queda * distancia ** 1.35, tamanho, tamanho)
    }
    quadro = requestAnimationFrame(desenhar)
  }
  quadro = requestAnimationFrame(desenhar)
  return () => {
    cancelAnimationFrame(quadro)
    ctx.clearRect(0, 0, larguraCanvas, alturaCanvas)
  }
}

export function FlyingDropdown({ rotulo, valor, opcoes, onChange, disabled, controleRef }) {
  const id = useId()
  const raiz = useRef(null)
  const controleInterno = useRef(null)
  const controle = controleRef ?? controleInterno
  const menu = useRef(null)
  const canvas = useRef(null)
  const [aberto, setAberto] = useState(false)
  const [saindo, setSaindo] = useState(false)
  const atual = opcoes.find((opcao) => opcao.id === valor) ?? opcoes[0]
  const cores = paletasFragmentos[opcoes.indexOf(atual) % paletasFragmentos.length]
  const expandido = aberto && !disabled

  function abrir() {
    setSaindo(false)
    setAberto(true)
  }

  function fechar(restaurar = false) {
    if (!expandido) return
    setSaindo(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    setAberto(false)
    if (restaurar) controle.current.focus()
  }

  const fecharFora = useEffectEvent((evento) => {
    if (!raiz.current.contains(evento.target)) fechar()
  })

  useEffect(() => {
    if (!expandido) return
    const alvo = menu.current.querySelector('[aria-checked="true"]') ?? menu.current.querySelector('button')
    alvo?.focus()
    const fora = (evento) => fecharFora(evento)
    document.addEventListener('pointerdown', fora)
    return () => document.removeEventListener('pointerdown', fora)
  }, [expandido])

  useEffect(() => {
    if (!expandido && !saindo) return
    const preferencia = matchMedia('(prefers-reduced-motion: reduce)')
    const limpar = preferencia.matches ? undefined : animarFragmentos(menu.current, canvas.current, saindo, cores)
    const timer = saindo ? window.setTimeout(() => setSaindo(false), 500) : undefined
    function parar(evento) {
      if (!evento.matches) return
      limpar?.()
      if (saindo) setSaindo(false)
    }
    preferencia.addEventListener('change', parar)
    return () => {
      window.clearTimeout(timer)
      preferencia.removeEventListener('change', parar)
      limpar?.()
    }
  }, [expandido, saindo, cores])

  function aoTeclar(evento) {
    if (disabled) return
    if (evento.key === 'Escape' && expandido) {
      evento.stopPropagation()
      fechar(true)
    }
    if (['ArrowDown', 'ArrowUp'].includes(evento.key)) {
      evento.preventDefault()
      if (!expandido) {
        abrir()
        return
      }
      const itens = [...menu.current.querySelectorAll('button')]
      const passo = evento.key === 'ArrowDown' ? 1 : -1
      itens[(itens.indexOf(document.activeElement) + passo + itens.length) % itens.length].focus()
    }
  }

  return <div ref={raiz} className="flying-dropdown" onKeyDown={aoTeclar} onBlur={(evento) => {
    if (expandido && evento.relatedTarget && !evento.currentTarget.contains(evento.relatedTarget)) fechar()
  }}>
    <span id={id + '-rotulo'}>{rotulo}</span>
    <button ref={controle} id={id + '-botao'} type="button" className="flying-controle"
      aria-labelledby={id + '-rotulo ' + id + '-botao'} aria-expanded={expandido}
      aria-controls={id + '-opcoes'} disabled={disabled}
      onClick={() => expandido ? fechar() : abrir()}>
      {atual.nome}<svg className="flying-seta" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
    </button>
    <div ref={menu} id={id + '-opcoes'} role="radiogroup" aria-labelledby={id + '-rotulo'}
      className="flying-opcoes" data-saindo={saindo} hidden={!expandido && !saindo}
      inert={!expandido} aria-hidden={!expandido}>
      {opcoes.map((opcao) => <button key={opcao.id} type="button" role="radio" tabIndex={-1}
        aria-checked={valor === opcao.id} onClick={() => { onChange(opcao.id); fechar(true) }}>
        {opcao.nome}{valor === opcao.id && <span aria-hidden="true">✓</span>}
      </button>)}
    </div>
    <canvas ref={canvas} className="flying-particulas" aria-hidden="true" hidden={!expandido && !saindo} />
  </div>
}
