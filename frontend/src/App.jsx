import { createContext, Fragment, useContext, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { Link } from '@heroui/react/link'
import { vagas, programas, cursos, todos, situacaoDaOferta } from './data'
import './App.css'
import Horas from './Horas'
import Perfil from './Perfil'
import Social from './Social'
import PreviaSalvo, { TELA_ESTREITA } from './PreviaSalvo'
import MarcaOrganizacao from './MarcaOrganizacao'
import { habilidadesObrigatorias, interpretarVaga, lerHabilidades, normalizar, trechosAtendidos } from './habilidades'
import ListaPaginada, { ITENS_POR_PAGINA } from './PaginacaoCatalogo'
import { contarSequencia, lerRegistro, registrarAbertura } from './atividade'
import logoIfsul from './assets/logo-circuito.svg'
import Landing from './Landing'
import Login from './Login'
import { CopyButton, FlowButton, FlyingDropdown, TituloAba } from './Interface'
import { aoMudarSessao, sessaoAtual, sair } from './services/auth'
import { buscarPerfil } from './services/perfil'
import './Catalogo.css'
import { FotoPersonagem } from './Personagem'

const PORTAL_EDITAIS_CAMPUS = 'https://www.sapucaia.ifsul.edu.br/editaisedocumentos'

const ICONS = {
  inicio: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  vagas: 'M3 7h18v13H3z M9 7V4h6v3 M3 13h18',
  programas: 'M5 21V4 M5 4h12l-2 4 2 4H5',
  cursos: 'M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4z M20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z',
  mundi: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18',
  salvos: 'M6 3h12v18l-6-4-6 4z',
  horas: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M12 7v5l3 2',
  social: 'M9 4a3 3 0 1 0 0 6a3 3 0 0 0 0-6 M3 20v-2a6 6 0 0 1 12 0v2 M16 4a3 3 0 0 1 0 6 M17 13a5 5 0 0 1 4 5v2',
  perfil: 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8 M4 21a8 8 0 0 1 16 0',
  busca: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14z M20 20l-4-4',
  recolher: 'M15 6l-6 6 6 6',
  sair: 'M10 5H5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h5 M9 12h11m-4-4 4 4-4 4',
  lista: 'm3 6 1.5 1.5L7 5 M10 6h11 M3 12l1.5 1.5L7 11 M10 12h11 M3 18l1.5 1.5L7 17 M10 18h11',
  resumo: 'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h8',
  voltar: 'M20 12H4m7-7-7 7 7 7',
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
  ['social', 'Social'],
  ['perfil', 'Perfil'],
]

const bate = (item, q) =>
  (item.titulo + ' ' + item.org).toLowerCase().includes(q.toLowerCase())

const Favoritos = createContext(null)
const PRIMEIRAS_PAGINAS = { vagas: 1, programas: 1, salvos: 1 }
const itensSalvos = (saved) => todos.filter(({ id }) => saved.has(id))

function LinkPrograma({ children, onClick, className = "programa-link", ...props }) {
  return <Link {...props} className={className} onPress={onClick}>
    {children}<Link.Icon aria-hidden="true" />
  </Link>
}

function Linha({ item, onVer, emSalvos = false }) {
  const { saved, alternar } = useContext(Favoritos)
  const salvo = saved.has(item.id)
  const status = situacaoDaOferta(item)
  const demonstracao = !status
  const modalidade = item.modalidadeRotulo ?? item.modalidade
  const meta = ({
    Vaga: [['Nível', item.nivel], ['Modalidade', modalidade], ['Local', item.local]],
    Curso: [['Tema', item.tema], ['Carga horária', item.horas], ['Modalidade', modalidade]],
    Programa: [['Tema', item.tema], ['Prazo', formatarPrazo(item.prazo)]],
    Projeto: [['Tema', item.tema], ['Prazo', formatarPrazo(item.prazo)]],
  })[item.kind].filter(([, valor]) => valor)
  const publico = (item.kind === 'Programa' || item.kind === 'Projeto') && item.publico
  return (
    <li className="oferta-linha" data-situacao={status ?? 'Exemplo'}>
      <MarcaOrganizacao nome={item.org} demonstracao={demonstracao} />
      <div className="oferta-identidade">
        {emSalvos && <span className="oferta-tipo">{item.kind}</span>}
        <h2>{item.titulo}</h2>
        <p>{item.org}</p>
      </div>
      <div className="oferta-contexto">
        <span className="oferta-situacao" data-situacao={status ?? 'Exemplo'}>
          {status ?? 'Exemplo de demonstração'}
        </span>
        {meta.length > 0 && <dl className="oferta-meta">
          {meta.map(([rotulo, valor]) => <div key={rotulo}><dt>{rotulo}</dt><dd>{valor}</dd></div>)}
        </dl>}
      </div>
      {publico && <p className="oferta-publico"><strong>Público</strong> {publico}</p>}
      <div className="oferta-acoes">
        <button className="oferta-abrir flow-button" data-item={item.id} aria-label={'Abrir ' + item.titulo + ' · ' + item.org}
          onClick={(evento) => onVer(item, evento.currentTarget)}>
          <span className={emSalvos ? 'salvos-acao-detalhes' : undefined}>Abrir detalhes</span>
          {emSalvos && <span className="salvos-acao-previa">Abrir prévia</span>}
        </button>
        {emSalvos ? <button className="oferta-favorito" onClick={(evento) => {
          const linha = evento.currentTarget.closest('li')
          const vizinha = linha.nextElementSibling ?? linha.previousElementSibling
          if (alternar(item.id)) (vizinha?.querySelector('[data-item]') ?? linha.closest('main')).focus()
        }} aria-label={'Remover ' + item.titulo + ' dos salvos'}>Remover</button>
        : <button className="oferta-favorito" aria-pressed={salvo}
          aria-label={'Salvar ' + item.titulo} onClick={() => alternar(item.id)}>
          <Icon name="salvos" /> {salvo ? (item.kind === 'Vaga' ? 'Salva' : 'Salvo') : 'Salvar'}
        </button>}
      </div>
    </li>
  )
}

function Cartao({ item, destaque, onVer }) {
  const status = situacaoDaOferta(item)
  return (
    <li className="oport-cartao" data-destaque={destaque}>
      <span className="oferta-tipo">{item.kind} · {status ?? 'Exemplo de demonstração'}</span>
      <h3>{item.titulo}</h3>
      <p>{item.org}</p>
      {destaque && <p className="oport-resumo">{item.resumo}</p>}
      <button className="oferta-abrir flow-button" data-item={item.id} aria-label={'Abrir ' + item.titulo + ' · ' + item.org} onClick={() => onVer(item)}>
        Ver detalhes
      </button>
    </li>
  )
}

const opcoesFiltro = (nomes) => [{ id: '', nome: 'Todos' }, ...nomes.map((nome) => ({ id: nome, nome }))]
const temasProgramas = [...new Set(programas.map(({ tema }) => tema).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
const temasCursos = [...new Set(cursos.map(({ tema }) => tema).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
const formatarPrazo = (prazo) => /^\d{4}-\d{2}-\d{2}$/.test(prazo ?? '') ? prazo.split('-').reverse().join('/') : prazo

function ContagemCatalogo({ total }) {
  return <p className="catalogo-contagem" role="status">{total} {total === 1 ? 'resultado' : 'resultados'}</p>
}

function Vazio({ texto }) {
  return <p className="vazio">{texto}</p>
}

function VazioCatalogo({ icone, titulo, descricao, children }) {
  return <div className="catalogo-vazio">
    <span className="catalogo-vazio-icone"><Icon name={icone} /></span>
    <div role="status">
      <h2>{titulo}</h2>
      <p>{descricao}</p>
    </div>
    {children}
  </div>
}

function SemResultados({ q, filtros = [], total, nome, onLimparBusca }) {
  if (total === 0) {
    return <VazioCatalogo icone={nome === 'vagas' ? 'vagas' : 'programas'}
      titulo={`Ainda não há ${nome} no catálogo`} descricao="Volte mais tarde para consultar novas oportunidades." />
  }
  const temFiltros = filtros.some(({ valor }) => valor)
  const acao = q && temFiltros ? 'Limpar busca e filtros' : q ? 'Limpar busca' : 'Limpar filtros'
  const criterio = q && temFiltros ? 'a busca e os filtros' : q ? 'a busca' : 'os filtros'
  return <VazioCatalogo icone="busca" titulo={`Nenhum resultado em ${nome}`}
    descricao={`Limpe ${criterio} para voltar a ver as oportunidades.`}>
    <button type="button" className="btn-sec" onClick={() => {
      filtros.forEach(({ alterar }) => alterar(''))
      if (q) onLimparBusca()
      else filtros[0].controle.current.focus()
    }}>{acao}</button>
  </VazioCatalogo>
}

function EtiquetasFiltros({ filtros }) {
  const ativos = filtros.filter(({ valor }) => valor)
  if (ativos.length === 0) return null
  return <ul className="catalogo-etiquetas" aria-label="Filtros ativos">
    {ativos.map(({ rotulo, valor, alterar, controle }) => <li key={rotulo}>
      <button type="button" aria-label={`Remover filtro de ${rotulo} ${valor}`} onClick={() => {
        alterar('')
        controle.current.focus()
      }}>
        {valor}<span aria-hidden="true">×</span>
      </button>
    </li>)}
  </ul>
}

function Inicio({ q, onVer, topo }) {
  const correspondentes = todos.filter((i) => bate(i, q))
  const novidades = correspondentes.filter((item) => item.fonte).sort((a, b) => b.data.localeCompare(a.data))
  const primeiras = ['Vaga', 'Programa', 'Curso', 'Projeto']
    .map((tipo) => novidades.find((item) => item.kind === tipo)).filter(Boolean)
  const novas = [...primeiras, ...novidades.filter((item) => !primeiras.includes(item)), ...correspondentes.filter((item) => !item.fonte)].slice(0, 5)
  return (
    <Landing
      topo={topo}
      totais={{ vagas: vagas.length, programas: programas.length, cursos: cursos.length }}
    >
      {novas.length === 0 ? (
        <Vazio texto="Nada encontrado. Tente outra palavra." />
      ) : (
        <ul className="oport-grade">
          {novas.map((i, n) => (
            <Cartao key={i.id} item={i} destaque={n === 0} onVer={onVer} />
          ))}
        </ul>
      )}
    </Landing>
  )
}

function Vagas({ q, onVer, nivel, setNivel, mod, setMod, folha, onMudarPagina, onLimparBusca }) {
  const nivelRef = useRef(null)
  const modalidadeRef = useRef(null)
  const filtros = [
    { rotulo: 'nível', valor: nivel, alterar: setNivel, controle: nivelRef },
    { rotulo: 'modalidade', valor: mod, alterar: setMod, controle: modalidadeRef },
  ]
  const lista = vagas.filter(
    (v) => bate(v, q) && (!nivel || v.nivel === nivel) && (!mod || (v.modalidadeRotulo ?? v.modalidade) === mod)
  )
  return (
    <>
      <TituloAba id="vagas" icone={<Icon name="vagas" />}>Vagas</TituloAba>
      <ContagemCatalogo total={lista.length} />
      <div className="catalogo-filtros">
        <FlyingDropdown rotulo="Nível" valor={nivel} onChange={setNivel} controleRef={nivelRef} opcoes={opcoesFiltro(['Aprendiz', 'Estágio', 'Júnior'])} />
        <FlyingDropdown rotulo="Modalidade" valor={mod} onChange={setMod} controleRef={modalidadeRef} opcoes={opcoesFiltro(['Presencial', 'Híbrido', 'Remoto'])} />
      </div>
      <EtiquetasFiltros filtros={filtros} />
      {lista.length === 0 ? (
        <SemResultados q={q} filtros={filtros} total={vagas.length} nome="vagas" onLimparBusca={onLimparBusca} />
      ) : (
        <ListaPaginada lista={lista} folha={folha} onMudar={onMudarPagina} titulo="vagas">
          {(v) => <Linha key={v.id} item={v} onVer={onVer} />}
        </ListaPaginada>
      )}
    </>
  )
}

function Programas({ q, onVer, tema, setTema, folha, onMudarPagina, onLimparBusca }) {
  const temaRef = useRef(null)
  const filtros = [{ rotulo: 'tema', valor: tema, alterar: setTema, controle: temaRef }]
  const lista = programas.filter((p) => bate(p, q) && (!tema || p.tema === tema))
  return (
    <>
      <TituloAba id="programas" icone={<Icon name="programas" />}>Programas</TituloAba>
      <ContagemCatalogo total={lista.length} />
      <div className="catalogo-filtros">
        <FlyingDropdown rotulo="Tema" valor={tema} onChange={setTema} controleRef={temaRef} opcoes={opcoesFiltro(temasProgramas)} />
      </div>
      <EtiquetasFiltros filtros={filtros} />
      {lista.length === 0 ? (
        <SemResultados q={q} filtros={filtros} total={programas.length} nome="programas" onLimparBusca={onLimparBusca} />
      ) : (
        <ListaPaginada lista={lista} folha={folha} onMudar={onMudarPagina} titulo="programas">
          {(p) => <Linha key={p.id} item={p} onVer={onVer} />}
        </ListaPaginada>
      )}
    </>
  )
}

function Cursos({ q, onVer, tema, setTema, onLimparBusca }) {
  const temaRef = useRef(null)
  const filtros = [{ rotulo: 'tema', valor: tema, alterar: setTema, controle: temaRef }]
  const lista = cursos.filter((c) => bate(c, q) && (!tema || c.tema === tema))
  return (
    <>
      <TituloAba id="cursos" icone={<Icon name="cursos" />}>Cursos gratuitos</TituloAba>
      <ContagemCatalogo total={lista.length} />
      <div className="catalogo-filtros">
        <FlyingDropdown rotulo="Tema" valor={tema} onChange={setTema} controleRef={temaRef} opcoes={opcoesFiltro(temasCursos)} />
      </div>
      <EtiquetasFiltros filtros={filtros} />
      {lista.length === 0
        ? <SemResultados q={q} filtros={filtros} total={cursos.length} nome="cursos" onLimparBusca={onLimparBusca} />
        : <ul className="oferta-lista">{lista.map((c) => <Linha key={c.id} item={c} onVer={onVer} />)}</ul>}
    </>
  )
}

function Mundi() {
  return (
    <div className="mundi">
      <section className="mundi-apresentacao" aria-labelledby="mundi">
        <TituloAba id="mundi">Mundi</TituloAba>
        <h2>O que é?</h2>
        <p>É a plataforma de cursos online e gratuitos do IFSul, aberta à comunidade. Você escolhe o que quer aprender e estuda no seu ritmo.</p>
        <Icon name="mundi" />
      </section>
      <section className="mundi-guia">
        <h2>Como usar?</h2>
        <ol>
          <li><h3>Escolha um curso</h3><p>Abra o catálogo da Mundi e leia a descrição do curso que interessa a você.</p></li>
          <li><h3>Entre na plataforma</h3><p>Na página do curso, selecione “Entrar”. Use sua conta da Mundi ou faça o cadastro no portal.</p></li>
          <li><h3>Estude e emita o certificado</h3><p>Conclua as atividades exigidas com nota mínima 6 em cada uma para emitir o certificado na plataforma.</p></li>
        </ol>
        <FlowButton className="btn-cta" href="https://mundi.ifsul.edu.br/portal/" target="_blank" rel="noreferrer">Acessar o portal Mundi</FlowButton>
      </section>
    </div>
  )
}

function Salvos({ saved, q, onVer, folha, onMudarPagina, onLimparBusca }) {
  const [previa, setPrevia] = useState(null)
  const origem = useRef(null)
  const itens = itensSalvos(saved)
  const lista = itens.filter((item) => bate(item, q))

  useLayoutEffect(() => {
    if (previa || !origem.current) return
    const { botao, principal, rolagem } = origem.current
    origem.current = null
      ; (botao.isConnected ? botao : principal).focus({ preventScroll: true })
    window.scrollTo({ top: rolagem, behavior: 'instant' })
  }, [previa])

  function abrirItem(item, botao) {
    if (!matchMedia(TELA_ESTREITA).matches) {
      onVer(item)
      return
    }
    origem.current = { botao, principal: botao.closest('main'), rolagem: window.scrollY }
    setPrevia(item)
  }

  return (
    <>
      <TituloAba icone={<Icon name="salvos" />}>Salvos</TituloAba>
      <ContagemCatalogo total={lista.length} />
      {itens.length === 0 ? (
        <VazioCatalogo icone="salvos" titulo="Você ainda não salvou oportunidades"
          descricao="Salve vagas, programas ou cursos para encontrar tudo aqui depois.">
          <a className="btn-cta" href="#vagas" onClick={() => onLimparBusca(false)}>Explorar vagas</a>
        </VazioCatalogo>
      ) : lista.length === 0 ? (
        <SemResultados q={q} total={itens.length} nome="salvos" onLimparBusca={onLimparBusca} />
      ) : (
        <ListaPaginada lista={lista} folha={folha} onMudar={onMudarPagina} titulo="salvos">
          {(i) => (
            <Linha key={i.id} item={i} emSalvos onVer={abrirItem} />
          )}
        </ListaPaginada>
      )}
      {previa && <PreviaSalvo item={previa} onFechar={() => setPrevia(null)} onDetalhes={() => {
        setPrevia(null)
        onVer(previa)
      }} />}
    </>
  )
}

function TextoRequisito({ texto, trechos }) {
  return <>
    {trechos.map(({ inicio, fim }, i) => <Fragment key={inicio}>
      {texto.slice(trechos[i - 1]?.fim ?? 0, inicio)}
      <mark>{texto.slice(inicio, fim)}<span className="catalogo-leitor"> (Você já tem essa habilidade)</span></mark>
    </Fragment>)}
    {texto.slice(trechos.at(-1)?.fim ?? 0)}
  </>
}

function RequisitosVaga({ item, perfil }) {
  const perfilNormalizado = lerHabilidades(perfil.habilidades)
  const leitura = interpretarVaga(item.id)
  const habilidades = leitura
    ? new Set(habilidadesObrigatorias(leitura).map(normalizar).filter((h) => perfilNormalizado.has(h)))
    : perfilNormalizado
  const requisitos = item.requisitos.map((texto) => ({ texto, trechos: trechosAtendidos(texto, habilidades) }))
  return <>
    {requisitos.some(({ trechos }) => trechos.length > 0) && <p className="requisitos-legenda" aria-hidden="true">
      <span />Você já tem essa habilidade
    </p>}
    <ul className="requisitos">{requisitos.map(({ texto, trechos }) =>
      <li key={texto}><TextoRequisito texto={texto} trechos={trechos} /></li>)}</ul>
  </>
}

function Detalhe({ item, salvo, onSalvar, onVoltar, onAtividade, pagina, perfil }) {
  const status = situacaoDaOferta(item)
  const ehVaga = item.kind === 'Vaga'
  const ehPrograma = item.kind === 'Programa' || item.kind === 'Projeto'
  const LinkFonte = ehPrograma ? LinkPrograma : 'a'
  const inscricao = item.url && status === 'Aberto' && item.escolaridade !== 'graduacao_obrigatoria'
  const registroAva = item.referencia && /^https:\/\/ava\.ifsul\.edu\.br\//i.test(item.url ?? '')
  const textoFonte = registroAva ? 'Consultar registro no AVA' : 'Consultar fonte oficial'
  const mensagem = {
    Encerrado: 'Inscrições encerradas.',
    Histórico: 'Registro histórico. Oferta atual sem confirmação.',
    'A confirmar': 'Inscrições a confirmar com a instituição.',
  }[status]
  const avisoFonte = mensagem ?? (item.url ? 'Confira os requisitos na fonte.' : item.fonte ? 'Destino oficial indisponível.' : 'Exemplo sem candidatura.')
  const avisoEscolaridade = {
    graduacao_obrigatoria: 'Esta vaga exige graduação.',
    ambigua: 'Confirme com o recrutador se a vaga aceita estudantes de TDS.',
  }[item.escolaridade]
  const tipo = item.kind.toLowerCase()
  const dados = [
    ['Nível', ehVaga && item.nivel],
    ['Modalidade', item.modalidadeRotulo ?? item.modalidade],
    ['Local', item.local],
    ['Tema', item.tema],
    ['Carga horária', item.horas],
    ['Conclusão até', formatarPrazo(item.conclusaoAte)],
    ['Prazo mínimo para certificado', item.diasMinimosCertificado > 0 && item.diasMinimosCertificado + ' dias'],
    ['Fonte', item.fonte],
    ['Consulta', item.fonte && formatarPrazo(item.data)],
    ['Prazo', item.fonte && (formatarPrazo(item.prazo) || (ehVaga && 'Sem prazo publicado'))],
    ['Registro', item.referencia],
  ].filter(([, valor]) => valor)
  const origem = NAV.find(([id]) => id === pagina)?.[1]
  const voltar = pagina === 'inicio' ? 'Voltar ao Início' : 'Voltar para ' + origem
  const acessar = { Vaga: 'Candidatar-se', Curso: 'Acessar curso' }[item.kind] ?? 'Acessar inscrição'
  const mostrarAviso = !inscricao && avisoFonte !== item.resumo && avisoFonte !== item.evidenciaStatus

  return <div className="vaga-detalhe">
    <button className="vaga-voltar link" onClick={onVoltar}><Icon name="voltar" />{voltar}</button>
    <header className="vaga-cabecalho">
      <div className="vaga-identidade">
        <h1>{item.titulo}</h1>
        <p>{item.org}</p>
        <span className="oferta-situacao" data-aberta={status === 'Aberto'}>{status ?? 'Exemplo de demonstração'}</span>
      </div>
      <div className="vaga-acoes">
        {item.url && <LinkFonte className={inscricao ? 'btn-cta flow-button' : 'btn-sec'} href={item.url}
          target="_blank" rel="noreferrer" onClick={onAtividade}>
          {inscricao ? acessar : textoFonte}
        </LinkFonte>}
        {item.url && <CopyButton key={item.id} value={item.url} />}
        <button className="btn-sec" aria-pressed={salvo}
          aria-label={salvo ? 'Remover dos salvos' : 'Salvar oportunidade'} onClick={() => onSalvar(item.id)}>
          <Icon name="salvos" /> {salvo ? 'Salvo' : 'Salvar'}
        </button>
      </div>
    </header>
    <div className="vaga-informacoes">
      <section className="vaga-requisitos">
        {!ehVaga && <>
          <h2><Icon name="resumo" />Sobre o {tipo}</h2>
          {item.resumo && <p>{item.resumo}</p>}
          {registroAva && <p>
            Se o AVA estiver indisponível, consulte os{' '}
            <LinkPrograma href={PORTAL_EDITAIS_CAMPUS} target="_blank" rel="noreferrer">editais do câmpus Sapucaia do Sul</LinkPrograma>.
          </p>}
        </>}
        {(ehVaga || item.requisitos.length > 0) && <>
          <h2 className={!ehVaga ? 'detalhe-subsecao' : undefined}><Icon name="lista" />Requisitos</h2>
          {ehVaga ? (
            item.requisitos.length ? <RequisitosVaga item={item} perfil={perfil} /> : <p>Requisitos indisponíveis.</p>
          ) : <ul className="requisitos">{item.requisitos.map((texto) => <li key={texto}>{texto}</li>)}</ul>}
        </>}
        <div className="vaga-notas">
          {avisoEscolaridade && <p>{avisoEscolaridade}</p>}
          {ehVaga && item.resumo && <p>{item.resumo}</p>}
          {item.evidenciaStatus && <p>{item.evidenciaStatus}</p>}
          {mostrarAviso && <p>{avisoFonte}</p>}
        </div>
      </section>
      {dados.length > 0 && <section className="vaga-resumo">
        <h2><Icon name="resumo" />{ehVaga ? 'Resumo da vaga' : 'Resumo do ' + tipo}</h2>
        <dl>{dados.map(([rotulo, valor]) => <div key={rotulo}><dt>{rotulo}</dt><dd>{valor}</dd></div>)}</dl>
      </section>}
    </div>
  </div>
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

function atualizarAtividade(anterior, registro) {
  const antes = contarSequencia(anterior.registro)
  const depois = contarSequencia(registro)
  return { registro, animar: depois > antes || (depois === antes && anterior.animar) }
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
  const campoBusca = useRef(null)
  const [folhas, setFolhas] = useState(PRIMEIRAS_PAGINAS)
  const [nivel, setNivel] = useState('')
  const [mod, setMod] = useState('')
  const [tema, setTema] = useState('')
  const [temaCurso, setTemaCurso] = useState('')
  const [perfil, setPerfil] = useState({ habilidades: '', interesses: '', modalidade: '' })
  const [habilidadesSalvas, setHabilidadesSalvas] = useState('')
  const [estadoPerfil, setEstadoPerfil] = useState('carregando')
  const [tentativaPerfil, setTentativaPerfil] = useState(0)
  const chaveSalvos = 'ifstart.salvos.' + usuarioId
  const chaveAtividade = 'ifstart.atividade.' + usuarioId
  const [saved, setSaved] = useState(() => lerSalvos(chaveSalvos))
  const [aviso, setAviso] = useState('')
  const [atividade, setAtividade] = useState(() => ({ registro: lerRegistro(chaveAtividade, null), animar: false }))
  const mudarFolha = (aba, numero) => setFolhas((atual) => atual[aba] === numero ? atual : { ...atual, [aba]: numero })
  const mudarBusca = (valor) => {
    setQ(valor)
    setFolhas(PRIMEIRAS_PAGINAS)
  }
  const limparBusca = (focar = true) => {
    mudarBusca('')
    if (focar) campoBusca.current.focus()
  }
  const mudarFiltro = (aba, atual, alterar) => (novo) => {
    if (novo === atual) return
    alterar(novo)
    mudarFolha(aba, 1)
  }
  function atualizarSalvos(novos) {
    setSaved(novos)
    const total = itensSalvos(novos).filter((item) => bate(item, q)).length
    const ultima = Math.max(1, Math.ceil(total / ITENS_POR_PAGINA))
    setFolhas((atual) => atual.salvos > ultima ? { ...atual, salvos: ultima } : atual)
  }
  const sincronizarSalvos = useEffectEvent(() => atualizarSalvos(lerSalvos(chaveSalvos)))
  const abrirOficial = () => {
    try {
      const registro = registrarAbertura(chaveAtividade)
      setAtividade((anterior) => atualizarAtividade(anterior, registro))
    }
    catch { setAviso('O navegador não permitiu registrar a atividade.') }
  }

  useEffect(() => {
    const navegar = () => setDestino(lerDestino())
    const sincronizar = (event) => {
      if (!event.key || event.key === chaveSalvos) sincronizarSalvos()
      if (!event.key || event.key === chaveAtividade) {
        const registro = lerRegistro(chaveAtividade, null)
        setAtividade((anterior) => atualizarAtividade(anterior, registro))
      }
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
      if (dados) {
        setPerfil(dados)
        setHabilidadesSalvas(dados.habilidades)
      }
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
      atualizarSalvos(novos)
      setAviso('')
      return true
    } catch {
      setAviso('O navegador não permitiu atualizar seus favoritos.')
      return false
    }
  }

  const naHome = pagina === 'inicio' && !aberto
  const cabecalho = (
    <header className={pagina === 'social' ? 'topo social-topo' : 'topo'}>
      {pagina !== 'social' && <label className="busca">
        <Icon name="busca" />
        <input
          ref={campoBusca}
          placeholder="Buscar no catálogo"
          aria-label="Buscar vagas, programas e cursos"
          value={q}
          onChange={(e) => mudarBusca(e.target.value)}
        />
      </label>}

      <div className="topo-usuario">
        {!naHome && (
          <span className={'topo-nome' + (perfil.personalizacao?.assinatura && perfil.personalizacao?.nome ? ' assinatura' : '')}>
            {perfil.personalizacao?.nome?.trim() || 'Aluno'}
          </span>
        )}
        <button className="avatar avatar-foto"
            aria-label={'Abrir perfil, ' + contarSequencia(atividade.registro) + ' dias seguidos'}
            onClick={() => irPara('perfil')}>
            <FotoPersonagem personalizacao={perfil.personalizacao} />
            <span className={'avatar-fogo' + (contarSequencia(atividade.registro) > 0 ? ' acesa' : '')} aria-hidden="true">
              <svg viewBox="0 0 32 32"><path d="M17 3c1 7-5 9-5 14-2-1-3-3-3-5a10 10 0 1 0 14 0c-1 2-1 3-3 4 2-5 0-10-3-13Z" /></svg>
              <b>{contarSequencia(atividade.registro)}</b>
            </span>
          </button>
      </div>
    </header>
  )

  const paginas = {
    inicio: <Inicio q={q} onVer={setAberto} topo={cabecalho} />,
    vagas: <Vagas q={q} onVer={setAberto} nivel={nivel} mod={mod} onLimparBusca={limparBusca}
      setNivel={mudarFiltro('vagas', nivel, setNivel)} setMod={mudarFiltro('vagas', mod, setMod)}
      folha={folhas.vagas} onMudarPagina={(numero) => mudarFolha('vagas', numero)} />,
    programas: <Programas q={q} onVer={setAberto} tema={tema} setTema={mudarFiltro('programas', tema, setTema)} onLimparBusca={limparBusca}
      folha={folhas.programas} onMudarPagina={(numero) => mudarFolha('programas', numero)} />,
    cursos: <Cursos q={q} onVer={setAberto} tema={temaCurso} setTema={setTemaCurso} onLimparBusca={limparBusca} />,
    mundi: <Mundi />,
    salvos: <Salvos saved={saved} q={q} onVer={setAberto} onLimparBusca={limparBusca}
      folha={folhas.salvos} onMudarPagina={(numero) => mudarFolha('salvos', numero)} />,
    horas: <Horas usuarioId={usuarioId} icone={<Icon name="horas" />} />,
    social: <Social icone={<Icon name="social" />} />,
    perfil: <Perfil
      atividade={atividade.registro} animarSequencia={atividade.animar}
      onFimSequencia={() => setAtividade((anterior) => ({ ...anterior, animar: false }))}
      perfil={perfil} estado={estadoPerfil} usuarioId={usuarioId}
      habilidadesSalvas={habilidadesSalvas} onSalvarHabilidades={setHabilidadesSalvas}
      onEditar={setPerfil} onVer={setAberto} onRecarregar={recarregarPerfil}
      onSalvarPersonagem={(personalizacao) => setPerfil((atual) => ({ ...atual, personalizacao }))}
    />,
  }

  return (
    <Favoritos.Provider value={{ saved, alternar }}>
      <div className="app">
        <aside className="sidebar">
          <a className="sidebar-topo" href="#inicio" aria-label="ImPulsa, voltar ao Início">
            <img className="marca" src={logoIfsul} alt="" />
            <span className="logo-texto"><span style={{ color: '#fff' }}>Im</span><span style={{ color: 'rgb(240, 134, 12)' }}>Pulsa</span></span>
          </a>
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

          <div className="sidebar-rodape">
            <button className="nav-item" onClick={encerrarSessao}>
              <Icon name="sair" />
              <span>Sair</span>
            </button>
          </div>
        </aside>

        <div className="conteudo">
          {!naHome && cabecalho}
          <main className={'pagina' + (naHome ? ' pagina-inicio' : '')} ref={principal} tabIndex={-1}>
            {aviso && <p role="alert">{aviso}</p>}
            {aberto ? (
              <Detalhe
                item={aberto}
                perfil={perfil}
                pagina={pagina}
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

export default function App({ avisoConfirmacao }) {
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
  if (!usuario) return <Login avisoSessao={erroSessao} avisoConfirmacao={avisoConfirmacao} />
  return <Aplicacao key={usuario.id} usuarioId={usuario.id} />
}
