import { useState } from 'react'
import tabela from '../../dados/horas-complementares.csv?raw'
import { FlyingDropdown } from './Interface'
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

function ProgressoHoras({ dadosMatriz, usuarioId }) {
  const { id, total, fonte, cargas } = dadosMatriz
  const chave = `ifstart.horas.${usuarioId}.${id}`
  const [horas, setHoras] = useState(() => lerRegistro(chave, null))
  const [aviso, setAviso] = useState('')
  const campos = Object.entries(cargas ?? { geral: total })
  const contabilizadas = total > 0 && campos.every(([grupo]) => Number.isFinite(horas?.[grupo]) && horas[grupo] >= 0)
    ? campos.reduce((soma, [grupo, limite]) => soma + Math.min(horas[grupo], limite), 0)
    : null

  function registrar(evento) {
    evento.preventDefault()
    const formulario = evento.currentTarget
    const valores = Object.fromEntries(campos.map(([grupo]) => [grupo, formulario.elements.namedItem(grupo).valueAsNumber]))
    setHoras(valores)
    try {
      localStorage.setItem(chave, JSON.stringify(valores))
      setAviso('Progresso salvo neste navegador.')
    } catch {
      setAviso('O progresso foi atualizado nesta página. O navegador não permitiu salvá-lo.')
    }
  }

  return <section className="horas-resumo" aria-labelledby="horas-progresso-titulo">
    <h2 id="horas-progresso-titulo">Progresso na matriz {id}</h2>
    <p className="horas-contagem" aria-live="polite">
      {contabilizadas === null ? <>
        {total > 0 ? <>Carga exigida de <strong>{total} h</strong>. Progresso indisponível até informar as horas validadas.</>
          : 'Carga exigida indisponível para esta matriz.'}
      </> : <>
        <span><strong>{formatarHoras(contabilizadas)} h</strong> de {total} h contabilizadas</span>
        <span>{contabilizadas < total ? `Faltam ${formatarHoras(total - contabilizadas)} h` : 'Carga concluída · faltam 0 h'}</span>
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
        <button className="btn-sec" type="submit">Atualizar progresso</button>
      </div>
      <p role="status">{aviso}</p>
    </form>}
    <a href={fonte}>Consultar carga no regulamento</a>
  </section>
}

export default function Horas({ usuarioId }) {
  const [matriz, setMatriz] = useState('')
  const [grupo, setGrupo] = useState('')
  const dadosMatriz = matrizes.find(({ id }) => id === matriz)
  const atividades = regras.filter((regra) => regra.matriz === matriz)
  const grupos = [...new Set(atividades.map(({ formacao }) => formacao))]
  return <>
    <h1>Horas complementares</h1>
    <p>Escolha a matriz que consta no seu histórico de TDS.</p>
    <div className="catalogo-filtros">
      <FlyingDropdown rotulo="Matriz curricular" valor={matriz} opcoes={matrizes} onChange={(id) => {
        if (!regras.some((regra) => regra.matriz === id && regra.formacao === grupo)) setGrupo('')
        setMatriz(id)
      }} />
      <FlyingDropdown rotulo="Grupo de atividade" valor={grupo} disabled={!matriz} onChange={setGrupo}
        opcoes={[{ id: '', nome: 'Todos os grupos' }, ...grupos.map((id) => ({ id, nome: nomesGrupos[id] }))]} />
    </div>
    {matriz && <ProgressoHoras key={matriz} dadosMatriz={dadosMatriz} usuarioId={usuarioId} />}
    <div className="horas-orientacoes">
      {matriz === '254' && <p>Confirme com a coordenação como aplicar os cômputos e limites publicados para a matriz 254.</p>}
      {matriz === '669' && <p>O regulamento prevê atividades durante matrícula regular, excetuando trancamentos, e envio dos comprovantes no SUAP até 30 dias antes do fim do período letivo.</p>}
      <p>Em caso de transferência, reingresso ou mudança de matriz, confirme o vínculo e o aproveitamento de horas já validadas com a coordenação.</p>
    </div>
    {grupos.filter((id) => !grupo || grupo === id).map((id) =>
      <details className="horas-grupo" key={`${matriz}-${id}`}>
        <summary><h2>{nomesGrupos[id]}</h2><span aria-hidden="true" /></summary>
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
      </details>)}
  </>
}
