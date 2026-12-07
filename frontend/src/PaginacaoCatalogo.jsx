import { Fragment } from 'react'
import { Pagination } from '@heroui/react/pagination'

export const ITENS_POR_PAGINA = 5

function numerosDePagina(atual, total) {
  if (total <= 5) return Array.from({ length: total }, (_, indice) => indice + 1)
  const inicio = Math.max(2, Math.min(atual - 1, total - 3))
  return [1, inicio, inicio + 1, inicio + 2, total]
}

export default function ListaPaginada({ lista, folha, onMudar, titulo, children }) {
  const total = Math.ceil(lista.length / ITENS_POR_PAGINA)
  const atual = Math.max(1, Math.min(folha, total))
  const inicio = (atual - 1) * ITENS_POR_PAGINA
  const numeros = numerosDePagina(atual, total)

  function navegar(evento, destino) {
    // No limite, a seta que recebeu o foco será desabilitada.
    if (destino === 1 || destino === total) {
      evento.target.closest('nav')?.querySelector(`[data-pagina="${destino}"]`)?.focus()
    }
    onMudar(destino)
  }

  return <>
    <ul className="oferta-lista">{lista.slice(inicio, inicio + ITENS_POR_PAGINA).map(children)}</ul>
    {total > 1 && <Pagination className="catalogo-paginacao" aria-label={`Paginação de ${titulo}`}>
      <Pagination.Content>
        <Pagination.Item>
          <Pagination.Previous aria-label="Página anterior" isDisabled={atual === 1}
            onPress={(evento) => navegar(evento, atual - 1)}>
            <Pagination.PreviousIcon />
          </Pagination.Previous>
        </Pagination.Item>
        {numeros.map((numero, indice) => (
          <Fragment key={numero}>
            {numero - numeros[indice - 1] > 1 && <Pagination.Item><Pagination.Ellipsis /></Pagination.Item>}
            <Pagination.Item>
              <Pagination.Link aria-label={`Página ${numero}`} data-pagina={numero}
                isActive={numero === atual} onPress={() => onMudar(numero)}>
                {numero}
              </Pagination.Link>
            </Pagination.Item>
          </Fragment>
        ))}
        <Pagination.Item>
          <Pagination.Next aria-label="Próxima página" isDisabled={atual === total}
            onPress={(evento) => navegar(evento, atual + 1)}>
            <Pagination.NextIcon />
          </Pagination.Next>
        </Pagination.Item>
      </Pagination.Content>
    </Pagination>}
  </>
}
