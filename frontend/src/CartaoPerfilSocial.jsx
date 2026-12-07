import { FotoPersonagem } from './Personagem'
import { linkProfissional } from './dadosSocial'

export default function CartaoPerfilSocial({ perfil, previa = false }) {
  const links = [
    { nome: 'GitHub', url: linkProfissional('github', perfil.github) },
    { nome: 'LinkedIn', url: linkProfissional('linkedin', perfil.linkedin) },
  ].filter(({ url }) => url)
  const Titulo = previa ? 'h4' : 'h2'
  const nome = perfil.nome.trim() || 'Seu nome de exibição'

  return <article className="social-cartao">
    <div className="social-identidade">
      <div className="social-personagem">
        <FotoPersonagem personalizacao={perfil.personalizacao} />
      </div>
      <div>
        <Titulo>{nome}</Titulo>
        {(perfil.estudo || perfil.trabalho) && <dl className="social-locais">
          {perfil.estudo && <div><dt>Estuda em</dt><dd>{perfil.estudo}</dd></div>}
          {perfil.trabalho && <div><dt>Trabalha em</dt><dd>{perfil.trabalho}</dd></div>}
        </dl>}
      </div>
    </div>
    {perfil.habilidades.length > 0 && <ul className="social-habilidades" aria-label="Competências em destaque">
      {perfil.habilidades.map((habilidade) => <li key={habilidade}>{habilidade}</li>)}
    </ul>}
    {links.length > 0 && <ul className="social-links" aria-label="Links profissionais">
      {links.map(({ nome: rede, url }) => <li key={rede}>
        <a href={url} target="_blank" rel="noopener noreferrer"
          aria-label={`${rede} de ${nome} (abre em nova aba)`}>
          {rede} <span aria-hidden="true">↗</span>
        </a>
      </li>)}
    </ul>}
  </article>
}
