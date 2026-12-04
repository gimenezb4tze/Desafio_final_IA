import { useState } from 'react'
import amostra from '../../dados/amostra-bruta.json'
import resultado from '../../analise/resultado-recomendacoes.json'
import { contarSequencia, lerRegistro } from './atividade'
import { todos } from './data'

const vazio = { habilidades: '', interesses: '', modalidade: '' }
const normalizar = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()

function Recomendacoes({ perfil, onVer }) {
  const habilidades = perfil.habilidades.split(',').map(normalizar)
  const interesses = perfil.interesses.split(',').map(normalizar)
  const recomendadas = amostra.registros.flatMap((vaga) => {
    const leitura = resultado.interpretacoes[vaga.id]
    if (vaga.status !== 'aberto' || leitura?.escolaridade !== 'tecnico_aceito') return []
    const obrigatorias = Object.values(leitura.obrigatorias).map((h) => h.nome)
    const faltam = obrigatorias.filter((h) => !habilidades.includes(normalizar(h)))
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
      {amostra.registros.filter((r) => r.gratuito && r.status === 'aberto' && faltam.some((h) => r.ementa_por_habilidade?.[h])).map((r) =>
        <p key={r.id}>Para desenvolver {faltam.filter((h) => r.ementa_por_habilidade[h]).join(', ')}: <button onClick={() => onVer(todos.find((item) => item.id === r.id))}>{r.titulo}</button></p>)}
    </article>)}
  </section>
}

export default function Perfil({ atividade, onVer }) {
  const [perfil, setPerfil] = useState(() => lerRegistro('ifstart.perfil', vazio))
  const [rascunho, setRascunho] = useState(perfil)
  const [aviso, setAviso] = useState('')
  const campo = (nome) => ({
    value: rascunho[nome],
    onChange: (e) => { setRascunho({ ...rascunho, [nome]: e.target.value }); setAviso('') },
  })
  const salvar = (e) => {
    e.preventDefault()
    try {
      localStorage.setItem('ifstart.perfil', JSON.stringify(rascunho))
      setPerfil(rascunho)
      setAviso('Perfil salvo neste navegador.')
    } catch { setAviso('O navegador não permitiu salvar o perfil.') }
  }
  const dias = contarSequencia(atividade)
  return <><h1>Perfil</h1>
    <p className="sequencia"><strong>{dias} {dias === 1 ? 'dia' : 'dias'} em sequência</strong><br/>A primeira abertura de um link oficial de oportunidade por dia conta no horário de Brasília.</p>
    <form className="perfil-form" onSubmit={salvar}>
      <label>Habilidades técnicas (separe por vírgulas)<input {...campo('habilidades')} placeholder="Ex.: redes, pacote Office" /></label>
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
