import { useState } from 'react'
import tabela from '../../dados/horas-complementares.csv?raw'

// O levantamento tem uma linha por atividade e aceita campos entre aspas com vírgulas.
function campos(linha) {
  return [...(linha + ',').matchAll(/(?:"((?:[^"]|"")*)"|([^,]*)),/g)]
    .map(([, citado, simples]) => citado === undefined ? simples : citado.replaceAll('""', '"'))
}

const [cabecalho, ...linhas] = tabela.trim().split(/\r?\n/)
const colunas = campos(cabecalho)
const regras = linhas.map((linha) =>
  Object.fromEntries(campos(linha).map((valor, i) => [colunas[i], valor])))

export default function Horas() {
  const [matriz, setMatriz] = useState('669')
  return <>
    <h1>Horas complementares</h1>
    <p>Escolha a matriz que consta no seu histórico de TDS.</p>
    <label className="filtro">Matriz curricular
      <select value={matriz} onChange={(e) => setMatriz(e.target.value)}>
        <option value="669">669 · 2026/1 · 210 h</option>
        <option value="254">254 · 2022/1 · 300 h</option>
      </select>
    </label>
    {regras.filter((r) => r.matriz === matriz).map((r) =>
      <details className="regra" key={r.id}>
        <summary>{r.atividade} · Formação {r.formacao}</summary>
        <p><strong>{r.estado_confirmacao}</strong> · {r.observacao}</p>
        <p>Carga publicada por atividade: {r.horas_por_atividade_publicadas || 'não especificada'}{r.horas_por_atividade_publicadas && ' h'}. Limite da categoria: {r.limite_categoria_h} h.</p>
        <p>Comprovante: {r.comprovante}</p>
        <a href={r.url_fonte}>Regulamento da matriz {matriz}, art. {r.artigo}, página {r.pagina_pdf}</a>
      </details>)}
  </>
}
