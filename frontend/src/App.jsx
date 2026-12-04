import { useState } from 'react'
import { vagas, programas, cursos, todos } from './data'
import './App.css'
import logoIfsul from './assets/ifsul.png'
import codigoImg from './assets/codigo.png'

const ICONS = {
  inicio: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  vagas: 'M3 7h18v13H3z M9 7V4h6v3 M3 13h18',
  programas: 'M5 21V4 M5 4h12l-2 4 2 4H5',
  cursos: 'M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4z M20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z',
  mundi: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18',
  salvos: 'M6 3h12v18l-6-4-6 4z',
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
]

const bate = (item, q) =>
  (item.titulo + ' ' + item.org).toLowerCase().includes(q.toLowerCase())

function Linha({ item, meta, onVer }) {
  return (
    <li className="linha">
      <div className="linha-texto">
        <strong>{item.titulo}</strong>
        <span>{item.org}</span>
      </div>
      <div className="linha-meta">
        {meta.map((m, i) => (
          <span key={i}>{m}</span>
        ))}
      </div>
      <button className="btn-ver" onClick={() => onVer(item)}>
        Abrir
      </button>
    </li>
  )
}

function Cartao({ item, destaque, onVer }) {
  return (
    <li className={'cartao' + (destaque ? ' destaque' : '')}>
      <span className="faixa" />
      <div className="cartao-corpo">
        <span className="tipo">{item.kind}</span>
        <strong>{item.titulo}</strong>
        <span className="org">{item.org}</span>
        {destaque && <p className="resumo-card">{item.resumo}</p>}
        <div className="cartao-rodape">
          <span>Publicado em {item.data}</span>
          <button className="btn-ver" onClick={() => onVer(item)}>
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
      <select value={valor} onChange={(e) => onChange(e.target.value)}>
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

function Inicio({ q, onVer, irPara }) {
  const novas = todos.filter((i) => bate(i, q)).slice(0, 5)
  return (
    <>
      <section className="banner">
        <img src={codigoImg} alt="" />
        <div className="banner-texto">
          <h1 id="inicio">Oi, Aluno</h1>
          <p>
            O IFstart reúne vagas, programas de entrada e cursos gratuitos para
            alunos do curso técnico em Desenvolvimento de Sistemas. 
          </p>
          <div className="atalhos">
            <button className="stat" onClick={() => irPara('vagas')}>
              <b>{vagas.length}</b>
              <span>vagas</span>
            </button>
            <button className="stat" onClick={() => irPara('programas')}>
              <b>{programas.length}</b>
              <span>programas</span>
            </button>
            <button className="stat" onClick={() => irPara('cursos')}>
              <b>{cursos.length}</b>
              <span>cursos gratuitos</span>
            </button>
          </div>
        </div>
      </section>
      <h2>Novas hoje</h2>
      {novas.length === 0 ? (
        <Vazio texto="Nada encontrado. Tente outra palavra." />
      ) : (
        <ul className="cartoes">
          {novas.map((i, n) => (
            <Cartao key={i.id} item={i} destaque={n === 0} onVer={onVer} />
          ))}
        </ul>
      )}
      <aside className="mundi-bloco">
        <span>Ficou com dúvida? Pergunte no Mundi.</span>
        <a
          className="link"
          href="https://mundi.ifsul.edu.br/portal/sobre.php"
          target="_blank"
          rel="noopener noreferrer"
        >
          Conhecer o Mundi
        </a>


      </aside>
    </>
  )
}

function Vagas({ q, onVer }) {
  const [nivel, setNivel] = useState('')
  const [mod, setMod] = useState('')
  const lista = vagas.filter(
    (v) => bate(v, q) && (!nivel || v.nivel === nivel) && (!mod || v.modalidade === mod)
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
            <Linha key={v.id} item={v} meta={[v.local, v.nivel, v.data]} onVer={onVer} />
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
      <ul className="lista">
        {lista.map((p) => (
          <Linha
            key={p.id}
            item={p}
            meta={[
              <>Inscrições até <b className={p.status === 'Aberto' ? 'alerta' : ''}>{p.prazo}</b></>,
              <span className={'status ' + p.status.replace(' ', '')}>{p.status}</span>,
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
        <Filtro label="Tema" valor={tema} onChange={setTema} opcoes={['Programação', 'Web', 'Dados', 'Ferramentas']} />
      </div>
      <ul className="lista">
        {lista.map((c) => (
          <Linha key={c.id} item={{ ...c, org: c.plataforma }} meta={[c.horas, c.nivel]} onVer={() => onVer(c)} />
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
        
        <button>
        <a
          className="link"
          href="https://mundi.ifsul.edu.br/portal/sobre.php"
          target="_blank"
          rel="noopener noreferrer"
        >

          Mundi
        </a>
        </button>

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

function Detalhe({ item, salvo, onSalvar, onVoltar }) {
  const encerrado = item.status === 'Encerrado'
  return (
    <>
      <button className="link voltar" onClick={onVoltar}>
        Voltar
      </button>
      <h1>{item.titulo}</h1>
      <p className="sub">{item.org}</p>
      <p className="resumo">{item.resumo}</p>
      <h2>Requisitos</h2>
      <ul className="requisitos">
        {item.requisitos.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      {item.prazo && <p className="prazo">Inscrições até <b className="alerta">{item.prazo}</b></p>}
      <div className="acoes">
        <button className="btn-cta" disabled={encerrado}>
          {item.kind === 'Curso' ? 'Acessar curso' : 'Candidatar-se'}
        </button>
        <button className="btn-sec" onClick={() => onSalvar(item.id)}>
          {salvo ? 'Salvo' : 'Salvar'}
        </button>
      </div>
    </>
  )
}

function App() {
  const [pagina, setPagina] = useState('inicio')
  const [aberto, setAberto] = useState(null)
  const [q, setQ] = useState('')
  const [saved, setSaved] = useState(new Set())

  const irPara = (p) => {
    setPagina(p)
    setAberto(null)
  }
  const alternar = (id) =>
    setSaved((s) => {
      const n = new Set(s)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })

  const paginas = {
    inicio: <Inicio q={q} onVer={setAberto} irPara={irPara} />,
    vagas: <Vagas q={q} onVer={setAberto} />,
    programas: <Programas q={q} onVer={setAberto} />,
    cursos: <Cursos q={q} onVer={setAberto} />,
    mundi: <Mundi />,
    salvos: <Salvos saved={saved} onVer={setAberto} />,
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-topo">
          <img className="marca" src={logoIfsul} alt="IFSul" />
          <span className="logo">IFstart<span>&lt;/&gt;</span></span>
        </div>
        <nav>
          {NAV.map(([id, nome]) => (
            <button
              key={id}
              className={'nav-item' + (pagina === id ? ' ativo' : '')}
              onClick={() => irPara(id)}
              title={nome}
            >
              <Icon name={id} />
              <span>{nome}</span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="conteudo">
        <header className="topo">
          <label className="busca">
            <Icon name="busca" />
            <input
              placeholder="Buscar vagas, programas e cursos"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <span className="avatar" aria-label="Seu perfil">A</span>
        </header>
        <main className="pagina">
          {aberto ? (
            <Detalhe
              item={aberto}
              salvo={saved.has(aberto.id)}
              onSalvar={alternar}
              onVoltar={() => setAberto(null)}
            />
          ) : (
            paginas[pagina]
          )}
        </main>
      </div>
    </div>
  )
}

export default App