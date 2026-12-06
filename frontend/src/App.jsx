import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { vagas, programas, cursos, todos, situacaoDaOferta } from './data'
import './App.css'
import Horas from './Horas'
import Perfil from './Perfil'
import { lerRegistro, registrarAbertura } from './atividade'
import logoIfsul from './assets/logo-circuito.svg'
import Landing from './Landing'
import Login from './Login'
import { CopiarLink, FluidTooltip } from './Interface'
import { aoMudarSessao, sessaoAtual, sair } from './services/auth'
import { buscarPerfil } from './services/perfil'

const PORTAL_EDITAIS_CAMPUS = 'https://www.sapucaia.ifsul.edu.br/editaisedocumentos'

const ICONS = {
  inicio: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  vagas: 'M3 7h18v13H3z M9 7V4h6v3 M3 13h18',
  programas: 'M5 21V4 M5 4h12l-2 4 2 4H5',
  cursos: 'M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4z M20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z',
  mundi: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18',
  salvos: 'M6 3h12v18l-6-4-6 4z',
  horas: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M12 7v5l3 2',
  perfil: 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8 M4 21a8 8 0 0 1 16 0',
  busca: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14z M20 20l-4-4',
  recolher: 'M15 6l-6 6 6 6',
}

function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  )
}

const NAV = [
  ['inicio', 'Início'],
  ['vagas', 'Vagas'],
  ['programas', 'Programas'],
  ['cursos', 'Cursos'],
  ['mundi', 'Mundi'],
  ['salvos', 'Salvos'],
  ['horas', 'Horas complementares'],
  ['perfil', 'Perfil'],
]

const bate = (item, q) =>
  (item.titulo + ' ' + item.org).toLowerCase().includes(q.toLowerCase())

const Favoritos = createContext(new Set())

function Linha({ item, meta, onVer }) {
  const salvo = useContext(Favoritos).has(item.id)
  return (
    <li className="linha">
      <div className="linha-texto">
        <strong>{item.titulo}</strong>
        <span>{item.org}</span>
        {salvo && <span>Salvo</span>}
        {!item.fonte && <span>Exemplo de demonstração</span>}
      </div>
      <div className="linha-meta">
        {meta.map((m, i) => (
          <span key={i}>{m}</span>
        ))}
      </div>
      <button className="btn-ver" data-item={item.id} aria-label={'Abrir ' + item.titulo + ' · ' + item.org} onClick={() => onVer(item)}>
        Abrir
      </button>
    </li>
  )
}

function Cartao({ item, destaque, onVer }) {
  const salvo = useContext(Favoritos).has(item.id)
  return (
    <li className={'cartao' + (destaque ? ' destaque' : '')}>
      <span className="tipo">{item.kind}</span>
      <div className="cartao-corpo">
        <strong>{item.titulo}</strong>
        <span className="org">{item.org}</span>
        {salvo && <span>Salvo</span>}
        {destaque && <p className="resumo-card">{item.resumo}</p>}
        <div className="cartao-rodape">
          <span>{item.fonte ? 'Consultado em' : 'Exemplo de demonstração ·'} {item.data}</span>
          <button className="btn-ver" data-item={item.id} aria-label={'Abrir ' + item.titulo + ' · ' + item.org} onClick={() => onVer(item)}>
            Ver
          </button>
        </div>
      </div>
    </li>
  )
}

function Filtro({ label, valor, opcoes, onChange }) {
  return (
    <label className="filtro">
      {label}
      <select aria-label={label} value={valor} onChange={(e) => onChange(e.target.value)}>
        <option value="">Todos</option>
        {opcoes.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  )
}

function Vazio({ texto }) {
  return <p className="vazio">{texto}</p>
}

function Inicio({ q, onVer, topo }) {
  const novas = todos.filter((i) => bate(i, q)).slice(0, 5)
  return (
    <Landing
      topo={topo}
      totais={{ vagas: vagas.length, programas: programas.length, cursos: cursos.length }}
    >
      {novas.length === 0 ? (
        <Vazio texto="Nada encontrado. Tente outra palavra." />
      ) : (
        <ul className="cartoes">
          {novas.map((i, n) => (
            <Cartao key={i.id} item={i} destaque={n === 0} onVer={onVer} />
          ))}
        </ul>
      )}
    </Landing>
  )
}

function Vagas({ q, onVer }) {
  const [nivel, setNivel] = useState('')
  const [mod, setMod] = useState('')
  const lista = vagas.filter(
    (v) => bate(v, q) && (!nivel || v.nivel === nivel) && (!mod || (v.modalidadeRotulo ?? v.modalidade) === mod)
  )
  return (
    <>
      <h1 id="vagas">Vagas</h1>
      <div className="filtros">
        <Filtro label="Nível" valor={nivel} onChange={setNivel} opcoes={['Aprendiz', 'Estágio', 'Júnior']} />
        <Filtro label="Modalidade" valor={mod} onChange={setMod} opcoes={['Presencial', 'Híbrido', 'Remoto']} />
      </div>
      {lista.length === 0 ? (
        <Vazio texto="Nenhuma vaga com esses filtros. Limpe um deles." />
      ) : (
        <ul className="lista">
          {lista.map((v) => (
            <Linha key={v.id} item={v} meta={[v.local, v.nivel, situacaoDaOferta(v) ?? 'Exemplo'].filter(Boolean)} onVer={onVer} />
          ))}
        </ul>
      )}
    </>
  )
}

function Programas({ q, onVer }) {
  const lista = programas.filter((p) => bate(p, q))
  return (
    <>
      <h1 id="programas">Programas</h1>
      {lista.length === 0 && <Vazio texto="Nenhum programa encontrado. Tente outra busca." />}
      <ul className="lista">
        {lista.map((p) => (
          <Linha
            key={p.id}
            item={p}
            meta={[
              p.prazo ? <>Inscrições até <b className={p.status === 'Aberto' ? 'alerta' : ''}>{p.prazo}</b></> : 'Sem prazo publicado',
              <span className={'status ' + situacaoDaOferta(p).replace(' ', '')}>{situacaoDaOferta(p)}</span>,
            ]}
            onVer={onVer}
          />
        ))}
      </ul>
    </>
  )
}

function Cursos({ q, onVer }) {
  const [tema, setTema] = useState('')
  const lista = cursos.filter((c) => bate(c, q) && (!tema || c.tema === tema))
  return (
    <>
      <h1 id="cursos">Cursos gratuitos</h1>
      <div className="filtros">
        <Filtro label="Tema" valor={tema} onChange={setTema} opcoes={[...new Set(cursos.map((curso) => curso.tema).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'))} />
      </div>
      {lista.length === 0 && <Vazio texto="Nenhum curso encontrado. Limpe a busca ou o filtro." />}
      <ul className="lista">
        {lista.map((c) => (
          <Linha key={c.id} item={c} meta={[c.horas, situacaoDaOferta(c)].filter(Boolean)} onVer={onVer} />
        ))}
      </ul>
    </>
  )
}

function Mundi() {
  return (
    <>
      <h1 id="mundi">Mundi</h1>
      <div className="texto">
        <h2>O que é</h2>
        <p>Um espaço para tirar dúvidas e trocar ideias com outros alunos sobre vagas, cursos e carreira.</p>
        <h2>Como usar</h2>
        <p>Entre, escolha um assunto e faça sua pergunta. Quem já passou por isso responde.</p>

        <a
          className="btn-cta"
          href="https://mundi.ifsul.edu.br/portal/sobre.php"
          target="_blank"
          rel="noopener noreferrer"
        >
          Mundi
        </a>
      </div>
    </>
  )
}

function Salvos({ saved, onVer }) {
  const lista = todos.filter((i) => saved.has(i.id))
  return (
    <>
      <h1>Salvos</h1>
      {lista.length === 0 ? (
        <Vazio texto="Você ainda não salvou nada. Use o botão Salvar na página de uma vaga, programa ou curso." />
      ) : (
        <ul className="lista">
          {lista.map((i) => (
            <Linha key={i.id} item={i} meta={[i.kind, i.data]} onVer={onVer} />
          ))}
        </ul>
      )}
    </>
  )
}

function Detalhe({ item, salvo, onSalvar, onVoltar, onAtividade }) {
  const status = situacaoDaOferta(item)
  const mensagem = {
    Encerrado: 'Inscrições encerradas.',
    Histórico: 'Registro histórico. Oferta atual sem confirmação.',
    'A confirmar': 'Inscrições a confirmar com a instituição.',
  }[status]
  return (
    <>
      <button className="link voltar" onClick={onVoltar}>
        Voltar
      </button>
      <h1>{item.titulo}</h1>
      <p className="sub">{item.org}</p>
      <p>{item.fonte ? 'Fonte: ' + item.fonte + ' · Consulta: ' + item.data : 'Exemplo de demonstração'}</p>
      <p className="resumo">{item.resumo}</p>
      {item.evidenciaStatus && <p>{item.evidenciaStatus}</p>}
      {item.escolaridade === 'graduacao_obrigatoria' && <p>Esta vaga exige graduação.</p>}
      {item.escolaridade === 'ambigua' && <p>Confirme com o recrutador se a vaga aceita estudantes de TDS.</p>}
      {item.referencia && (
        <>
          <p>{item.referencia}</p>
          <p>
            Se o AVA estiver indisponível ou exibir erro de certificado, consulte os{' '}
            <a href={PORTAL_EDITAIS_CAMPUS} target="_blank" rel="noreferrer">editais do câmpus Sapucaia do Sul</a>{' '}
            para outras oportunidades.
          </p>
        </>
      )}
      {item.requisitos.length > 0 && <>
        <h2>Requisitos</h2>
        <ul className="requisitos">
          {item.requisitos.map((r) => <li key={r}>{r}</li>)}
        </ul>
      </>}
      {item.kind === 'Vaga' && status === 'Aberto' && !item.prazo && <p>Sem prazo de inscrição publicado.</p>}
      {item.conclusaoAte && <p>Conclusão até {item.conclusaoAte.split('-').reverse().join('/')}.
        {item.diasMinimosCertificado > 0 && ' Prazo mínimo para certificado: ' + item.diasMinimosCertificado + ' dias.'}
      </p>}
      {item.fonte && item.prazo && <p className="prazo">Inscrições até <b className="alerta">{item.prazo.split('-').reverse().join('/')}</b></p>}
      <div className="acoes">
        {item.url && status === 'Aberto' && item.escolaridade !== 'graduacao_obrigatoria' ? (
          <a className="btn-cta flow-button" href={item.url} target="_blank" rel="noreferrer" onClick={onAtividade}>
            {item.kind === 'Curso' ? 'Acessar curso' : item.kind === 'Vaga' ? 'Candidatar-se' : 'Acessar inscrição'}
          </a>
        ) : (
          <p>{mensagem ?? (item.url ? 'Confira os requisitos na fonte.' : item.fonte ? 'Destino oficial indisponível.' : 'Exemplo sem candidatura.')}
            {item.url && <> <a href={item.url} target="_blank" rel="noreferrer" onClick={onAtividade}>
              {item.referencia ? 'Consultar registro no AVA' : 'Consultar fonte oficial'}
            </a></>}
          </p>
        )}
        {item.url && <CopiarLink key={item.id} url={item.url} />}
        <button className="btn-sec" aria-pressed={salvo} aria-label={salvo ? 'Remover dos salvos' : 'Salvar oportunidade'} onClick={() => onSalvar(item.id)}>
          {salvo ? 'Salvo' : 'Salvar'}
        </button>
      </div>
    </>
  )
}

function lerDestino() {
  const [aba, id] = window.location.hash.slice(1).split('/')
  return {
    pagina: NAV.some(([chave]) => chave === aba) ? aba : 'inicio',
    aberto: todos.find((item) => item.id === id) ?? null,
  }
}

function lerSalvos(chave) {
  const ids = lerRegistro(chave, [])
  return new Set(Array.isArray(ids) ? ids : [])
}

function Aplicacao({ usuarioId }) {
  const [{ pagina, aberto }, setDestino] = useState(lerDestino)
  const destinoAnterior = useRef({ pagina, aberto })
  const principal = useRef(null)
  useEffect(() => {
    const anterior = destinoAnterior.current
    if (anterior.pagina === pagina && anterior.aberto === aberto) return
    destinoAnterior.current = { pagina, aberto }
    const origem = !aberto && anterior.pagina === pagina && anterior.aberto
      ? principal.current.querySelector('[data-item="' + CSS.escape(anterior.aberto.id) + '"]')
      : null
      ; (origem || principal.current).focus()
  }, [pagina, aberto])
  const [q, setQ] = useState('')
  const [perfil, setPerfil] = useState({ habilidades: '', interesses: '', modalidade: '' })
  const [estadoPerfil, setEstadoPerfil] = useState('carregando')
  const [tentativaPerfil, setTentativaPerfil] = useState(0)
  const chaveSalvos = 'ifstart.salvos.' + usuarioId
  const chaveAtividade = 'ifstart.atividade.' + usuarioId
  const [saved, setSaved] = useState(() => lerSalvos(chaveSalvos))
  const [aviso, setAviso] = useState('')
  const [atividade, setAtividade] = useState(() => lerRegistro(chaveAtividade, null))
  const abrirOficial = () => {
    try { setAtividade(registrarAbertura(chaveAtividade)) }
    catch { setAviso('O navegador não permitiu registrar a atividade.') }
  }

  useEffect(() => {
    const navegar = () => setDestino(lerDestino())
    const sincronizar = (event) => {
      if (!event.key || event.key === chaveSalvos) setSaved(lerSalvos(chaveSalvos))
      if (!event.key || event.key === chaveAtividade) setAtividade(lerRegistro(chaveAtividade, null))
    }
    window.addEventListener('hashchange', navegar)
    window.addEventListener('storage', sincronizar)
    return () => {
      window.removeEventListener('hashchange', navegar)
      window.removeEventListener('storage', sincronizar)
    }
  }, [chaveSalvos, chaveAtividade])

  useEffect(() => {
    let ativo = true
    buscarPerfil(usuarioId).then((dados) => {
      if (!ativo) return
      if (dados) setPerfil(dados)
      setEstadoPerfil('pronto')
    }).catch(() => {
      if (ativo) setEstadoPerfil('erro')
    })
    return () => { ativo = false }
  }, [usuarioId, tentativaPerfil])

  const recarregarPerfil = () => {
    setEstadoPerfil('carregando')
    setTentativaPerfil((atual) => atual + 1)
  }

  const encerrarSessao = () => {
    sair().catch(() => setAviso('Não foi possível sair. Tente novamente.'))
  }

  const irPara = (aba) => { window.location.assign('#' + aba) }
  const setAberto = (item) => {
    irPara(item ? pagina + '/' + item.id : pagina)
  }
  const alternar = (id) => {
    const novos = lerSalvos(chaveSalvos)
    if (novos.has(id)) novos.delete(id)
    else novos.add(id)
    try {
      localStorage.setItem(chaveSalvos, JSON.stringify([...novos]))
      setSaved(novos)
      setAviso('')
    } catch {
      setAviso('O navegador não permitiu atualizar seus favoritos.')
    }
  }

  const naHome = pagina === 'inicio' && !aberto
  const cabecalho = (
    <header className="topo">
      <label className="busca">
        <Icon name="busca" />
        <input
          placeholder="Buscar vagas, programas e cursos"
          aria-label="Buscar vagas, programas e cursos"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </label>
      <FluidTooltip texto="Edite seus interesses e seu personagem.">
        {(id) => <button className="avatar" aria-label="Abrir perfil" aria-describedby={id}
          onClick={() => irPara('perfil')}>{perfil.personalizacao?.nome?.[0]?.toLocaleUpperCase('pt-BR') || 'A'}</button>}
      </FluidTooltip>
    </header>
  )

  const paginas = {
    inicio: <Inicio q={q} onVer={setAberto} topo={cabecalho} />,
    vagas: <Vagas q={q} onVer={setAberto} />,
    programas: <Programas q={q} onVer={setAberto} />,
    cursos: <Cursos q={q} onVer={setAberto} />,
    mundi: <Mundi />,
    salvos: <Salvos saved={saved} onVer={setAberto} />,
    horas: <Horas />,
    perfil: <Perfil
      atividade={atividade} perfil={perfil} estado={estadoPerfil} usuarioId={usuarioId}
      onEditar={setPerfil} onVer={setAberto} onRecarregar={recarregarPerfil}
      onSalvarPersonagem={(personalizacao) => setPerfil((atual) => ({ ...atual, personalizacao }))}
    />,
  }

  return (
    <Favoritos.Provider value={saved}>
      <div className="app">
        <aside className="sidebar">
          <div className="sidebar-topo">
            <img className="marca" src={logoIfsul} alt="IFSul" />
            <span className="logo-texto"><span style={{ color: '#fff' }}>Im</span><span style={{ color: 'rgb(240, 134, 12)' }}>Pulsa</span></span>
          </div>
          <nav aria-label="Menu principal">
            {NAV.map(([id, nome]) => (
              <button
                key={id}
                className={'nav-item' + (pagina === id ? ' ativo' : '')}
                onClick={() => irPara(id)}
                title={nome}
                aria-current={pagina === id ? 'page' : undefined}
              >
                <Icon name={id} />
                <span>{nome}</span>
              </button>
            ))}
          </nav>

          <button className="nav-item sair" onClick={encerrarSessao} title="Sair">
            <span>Sair</span>
          </button>
        </aside>

        <div className="conteudo">
          {!naHome && cabecalho}
          <main className={'pagina' + (naHome ? ' pagina-inicio' : '')} ref={principal} tabIndex={-1}>
            {aviso && <p role="alert">{aviso}</p>}
            {aberto ? (
              <Detalhe
                item={aberto}
                salvo={saved.has(aberto.id)}
                onSalvar={alternar}
                onAtividade={abrirOficial}
                onVoltar={() => setAberto(null)}
              />
            ) : (
              paginas[pagina]
            )}
          </main>
        </div>
      </div >
    </Favoritos.Provider >
  )
}

export default function App() {
  const [usuario, setUsuario] = useState(undefined)
  const [erroSessao, setErroSessao] = useState('')

  useEffect(() => {
    let ativo = true
    const cancelar = aoMudarSessao((atual) => {
      setUsuario(atual)
      if (atual) setErroSessao('')
    })
    sessaoAtual().catch(() => {
      if (!ativo) return
      setErroSessao('Não foi possível verificar sua sessão. Tente entrar novamente.')
      setUsuario(null)
    })
    return () => {
      ativo = false
      cancelar()
    }
  }, [])

  if (usuario === undefined) return <main className="login-pagina"><p role="status">Verificando sessão…</p></main>
  if (!usuario) return <Login avisoSessao={erroSessao} />
  return <Aplicacao key={usuario.id} usuarioId={usuario.id} />
}
