import { useState } from 'react'
import tabela from '../../dados/horas-complementares.csv?raw'
import { FlyingDropdown, TituloAba } from './Interface'
import { lerRegistro } from './atividade'

function campos(linha) {
  return [...(linha + ',').matchAll(/(?:"((?:[^"]|"")*)"|([^,]*)),/g)]
    .map(([, citado, simples]) => citado === undefined ? simples : citado.replaceAll('""', '"'))
}

const [cabecalho, ...linhas] = tabela.trim().split(/\r?\n/)
const colunas = campos(cabecalho)
const regras = linhas.map((linha) =>
  Object.fromEntries(campos(linha).map((valor, i) => [colunas[i], valor])))

const matrizes = [
  { id: '', nome: 'Selecione a matriz' },
  { id: '669', nome: '669 · 2026/1', total: 210, fonte: 'https://intranet.ifsul.edu.br/catalogo/download/documento/3108#page=57', cargas: { básica: 150, técnica: 60 } },
  { id: '254', nome: '254 · 2022/1', total: 300, fonte: 'https://intranet.ifsul.edu.br/catalogo/download/documento/2594#page=4' },
]
const nomesGrupos = { geral: 'Formação geral', básica: 'Formação básica', técnica: 'Formação técnica' }
const formatarHoras = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format

function horasContabilizadas(valor, limite) {
  return Number.isFinite(valor) && valor >= 0 ? Math.min(valor, limite) : null
}

function ProgressoHoras({ dadosMatriz, horas, onRegistrar }) {
  const { id, total, fonte, cargas } = dadosMatriz
  const [aviso, setAviso] = useState('')
  const campos = Object.entries(cargas ?? { geral: total })
  const creditos = campos.map(([grupo, limite]) => horasContabilizadas(horas?.[grupo], limite))
  const contabilizadas = total > 0 && creditos.every((valor) => valor !== null)
    ? creditos.reduce((soma, valor) => soma + valor, 0)
    : null

  function registrar(evento) {
    evento.preventDefault()
    const formulario = evento.currentTarget
    const valores = Object.fromEntries(campos.map(([grupo]) => [grupo, formulario.elements.namedItem(grupo).valueAsNumber]))
    setAviso(onRegistrar(valores)
      ? 'Progresso salvo neste navegador.'
      : 'O progresso foi atualizado nesta página. O navegador não permitiu salvá-lo.')
  }

  return <section className="horas-resumo" aria-labelledby="horas-progresso-titulo">
    <h2 id="horas-progresso-titulo">Progresso na matriz {id}</h2>
    <p className="horas-contagem" aria-live="polite">
      {contabilizadas === null ? <span>
        {total > 0 ? <>Carga exigida de <strong>{total} h</strong>. Progresso indisponível até informar as horas validadas.</>
          : 'Carga exigida indisponível para esta matriz.'}
      </span> : <>
        <span><strong>{formatarHoras(contabilizadas)} h</strong> de {total} h contabilizadas</span>
        <span className="horas-restantes" data-concluida={contabilizadas >= total}>
          {contabilizadas < total ? `Faltam ${formatarHoras(total - contabilizadas)} h` : 'Carga concluída · faltam 0 h'}
        </span>
      </>}
    </p>
    {contabilizadas !== null && <progress className="horas-barra" max={total} value={contabilizadas}
      aria-label={`Horas contabilizadas na matriz ${id}`}
      aria-valuetext={`${formatarHoras(contabilizadas)} de ${total} horas`} />}
    {total > 0 && <form className="horas-registro" onSubmit={registrar}>
      <p id="horas-registro-instrucao">Informe as horas já validadas pelo IFSul. Se ainda não tem horas validadas, informe 0.</p>
      <div className="horas-campos">
        {campos.map(([grupo, limite]) => <label key={grupo}>
          {cargas ? `${nomesGrupos[grupo]} · ${limite} h exigidas` : 'Horas validadas'}
          <input name={grupo} type="number" min="0" step="any" inputMode="decimal" required
            aria-describedby="horas-registro-instrucao" defaultValue={horas?.[grupo] ?? ''} />
        </label>)}
        <button className="btn-cta" type="submit">Atualizar progresso</button>
      </div>
      <p role="status">{aviso}</p>
    </form>}
    <a href={fonte}>Consultar carga no regulamento</a>
  </section>
}

function RegrasRegulamento({ matriz }) {
  return <section className="horas-orientacoes" aria-labelledby="horas-regulamento-titulo">
    <h2 id="horas-regulamento-titulo">Regras do regulamento</h2>
    {matriz === '254' && <p>Confirme com a coordenação como aplicar os cômputos e limites publicados para a matriz 254.</p>}
    {matriz === '669' && <p>O regulamento prevê atividades durante matrícula regular, excetuando trancamentos, e envio dos comprovantes no SUAP até 30 dias antes do fim do período letivo.</p>}
    <p>Em caso de transferência, reingresso ou mudança de matriz, confirme o vínculo e o aproveitamento de horas já validadas com a coordenação.</p>
  </section>
}

function HorasDaMatriz({ dadosMatriz, usuarioId, atividades, grupos }) {
  const { id: matriz, cargas } = dadosMatriz
  const chave = `ifstart.horas.${usuarioId}.${matriz}`
  const [horas, setHoras] = useState(() => lerRegistro(chave, null))

  function registrar(valores) {
    setHoras(valores)
    try {
      localStorage.setItem(chave, JSON.stringify(valores))
      return true
    } catch {
      return false
    }
  }

  return <>
    <div className="horas-paineis">
      <ProgressoHoras dadosMatriz={dadosMatriz} horas={horas} onRegistrar={registrar} />
      <RegrasRegulamento matriz={matriz} />
    </div>
    {grupos.map((id) => {
      const limite = cargas?.[id]
      const credito = limite ? horasContabilizadas(horas?.[id], limite) : null
      return <details className="horas-grupo" key={id}>
        <summary>
          <h2>{nomesGrupos[id]}</h2>
          {credito !== null && <span className="horas-grupo-progresso">
            <span aria-hidden="true">{formatarHoras(credito)} / {limite} h</span>
            <span className="catalogo-leitor">{formatarHoras(credito)} de {limite} horas contabilizadas</span>
          </span>}
          <span className="horas-grupo-icone" aria-hidden="true" />
        </summary>
        <div>
          {atividades.filter(({ formacao }) => formacao === id).map((r) =>
            <details className="horas-regra" key={r.id}>
              <summary>{r.atividade}</summary>
              <div>
                <dl>
                  <div><dt>Carga por atividade</dt><dd>{r.horas_por_atividade_publicadas ? r.horas_por_atividade_publicadas + ' h' : 'Não especificada no artigo'}</dd></div>
                  <div><dt>Limite da categoria</dt><dd>{r.limite_categoria_h} h</dd></div>
                  <div><dt>Comprovante</dt><dd>{r.comprovante}</dd></div>
                </dl>
                <p><strong>{r.estado_confirmacao}</strong> · {r.observacao}</p>
                <a href={r.url_fonte}>Regulamento da matriz {matriz}, art. {r.artigo}, página {r.pagina_pdf}</a>
              </div>
            </details>)}
        </div>
      </details>
    })}
  </>
}

export default function Horas({ usuarioId, icone }) {
  const [matriz, setMatriz] = useState('')
  const [grupo, setGrupo] = useState('')
  const dadosMatriz = matrizes.find(({ id }) => id === matriz)
  const atividades = regras.filter((regra) => regra.matriz === matriz)
  const grupos = [...new Set(atividades.map(({ formacao }) => formacao))]

  return <div className="horas-pagina">
    <header className="horas-cabecalho">
      <div>
        <TituloAba icone={icone}>Horas complementares</TituloAba>
        <p>Escolha a matriz que consta no seu histórico de TDS.</p>
      </div>
      <div className="catalogo-filtros">
        <FlyingDropdown rotulo="Matriz curricular" valor={matriz} opcoes={matrizes} onChange={(id) => {
          if (!regras.some((regra) => regra.matriz === id && regra.formacao === grupo)) setGrupo('')
          setMatriz(id)
        }} />
        <FlyingDropdown rotulo="Grupo de atividade" valor={grupo} disabled={!matriz} onChange={setGrupo}
          opcoes={[{ id: '', nome: 'Todos os grupos' }, ...grupos.map((id) => ({ id, nome: nomesGrupos[id] }))]} />
      </div>
    </header>
    {matriz ? <HorasDaMatriz key={matriz} dadosMatriz={dadosMatriz} usuarioId={usuarioId}
      atividades={atividades} grupos={grupos.filter((id) => !grupo || grupo === id)} />
      : <RegrasRegulamento />}
  </div>
}
