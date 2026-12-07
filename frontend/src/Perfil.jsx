import { useState } from 'react'
import { habilidadesObrigatorias, interpretarVaga, lerHabilidades, normalizar } from './habilidades'
import { contarSequencia, diaBrasilia } from './atividade'
import { situacaoDaOferta, todos, vagas } from './data'
import { salvarPerfil } from './services/perfil'
import Personagem from './Personagem'
import PerfilSocial from './PerfilSocial'
import { Espera, FlyingDropdown, TituloAba } from './Interface'

const modalidades = [
  { id: '', nome: 'Sem preferência' },
  { id: 'presencial', nome: 'Presencial' },
  { id: 'híbrido', nome: 'Híbrido' },
  { id: 'remoto', nome: 'Remoto' },
]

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
    const leitura = interpretarVaga(vaga.id)
    if (situacaoDaOferta(vaga) !== 'Aberto' || leitura?.escolaridade !== 'tecnico_aceito') return []
    const obrigatorias = habilidadesObrigatorias(leitura)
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
    {recomendadas.map(({ vaga, faltam, atendidas, emComum, modalidadeCoincide }) =>
      <article key={vaga.id}>
        <h3>{vaga.titulo} · {vaga.org}</h3>
        <p>Aceita curso técnico.</p>
        <p className="rec-linha"><b>Atendidas</b>
          {atendidas.length ? atendidas.map((h) => <span className="rec-tag ok" key={h}>{h}</span>) : <em>nenhuma</em>}
        </p>
        <p className="rec-linha"><b>A desenvolver</b>
          {faltam.length ? faltam.map((h) => <span className="rec-tag falta" key={h}>{h}</span>) : <em>nenhuma</em>}
        </p>
        <p>Interesses em comum: {emComum.join(', ') || 'nenhum informado'}. Modalidade da vaga: {vaga.modalidadeRotulo || 'a confirmar'}{modalidadeCoincide && ' (sua preferência)'}.</p>
        <button data-item={vaga.id} onClick={() => onVer(vaga)}>Ver vaga</button>
        <Capacitacoes lacunas={faltam} onVer={onVer} />
      </article>)}
  </section>
}

export default function Perfil({ atividade, animarSequencia, onFimSequencia, perfil, estado, usuarioId, onEditar, onVer, onRecarregar, onSalvarPersonagem, habilidadesSalvas, onSalvarHabilidades }) {
  const [aviso, setAviso] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  const editar = (nome, valor) => {
    onEditar((anterior) => ({ ...anterior, [nome]: valor }))
    setAviso('')
    setErro('')
  }
  const campo = (nome) => ({
    value: perfil[nome],
    disabled: salvando,
    onChange: (e) => editar(nome, e.target.value),
  })
  const salvar = async (e) => {
    e.preventDefault()
    setSalvando(true)
    setAviso('')
    setErro('')
    try {
      await salvarPerfil(usuarioId, perfil)
      onSalvarHabilidades(perfil.habilidades)
      setAviso('Perfil salvo.')
    } catch {
      setErro('Não foi possível salvar o perfil. Tente novamente.')
    } finally {
      setSalvando(false)
    }
  }
  const hoje = diaBrasilia()
  const dias = contarSequencia(atividade, hoje)
  if (estado === 'carregando') return <><TituloAba>Perfil</TituloAba><p><Espera ativa texto="Carregando perfil…" /></p></>
  if (estado === 'erro') return <>
    <TituloAba>Perfil</TituloAba>
    <p role="alert">Não foi possível carregar o perfil.</p>
    <button type="button" className="btn-sec" onClick={onRecarregar}>Tentar novamente</button>
  </>
  return <><TituloAba>Perfil</TituloAba>
    <Personagem usuarioId={usuarioId} personalizacao={perfil.personalizacao} onSalvar={onSalvarPersonagem} />
    <div className="sequencia-perfil">
      <svg className="sequencia-icone" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M17 3c1 7-5 9-5 14-2-1-3-3-3-5a10 10 0 1 0 14 0c-1 2-1 3-3 4 2-5 0-10-3-13Z" />
      </svg>
      <div className="sequencia-contagem" data-animar={animarSequencia && dias > 0}
        onAnimationEnd={onFimSequencia}>
        <strong>{dias}</strong> {dias === 1 ? 'dia seguido' : 'dias seguidos'}
      </div>
      <p>{atividade?.dia === hoje ? 'Atividade registrada hoje' : 'Abra um link oficial para contar hoje.'}</p>
    </div>
    <form className="perfil-form" onSubmit={salvar}>
      <label>Habilidades técnicas (separe por vírgulas)<input {...campo('habilidades')} placeholder="Ex.: redes, manutenção de computadores" /></label>
      <label>Interesses (separe por vírgulas)<input {...campo('interesses')} placeholder="Ex.: suporte, infraestrutura" /></label>
      <FlyingDropdown rotulo="Modalidade preferida" valor={perfil.modalidade} opcoes={modalidades}
        disabled={salvando} onChange={(valor) => editar('modalidade', valor)} />
      <button className="btn-sec" disabled={salvando}>{salvando ? <Espera ativa texto="Salvando perfil…" /> : 'Salvar perfil'}</button>
      <span role="status" className="retorno-perfil">{aviso}</span>
      {erro && <p role="alert">{erro}</p>}
    </form>
    <PerfilSocial usuarioId={usuarioId} habilidadesSalvas={habilidadesSalvas} personalizacao={perfil.personalizacao} />
    <Recomendacoes perfil={perfil} onVer={onVer} />
  </>
}
