import { useState } from 'react'
import resultado from '../../analise/resultado-recomendacoes.json'
import { contarSequencia } from './atividade'
import { situacaoDaOferta, todos, vagas } from './data'
import { salvarPerfil } from './services/perfil'
import Personagem from './Personagem'
import { Espera } from './Interface'

const normalizar = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().replace(/\s+/g, ' ')

function lerHabilidades(texto) {
  const entradas = texto.split(/[,;\n]+/).map(normalizar)
  return new Set(entradas.flatMap((entrada) => [entrada, ...entrada.split(/\s+e\s+/)]))
}

function Capacitacoes({ lacunas, onVer }) {
  if (!lacunas.length) return null
  const sugestoes = todos
    .filter((curso) => situacaoDaOferta(curso) === 'Aberto' && curso.url && curso.ementa)
    .map((curso) => ({ curso, cobre: lacunas.filter((habilidade) => Object.hasOwn(curso.ementa, habilidade)) }))
    .filter(({ cobre }) => cobre.length > 0)
  const semCurso = lacunas.filter((habilidade) => !sugestoes.some(({ cobre }) => cobre.includes(habilidade)))

  return <>
    {sugestoes.map(({ curso, cobre }) => (
      <p key={curso.id}>
        Para desenvolver {cobre.join(', ')}{' '}
        <button data-item={curso.id} onClick={() => onVer(curso)}>{curso.titulo}</button>
      </p>
    ))}
    {semCurso.length > 0 && <p>Ainda não temos capacitação verificada para {semCurso.join(', ')}.</p>}
  </>
}

function Recomendacoes({ perfil, onVer }) {
  const habilidades = lerHabilidades(perfil.habilidades)
  const interesses = perfil.interesses.split(',').map(normalizar)
  const recomendadas = vagas.flatMap((vaga) => {
    const leitura = resultado.interpretacoes[vaga.id]
    if (situacaoDaOferta(vaga) !== 'Aberto' || leitura?.escolaridade !== 'tecnico_aceito') return []
    const obrigatorias = Object.values(leitura.obrigatorias).map((h) => h.nome)
    const faltam = obrigatorias.filter((h) => !habilidades.has(normalizar(h)))
    if (faltam.length > 2) return []
    return [{
      vaga, faltam, atendidas: obrigatorias.filter((h) => !faltam.includes(h)),
      emComum: vaga.interesses.filter((interesse) => interesses.includes(normalizar(interesse))),
      modalidadeCoincide: vaga.modalidade === perfil.modalidade,
    }]
  }).sort((a, b) => Number(b.modalidadeCoincide) - Number(a.modalidadeCoincide)
    || b.emComum.length - a.emComum.length || a.faltam.length - b.faltam.length
    || a.vaga.id.localeCompare(b.vaga.id))
  return <section className="recomendacoes-perfil"><h2>Recomendações para seu perfil</h2>
    {recomendadas.length === 0 && <p>Nenhuma vaga do catálogo combina com as habilidades informadas.</p>}
    {recomendadas.map(({ vaga, faltam, atendidas, emComum, modalidadeCoincide }) => <article key={vaga.id}>
      <h3>{vaga.titulo} · {vaga.org}</h3>
      <p>Aceita curso técnico. Habilidades atendidas: {atendidas.join(', ') || 'nenhuma'}. Habilidades a desenvolver: {faltam.join(', ') || 'nenhuma'}.</p>
      <p>Interesses em comum: {emComum.join(', ') || 'nenhum informado'}. Modalidade da vaga: {vaga.modalidadeRotulo || 'a confirmar'}{modalidadeCoincide && ' (sua preferência)'}.</p>
      <button data-item={vaga.id} onClick={() => onVer(vaga)}>Ver vaga</button>
      <Capacitacoes lacunas={faltam} onVer={onVer} />
    </article>)}
  </section>
}

export default function Perfil({ atividade, perfil, estado, usuarioId, onEditar, onVer, onRecarregar, onSalvarPersonagem }) {
  const [aviso, setAviso] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  const campo = (nome) => ({
    value: perfil[nome],
    disabled: salvando,
    onChange: (e) => {
      const valor = e.target.value
      onEditar((anterior) => ({ ...anterior, [nome]: valor }))
      setAviso('')
      setErro('')
    },
  })
  const salvar = async (e) => {
    e.preventDefault()
    setSalvando(true)
    setAviso('')
    setErro('')
    try {
      await salvarPerfil(usuarioId, perfil)
      setAviso('Perfil salvo.')
    } catch {
      setErro('Não foi possível salvar o perfil. Tente novamente.')
    } finally {
      setSalvando(false)
    }
  }
  const dias = contarSequencia(atividade)
  if (estado === 'carregando') return <><h1>Perfil</h1><p><Espera ativa texto="Carregando perfil…" /></p></>
  if (estado === 'erro') return <>
    <h1>Perfil</h1>
    <p role="alert">Não foi possível carregar o perfil.</p>
    <button type="button" className="btn-sec" onClick={onRecarregar}>Tentar novamente</button>
  </>
  return <><h1>Perfil</h1>
    <Personagem usuarioId={usuarioId} personalizacao={perfil.personalizacao} onSalvar={onSalvarPersonagem} />
    <p className="sequencia"><strong>{dias} {dias === 1 ? 'dia' : 'dias'} em sequência</strong><br/>A primeira abertura de um link oficial de oportunidade por dia conta no horário de Brasília.</p>
    <form className="perfil-form" onSubmit={salvar}>
      <label>Habilidades técnicas<input {...campo('habilidades')} placeholder="Ex.: redes e manutenção de computadores" /></label>
      <label>Interesses (separe por vírgulas)<input {...campo('interesses')} placeholder="Ex.: suporte, infraestrutura" /></label>
      <label>Modalidade preferida<select {...campo('modalidade')}>
        <option value="">Sem preferência</option><option value="presencial">Presencial</option><option value="híbrido">Híbrido</option><option value="remoto">Remoto</option>
      </select></label>
      <button className="btn-sec" disabled={salvando}>{salvando ? <Espera ativa texto="Salvando perfil…" /> : 'Salvar perfil'}</button>
      <span role="status" className="retorno-perfil">{aviso}</span>
      {erro && <p role="alert">{erro}</p>}
    </form>
    <Recomendacoes perfil={perfil} onVer={onVer}/>
  </>
}
