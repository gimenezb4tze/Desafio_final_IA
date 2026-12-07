import { catalogoPublico } from './lib/catalogoPublico'
import treino from '../../analise/treino-ia.json'

export const normalizar = (s) => s.normalize('NFKD').replace(/\p{M}/gu, '').trim().toLowerCase().replace(/\s+/g, ' ')

const aliases = new Map(Object.entries(treino.vocabulario).flatMap(([habilidade, termos]) =>
  [habilidade, ...termos].map((termo) => [normalizar(termo), normalizar(habilidade)])))
const habilidadeCanonica = (texto) => aliases.get(normalizar(texto)) ?? normalizar(texto)

export function lerHabilidades(texto) {
  const entradas = texto.split(/[,;\n]+/).map(normalizar)
  return new Set(entradas.flatMap((entrada) => [entrada, ...entrada.split(/\s+e\s+/)])
    .filter(Boolean).map(habilidadeCanonica))
}

export function interpretarVaga(id) {
  return catalogoPublico.interpretacoes[id]
}

export function habilidadesObrigatorias(leitura) {
  return Object.values(leitura.obrigatorias).map(({ nome }) => nome)
}

export function trechosAtendidos(texto, habilidades) {
  const palavras = [...texto.matchAll(/[\p{L}\p{M}\p{N}+#]+(?:[.-][\p{L}\p{M}\p{N}+#]+)*/gu)]
  const termos = [...habilidades, ...[...aliases].filter(([, canonica]) => habilidades.has(canonica)).map(([termo]) => termo)]
  const tamanhos = [...new Set(termos.map((h) => h.split(' ').length))].sort((a, b) => b - a)
  const trechos = []

  for (let i = 0; i < palavras.length; i++) {
    const inicio = palavras[i].index
    for (const tamanho of tamanhos) {
      const ultima = palavras[i + tamanho - 1]
      if (!ultima) continue
      const fim = ultima.index + ultima[0].length
      if (!habilidades.has(habilidadeCanonica(texto.slice(inicio, fim)))) continue
      trechos.push({ inicio, fim })
      i += tamanho - 1
      break
    }
  }
  return trechos
}
