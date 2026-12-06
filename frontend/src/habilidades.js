import resultado from '../../analise/resultado-recomendacoes.json'

export const normalizar = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().replace(/\s+/g, ' ')

export function lerHabilidades(texto) {
  const entradas = texto.split(/[,;\n]+/).map(normalizar)
  return new Set(entradas.flatMap((entrada) => [entrada, ...entrada.split(/\s+e\s+/)]).filter(Boolean))
}

export function interpretarVaga(id) {
  return resultado.interpretacoes[id]
}

export function habilidadesObrigatorias(leitura) {
  return Object.values(leitura.obrigatorias).map(({ nome }) => nome)
}

export function trechosAtendidos(texto, habilidades) {
  const palavras = [...texto.matchAll(/[\p{L}\p{M}\p{N}+#]+(?:[.-][\p{L}\p{M}\p{N}+#]+)*/gu)]
  const tamanhos = [...new Set([...habilidades].map((h) => h.split(' ').length))].sort((a, b) => b - a)
  const trechos = []

  for (let i = 0; i < palavras.length; i++) {
    const inicio = palavras[i].index
    for (const tamanho of tamanhos) {
      const ultima = palavras[i + tamanho - 1]
      if (!ultima) continue
      const fim = ultima.index + ultima[0].length
      if (!habilidades.has(normalizar(texto.slice(inicio, fim)))) continue
      trechos.push({ inicio, fim })
      i += tamanho - 1
      break
    }
  }
  return trechos
}
