import { useState } from 'react'
import tabela from '../../dados/horas-complementares.csv?raw'
import { FlyingDropdown } from './Interface'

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
  { id: '669', nome: '669 · 2026/1', total: 210, fonte: 'https://intranet.ifsul.edu.br/catalogo/download/documento/3108#page=57' },
  { id: '254', nome: '254 · 2022/1', total: 300, fonte: 'https://intranet.ifsul.edu.br/catalogo/download/documento/2594#page=4' },
]
const nomesGrupos = { geral: 'Formação geral', básica: 'Formação básica', técnica: 'Formação técnica' }

export default function Horas() {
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
    {matriz && <section className="horas-resumo" aria-label={`Carga horária da matriz ${matriz}`}>
      <div><strong>{dadosMatriz.total} h</strong><span>Carga total</span></div>
      {matriz === '669' && <>
        <div><strong>150 h</strong><span>Formação básica</span></div>
        <div><strong>60 h</strong><span>Formação técnica</span></div>
      </>}
      <a href={dadosMatriz.fonte}>Consultar carga no regulamento</a>
    </section>}
    <div className="horas-orientacoes">
      {matriz === '254' && <p>Confirme com a coordenação como aplicar os cômputos e limites publicados para a matriz 254.</p>}
      {matriz === '669' && <p>O regulamento prevê atividades durante matrícula regular, excetuando trancamentos, e envio dos comprovantes no SUAP até 30 dias antes do fim do período letivo.</p>}
      <p>Em caso de transferência, reingresso ou mudança de matriz, confirme o vínculo e o aproveitamento de horas já validadas com a coordenação.</p>
    </div>
    {grupos.filter((id) => !grupo || grupo === id).map((id) =>
      <section className="horas-grupo" key={id}>
        <h2>{nomesGrupos[id]}</h2>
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
      </section>)}
  </>
}
