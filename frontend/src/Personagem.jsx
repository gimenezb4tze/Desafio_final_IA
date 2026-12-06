import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react'
import { Espera, FlyingDropdown } from './Interface'
import { salvarPersonagem } from './services/perfil'
import './Personagem.css'

const Folhas = lazy(() => import('falling-leaves/react').then(({ FallingLeaves }) => ({ default: FallingLeaves })))
const CORES = [
  { id: 'damasco', nome: 'Damasco', valor: '#ffac7f' },
  { id: 'lavanda', nome: 'Lavanda', valor: '#c6adff' },
  { id: 'menta', nome: 'Menta', valor: '#9ddec7' },
  { id: 'amarelo', nome: 'Amarelo', valor: '#f7ce71' },
]
const ACESSORIOS = [
  { id: 'nenhum', nome: 'Sem acessório' },
  { id: 'lenco', nome: 'Lenço' },
  { id: 'oculos', nome: 'Óculos' },
  { id: 'antena', nome: 'Antena' },
]
const CORES_FOLHAS = ['#fbb57e', '#dc743c', '#ffe1a6', '#af98e8']
const FORMAS_FOLHAS = ['ginkgo', 'maple']
const VELOCIDADE_FOLHAS = [1.2, 2.8]
const DURACAO_CELEBRACAO = 2700

function usePalcoVisivel(ref) {
  const [visivel, setVisivel] = useState(false)
  useEffect(() => {
    let noCampo = false
    const atualizar = () => setVisivel(noCampo && !document.hidden)
    const observador = new IntersectionObserver(([entrada]) => {
      noCampo = entrada.isIntersecting
      atualizar()
    })
    observador.observe(ref.current)
    document.addEventListener('visibilitychange', atualizar)
    return () => {
      observador.disconnect()
      document.removeEventListener('visibilitychange', atualizar)
    }
  }, [ref])
  return visivel
}

function Retrato({ cor, acessorio, celebrando }) {
  const palco = useRef(null)
  const visivel = usePalcoVisivel(palco)
  return <div className="personagem-palco" ref={palco} data-visivel={visivel}
    data-celebrando={celebrando} aria-hidden="true" style={{ '--cor-personagem': cor }}>
    <div className="personagem-orbita" />
    <div className="personagem-figura">
      <div className="personagem-sombra" />
      <div className="personagem-reacao">
        <div className="personagem-corpo">
          <span className="personagem-pe esquerdo" /><span className="personagem-pe direito" />
          <span className="personagem-braco esquerdo" /><span className="personagem-braco direito" />
          <div className="personagem-cabeca">
            <span className="personagem-testa">✦</span>
            <div className="personagem-visor">
              <span className="personagem-olho esquerdo" /><span className="personagem-olho direito" />
              <span className="personagem-boca" />
            </div>
            {acessorio === 'oculos' && <span className="personagem-oculos"><i /><i /></span>}
            {acessorio === 'antena' && <span className="personagem-antena" />}
          </div>
          {acessorio === 'lenco' && <span className="personagem-lenco" />}
        </div>
      </div>
    </div>
  </div>
}

function ChuvaDeFolhas() {
  const [permitir, setPermitir] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const consulta = matchMedia('(prefers-reduced-motion: reduce)')
    const atualizar = () => setPermitir(!consulta.matches)
    consulta.addEventListener('change', atualizar)
    return () => consulta.removeEventListener('change', atualizar)
  }, [])
  if (!permitir) return null
  return <div className="personagem-folhas" aria-hidden="true">
    <Suspense fallback={null}>
      <Folhas count={24} colors={CORES_FOLHAS} shapes={FORMAS_FOLHAS} speed={VELOCIDADE_FOLHAS} />
    </Suspense>
  </div>
}

function lerAparencia(dados) {
  return {
    cor: CORES.some(({ id }) => id === dados?.cor) ? dados.cor : 'damasco',
    acessorio: ACESSORIOS.some(({ id }) => id === dados?.acessorio) ? dados.acessorio : 'nenhum',
    nome: typeof dados?.nome === 'string' ? dados.nome : '',
    assinatura: dados?.assinatura === true,
  }
}

export default function Personagem({ usuarioId, personalizacao, onSalvar }) {
  const titulo = useId()
  const [edicao, setEdicao] = useState(() => lerAparencia(personalizacao))
  const [estado, setEstado] = useState('pronto')
  const [celebrando, setCelebrando] = useState(false)
  const aguardando = useRef(false)
  const salvo = lerAparencia(personalizacao)
  const cor = CORES.find(({ id }) => id === edicao.cor)
  const nome = edicao.nome.trim()
  const alterado = edicao.cor !== salvo.cor || edicao.acessorio !== salvo.acessorio
    || nome !== salvo.nome || edicao.assinatura !== salvo.assinatura
  const ocupada = estado === 'salvando'

  useEffect(() => {
    if (!celebrando) return
    const timer = window.setTimeout(() => setCelebrando(false), DURACAO_CELEBRACAO)
    return () => window.clearTimeout(timer)
  }, [celebrando])

  function editar(campo, valor) {
    setEdicao((anterior) => ({ ...anterior, [campo]: valor }))
    setEstado('pronto')
    setCelebrando(false)
  }

  async function salvar(evento) {
    evento.preventDefault()
    if (aguardando.current || !alterado) return
    aguardando.current = true
    setEstado('salvando')
    setCelebrando(false)
    const dados = { ...edicao, nome }
    try {
      await salvarPersonagem(usuarioId, dados)
      onSalvar(dados)
      setEdicao(dados)
      setEstado('salvo')
      setCelebrando(true)
    } catch {
      setEstado('erro')
    } finally {
      aguardando.current = false
    }
  }

  return <div className="personagem-painel" role="region" aria-labelledby={titulo}>
    <div className="personagem-previa">
      <Retrato cor={cor.valor} acessorio={edicao.acessorio} celebrando={celebrando} />
      <p className={'personagem-nome' + (edicao.assinatura && nome ? ' assinatura' : '')}>
        {nome || 'Seu personagem'}
      </p>
    </div>
    <form className="personagem-form" onSubmit={salvar}>
      <h2 id={titulo}>Personalize seu personagem</h2>
      <label className="personagem-campo">Nome do personagem
        <input maxLength={28} value={edicao.nome} disabled={ocupada}
          onChange={(evento) => editar('nome', evento.target.value)} />
      </label>
      <div className="personagem-opcoes">
        <fieldset disabled={ocupada} className="personagem-cores">
          <legend>Cor</legend>
          {CORES.map((opcao) => <label key={opcao.id} title={opcao.nome} style={{ '--amostra': opcao.valor }}>
            <input type="radio" name={titulo + '-cor'} value={opcao.id} aria-label={opcao.nome}
              checked={edicao.cor === opcao.id} onChange={() => editar('cor', opcao.id)} />
          </label>)}
        </fieldset>
        <FlyingDropdown rotulo="Acessório" valor={edicao.acessorio} opcoes={ACESSORIOS}
          disabled={ocupada} onChange={(valor) => editar('acessorio', valor)} />
      </div>
      <label className="personagem-assinar"><input type="checkbox" checked={edicao.assinatura} disabled={ocupada}
        onChange={(evento) => editar('assinatura', evento.target.checked)} />Exibir nome como assinatura</label>
      <div className="personagem-acoes">
        <button className="personagem-salvar flow-button" disabled={!alterado || ocupada}>
          {ocupada ? <Espera ativa texto="Salvando personagem…" /> : 'Salvar personagem'}
        </button>
        <button type="button" className="personagem-cancelar" disabled={!alterado || ocupada}
          onClick={() => { setEdicao(salvo); setEstado('pronto'); setCelebrando(false) }}>Cancelar</button>
      </div>
      <p role="status" className="personagem-aviso">{estado === 'salvo' ? 'Personagem salvo.' : ''}</p>
      {estado === 'erro' && <p role="alert" className="personagem-erro">Não foi possível salvar o personagem. Tente novamente.</p>}
    </form>
    {celebrando && <ChuvaDeFolhas />}
  </div>
}

export function FotoPersonagem({ personalizacao }) {
  const { cor, acessorio } = lerAparencia(personalizacao)
  return <Retrato cor={CORES.find(({ id }) => id === cor).valor} acessorio={acessorio} celebrando={false} />
}
