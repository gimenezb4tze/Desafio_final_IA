import { useState } from 'react'

const arquivos = import.meta.glob('./assets/marcas/*.{png,jpg,svg,webp}', {
  eager: true, import: 'default', query: '?url&no-inline',
})

const marcas = {
  Proceconta: ['proceconta.png', 'clara'],
  OrthoMundi: ['orthomundi.png', 'clara'],
  'Silveiro Advogados': ['silveiro.jpg'],
  Wyntech: ['wyntech.png'],
  IFRS: ['ifrs.png'],
  IFSul: ['ifsul.png'],
  'Instituto Caldeira': ['caldeira.png', 'livre'],
  'Instituto Eldorado': ['eldorado.svg'],
  'Programadores do Amanhã': ['pda.png'],
  'Curso em Vídeo': ['curso-em-video.png'],
  Rocketseat: ['rocketseat.svg'],
  'Fundação Bradesco': ['escola-virtual.svg', 'clara'],
}

const siglas = { IFRS: 'IFRS', IFSul: 'IF', Proceconta: 'PC', OrthoMundi: 'OM', Wyntech: 'WY' }

function iniciais(nome) {
  return siglas[nome] ?? nome.split(/\s+/)
    .filter((palavra) => !/^(da|das|de|do|dos|e)$/i.test(palavra))
    .slice(0, 2).map((palavra) => palavra[0]).join('').toLocaleUpperCase('pt-BR')
}

export default function MarcaOrganizacao({ nome, demonstracao }) {
  const [falhou, setFalhou] = useState(false)
  const [arquivo, fundo] = marcas[nome] ?? []
  const imagem = !demonstracao && !falhou && arquivos['./assets/marcas/' + arquivo]

  return <div className="oferta-marca" aria-hidden="true">
    {imagem ? (
      <img className="oferta-logo" data-fundo={fundo} src={imagem} alt=""
        loading="lazy" decoding="async" onError={() => setFalhou(true)} />
    ) : <span className="oferta-iniciais">{iniciais(nome)}</span>}
  </div>
}
