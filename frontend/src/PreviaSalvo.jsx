import { useEffect, useId, useLayoutEffect, useRef } from 'react'

export const TELA_ESTREITA = '(max-width: 640px)'

export default function PreviaSalvo({ item, onDetalhes, onFechar }) {
  const painel = useRef(null)
  const titulo = useId()

  useLayoutEffect(() => {
    const dialogo = painel.current
    dialogo.showModal()
    return () => dialogo.close()
  }, [])

  useEffect(() => {
    const tamanho = matchMedia(TELA_ESTREITA)
    const conferirTela = (evento) => { if (!evento.matches) onFechar() }
    tamanho.addEventListener('change', conferirTela)
    return () => tamanho.removeEventListener('change', conferirTela)
  }, [onFechar])

  return <dialog ref={painel} className="salvos-previa" aria-labelledby={titulo}
    onCancel={(evento) => { evento.preventDefault(); onFechar() }}>
    <header>
      <span className="oferta-tipo">{item.kind}</span>
      <button type="button" className="btn-sec previa-fechar" aria-label="Fechar prévia" onClick={onFechar}>×</button>
      <h2 id={titulo}>{item.titulo}</h2>
    </header>
    <p className="previa-org">{item.org}</p>
    <p>{item.resumo || item.evidenciaStatus || item.publico || 'Consulte os detalhes da oportunidade.'}</p>
    <button type="button" className="btn-cta flow-button" onClick={onDetalhes}>Abrir detalhes completos</button>
  </dialog>
}
