import { useEffect, useRef, useState } from 'react'
import './Landing.css'
import codigoImg from './assets/codigo.png'

const CARTOES = [
    { chave: 'vagas', tag: '<Vaga />', titulo: 'Vagas', texto: 'Estágios e oportunidades de TI, com a data da última consulta e link direto para candidatura.' },
    { chave: 'programas', tag: '<Programa />', titulo: 'Programas', texto: 'Programas de entrada na área para quem ainda está construindo a primeira experiência.' },
    { chave: 'cursos', tag: '<Curso />', titulo: 'Cursos gratuitos', texto: 'Cursos sem custo para estudar no seu ritmo, entre uma aula e outra.' },
]

function useHalftone(ref) {
    useEffect(() => {
        const c = ref.current
        if (!c) return
        const ctx = c.getContext('2d')
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
        let W = 0, H = 0, dpr = 1, mx = 0.5, my = 0.5, sx = 0.5, sy = 0.5, raf = 0

        const resize = () => {
            dpr = Math.min(window.devicePixelRatio || 1, 2)
            W = c.clientWidth
            H = c.clientHeight
            c.width = Math.max(1, Math.round(W * dpr))
            c.height = Math.max(1, Math.round(H * dpr))
        }
        const mover = (e) => {
            const r = c.getBoundingClientRect()
            mx = (e.clientX - r.left) / Math.max(1, r.width)
            my = (e.clientY - r.top) / Math.max(1, r.height)
        }

        const draw = (ms) => {
            const t = ms / 1000
            sx += (mx - sx) * 0.06
            sy += (my - sy) * 0.06
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, W, H)
            const cell = W < 520 ? 8 : 10
            const R = Math.min(W, H) * 0.27
            const cx = W * 0.6 + (sx - 0.5) * 40
            const cy = H * 0.4 + (sy - 0.5) * 30
            const lx = Math.cos(t * 0.5 + (sx - 0.5) * 2)
            const ly = -0.55 + (sy - 0.5) * 0.6
            const lz = Math.sin(t * 0.5) * 0.5 + 0.9
            const ll = Math.hypot(lx, ly, lz)
            const Lx = lx / ll, Ly = ly / ll, Lz = lz / ll
            const ang = t * 0.3 + 0.5
            const ct = Math.cos(ang), st = Math.sin(ang)
            ctx.fillStyle = '#ffffff'
            for (let gy = cell / 2; gy < H; gy += cell) {
                for (let gx = cell / 2; gx < W; gx += cell) {
                    const nx = (gx - cx) / R
                    const ny = (gy - cy) / R
                    const d2 = nx * nx + ny * ny
                    let a
                    if (d2 < 1) {
                        const nz = Math.sqrt(1 - d2)
                        let l = nx * Lx + ny * Ly + nz * Lz
                        if (l < 0) l = 0
                        l += 0.1 * Math.sin(nx * 7 + t * 1.6) * Math.sin(ny * 7 - t * 1.2)
                        a = Math.max(0, Math.min(1, l * 1.05 + 0.08))
                    } else {
                        const d = Math.sqrt(d2)
                        a = Math.max(0, 1 - (d - 1) / 0.9)
                        a = a * a * 0.5
                    }
                    // anel em volta da esfera
                    const rx = nx * ct + ny * st
                    const ry = (-nx * st + ny * ct) / 0.32
                    const rd = Math.abs(Math.sqrt(rx * rx + ry * ry) - 1.55)
                    if (rd < 0.07 && (ry > 0 || d2 >= 1)) a = Math.max(a, 0.9 * (1 - rd / 0.07))
                    // apaga o lado esquerdo para o título ficar legível
                    a *= Math.min(1, gx / (W * 0.22))
                    if (a > 0.04) {
                        ctx.beginPath()
                        ctx.arc(gx, gy, cell * 0.55 * Math.sqrt(a), 0, 6.2832)
                        ctx.fill()
                    }
                }
            }
            if (!reduce) raf = requestAnimationFrame(draw)
        }

        resize()
        window.addEventListener('resize', resize)
        window.addEventListener('pointermove', mover)
        if (reduce) draw(2000)
        else raf = requestAnimationFrame(draw)

        return () => {
            cancelAnimationFrame(raf)
            window.removeEventListener('resize', resize)
            window.removeEventListener('pointermove', mover)
        }
    }, [ref])
}

function Marquee({ totais }) {
    const [pausado, setPausado] = useState(false)
    const faixa = (
        <ul>
            <li>{totais.vagas} vagas no catálogo</li>
            <li>{totais.programas} programas e projetos</li>
            <li>{totais.cursos} cursos gratuitos</li>
        </ul>
    )
    return <div className="lp-marquee" data-pausado={pausado}>
        <div className="lp-marquee-janela">
            <div className="lp-marquee-faixa">{faixa}<div aria-hidden="true">{faixa}</div></div>
        </div>
        <button type="button" onClick={() => setPausado(!pausado)}>{pausado ? 'Retomar faixa' : 'Pausar faixa'}</button>
    </div>
}

function rolar(e, id) {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}

export default function Landing({ topo, totais, children }) {
    const canvasRef = useRef(null)
    useHalftone(canvasRef)

   

    return (
        <div className="lp">
            <section className="lp-hero">
                <canvas ref={canvasRef} className="lp-canvas" aria-hidden="true" />
                <div className="lp-chip lp-flutua" style={{ top: '36%', right: '8%', animationDelay: '-2s' }}>{'<Vaga />'} Estágio em TI</div>
                <div className="lp-chip lp-flutua" style={{ top: '58%', right: '30%', animationDelay: '-4s' }}>{'<Curso />'} Gratuito</div>

                <div className="lp-topo">{topo}</div>

                <div className="lp-base">
                    <div className="lp-titulo-bloco">
                        <div className="lp-etiqueta lp-surge" style={{ animationDelay: '.1s' }}>
                            <em>//</em> Oi, Aluno<em >_</em>
                        </div>
                        <h1 className="lp-h1">
                            <span className="lp-linha" ><span style={{ animationDelay: '.15s' }}>Seu primeiro</span></span>
                            <span className="lp-linha"><span style={{ animationDelay: '.3s' }}>passo na <mark className="lp-highlight">TI</mark></span></span>
                            <span className="lp-linha"><span style={{ animationDelay: '.45s' }}>começa aqui</span><em className="lp-cursor">_</em></span>
                        </h1>
                    </div>
                    <div className="lp-lado lp-surge" style={{ animationDelay: '.9s' }}>
                        <p>Vagas, programas de entrada e cursos gratuitos para alunos do curso técnico em Desenvolvimento de Sistemas, reunidos em um só lugar.</p>
                        <div className="lp-botoes">
                            <a className="lp-btn lp-laranja flow-button" href="#vagas">Ver as vagas →</a>
                            <a className="lp-btn lp-contorno" href="#catalogo-lp" onClick={(e) => rolar(e, 'catalogo-lp')}>Como funciona</a>
                        </div>
                    </div>
                </div>
            </section>

            <Marquee totais={totais} />

            <section id="catalogo-lp" className="lp-secao lp-numeros">
                <img className="lp-fundo" src={codigoImg} alt="" />
                <div className="lp-etiqueta"><em>//</em> O que você encontra</div>
                <h2 className="lp-h2">Vagas, programas e cursos.</h2>
                <div className="lp-cartoes">
                    {CARTOES.map((c) => (
                        <a key={c.chave} className="lp-cartao" href={'#' + c.chave}>
                            <span className="lp-tag">{c.tag}</span>
                            <span className="lp-numero">{totais[c.chave]}</span>
                            <span className="lp-cartao-titulo">{c.titulo}</span>
                            <span className="lp-cartao-texto">{c.texto}</span>
                        </a>
                    ))}
                </div>
            </section>

            <section className="lp-secao lp-oport">
                <div className="lp-etiqueta"><em>//</em> Atualizadas por último</div>
                <h2 className="lp-h2">Oportunidades do catálogo</h2>
                {children}
            </section>

            <section className="lp-final lp-animated-gradient">
                <div className="lp-final-texto">
                    <div className="lp-etiqueta"><em>//</em> Ficou com dúvida?<em className="lp-cursor">_</em></div>
                    <h2 className="lp-h2 lp-branco">Pergunte no Mundi ou comece pelas vagas.</h2>
                </div>
                <div className="lp-botoes">
                    <a className="lp-btn lp-laranja lp-grande" href="#vagas">Explorar as vagas →</a>
                    <a className="lp-btn lp-contorno lp-grande" href="https://mundi.ifsul.edu.br/portal/sobre.php" target="_blank" rel="noopener noreferrer">Conhecer o Mundi</a>
                </div>
            </section>
        </div>
    )
}