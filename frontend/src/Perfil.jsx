import { useState } from 'react'
import amostra from '../../dados/amostra-bruta.json'
import resultado from '../../analise/resultado-recomendacoes.json'
import { contarSequencia } from './atividade'
import { cursos, todos } from './data'

const normalizar = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().replace(/\s+/g, ' ')

function lerHabilidades(texto) {
  const entradas = texto.split(/[,;\n]+/).map(normalizar)
  // Reconhece uma lista escrita com “e” e também mantém o nome completo de uma habilidade composta.
  return new Set(entradas.flatMap((entrada) => [entrada, ...entrada.split(/\s+e\s+/)]))
}

function Capacitacoes({ lacunas, onVer }) {
  if (!lacunas.length) return null
  const sugestoes = cursos
    .filter((curso) => curso.status === 'Aberto' && curso.url && curso.ementa)
    .map((curso) => ({ curso, cobre: lacunas.filter((habilidade) => curso.ementa[habilidade]) }))
    .filter(({ cobre }) => cobre.length > 0)
  const semCurso = lacunas.filter((habilidade) => !sugestoes.some(({ cobre }) => cobre.includes(habilidade)))

  return <>
    {sugestoes.map(({ curso, cobre }) => (
      <p key={curso.id}>
        Para desenvolver {cobre.join(', ')}{' '}
        <button onClick={() => onVer(curso)}>{curso.titulo}</button>
      </p>
    ))}
    {semCurso.length > 0 && <p>Ainda não temos capacitação verificada para {semCurso.join(', ')}.</p>}
  </>
}

function Recomendacoes({ perfil, onVer }) {
  const habilidades = lerHabilidades(perfil.habilidades)
  const interesses = perfil.interesses.split(',').map(normalizar)
  const recomendadas = amostra.registros.flatMap((vaga) => {
    const leitura = resultado.interpretacoes[vaga.id]
    if (vaga.status !== 'aberto' || leitura?.escolaridade !== 'tecnico_aceito') return []
    const obrigatorias = Object.values(leitura.obrigatorias).map((h) => h.nome)
    const faltam = obrigatorias.filter((h) => !habilidades.has(normalizar(h)))
    if (faltam.length > 2) return []
    return [{ vaga, faltam, atendidas: obrigatorias.filter((h) => !faltam.includes(h)) }]
  })
  return <section><h2>Recomendações para seu perfil</h2>
    {recomendadas.length === 0 && <p>Nenhuma vaga da amostra combina com as habilidades informadas.</p>}
    {recomendadas.map(({ vaga, faltam, atendidas }) => <article key={vaga.id}>
      <h3>{vaga.titulo} · {vaga.instituicao}</h3>
      <p>Aceita curso técnico. Habilidades atendidas: {atendidas.join(', ') || 'nenhuma'}. Habilidades a desenvolver: {faltam.join(', ') || 'nenhuma'}.</p>
      <p>Interesses em comum: {vaga.interesses.filter((i) => interesses.includes(normalizar(i))).join(', ') || 'nenhum informado'}. Modalidade da vaga: {vaga.modalidade}{vaga.modalidade === perfil.modalidade && ' (sua preferência)'}.</p>
      <button onClick={() => onVer(todos.find((item) => item.id === vaga.id))}>Ver vaga</button>
      <Capacitacoes lacunas={faltam} onVer={onVer} />
    </article>)}
  </section>
}

export default function Perfil({ atividade, perfil, onEditar, onVer }) {
  const [aviso, setAviso] = useState('')
  const campo = (nome) => ({
    value: perfil[nome],
    onChange: (e) => {
      onEditar({ ...perfil, [nome]: e.target.value })
      setAviso('')
    },
  })
  const salvar = (e) => {
    e.preventDefault()
    try {
      localStorage.setItem('ifstart.perfil', JSON.stringify(perfil))
      setAviso('Perfil salvo neste navegador.')
    } catch { setAviso('O navegador não permitiu salvar o perfil.') }
  }
  const dias = contarSequencia(atividade)
  return <><h1>Perfil</h1>
    <p className="sequencia"><strong>{dias} {dias === 1 ? 'dia' : 'dias'} em sequência</strong><br/>A primeira abertura de um link oficial de oportunidade por dia conta no horário de Brasília.</p>
    <form className="perfil-form" onSubmit={salvar}>
      <label>Habilidades técnicas<input {...campo('habilidades')} placeholder="Ex.: redes e manutenção de computadores" /></label>
      <label>Interesses (separe por vírgulas)<input {...campo('interesses')} placeholder="Ex.: suporte, infraestrutura" /></label>
      <label>Modalidade preferida<select {...campo('modalidade')}>
        <option value="">Sem preferência</option><option value="presencial">Presencial</option><option value="híbrido">Híbrido</option><option value="remoto">Remoto</option>
      </select></label>
      <button className="btn-sec">Salvar perfil</button>
      <span role="status" className="retorno-perfil">{aviso}</span>
    </form>
    <Recomendacoes perfil={perfil} onVer={onVer}/>
  </>
}
