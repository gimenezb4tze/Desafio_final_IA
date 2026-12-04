# IFstart

O IFstart é a plataforma web do Desafio Final de IA e Dados para estudantes do curso Técnico em Desenvolvimento de Sistemas do IFSul. A ideia é ajudar os alunos a ampliar o currículo com cursos, projetos e programas, encontrar estágios e vagas de jovem aprendiz compatíveis com o curso e consultar regras de horas complementares no mesmo lugar.

## Estado atual

- A interface tem Início, Vagas, Programas, Cursos, Mundi e Salvos. Há busca por título ou instituição, filtros por nível ou modalidade nas vagas e por tema nos cursos, além de telas de detalhes.
- As vagas, os programas e os cursos vêm de dados estáticos em `frontend/src/data.js`. O catálogo atual tem caráter demonstrativo. A tela de detalhes ainda precisa de links de candidatura e acesso ao curso.
- Os favoritos funcionam durante a sessão da página. O estado se perde ao recarregar. A tela Mundi tem uma descrição e um botão sem ação implementada.
- Há um frontend React com Vite. Backend, autenticação, armazenamento compartilhado e integrações com fontes externas ainda não fazem parte do código.

## Escopo discutido pela equipe

- **Oportunidades.** Reunir vagas, cursos, programas e projetos relevantes. O n8n consulta APIs e catálogos automatizáveis para vagas, cursos e outras oportunidades externas. A planilha compartilhada recebe os projetos de ensino do IFSul cadastrados e aprovados pela curadoria. Cada item mantém o link oficial. As fontes candidatas e a distribuição da equipe estão no [backlog](BACKLOG.md).
- **Horas complementares.** Criar uma aba com tipos de atividade, carga aproveitável, limites e referência oficial do curso. Um cálculo de estimativa poderá ser adicionado conforme a equipe confirmar as regras aplicáveis.
- **Perfil e recomendações.** O aluno informa habilidades técnicas, áreas de interesse e modalidade de trabalho preferida. A IA interpreta a escolaridade e as habilidades exigidas ou desejáveis no anúncio. Uma vaga que exige graduação pertence ao público de ensino superior. Para um aluno elegível com uma ou duas habilidades ainda ausentes do perfil, mostrar a oportunidade, explicar a correspondência e indicar um curso ou projeto de ensino relacionado. A primeira entrega atende exclusivamente estudantes de TDS.
- **IA e dados.** A entrega técnica exige IA aplicada, tratamento de dados reais, análise exploratória e automação. O grupo priorizou um fluxo no n8n que processe oportunidades e alimente a recomendação. As fontes e o modo de acesso estão em pesquisa.
- **Horas.** A matriz curricular do TDS de Sapucaia do Sul a partir de 2026/1 registra 210 horas complementares. Conferir a versão do regulamento aplicável à turma antes de exibir os tipos, limites e comprovantes. [Regulamento do curso](https://intranet.ifsul.edu.br/catalogo/download/documento/2594)
- **Engajamento.** O streak é candidato à primeira versão. Abrir pelo IFstart o link oficial de uma vaga, curso ou projeto conta uma vez por dia, no horário de Brasília. Pontuar certificados e horas complementares fica para depois da definição de validação e tratamento de duplicatas. Destacar visualmente habilidades reforçadas por atividades, como Docker após cursos e projetos, também é uma evolução futura.

## Como validar a ideia com estudantes

Roteiro proposto para o primeiro teste com oportunidades reais:

1. Usar a mesma vaga com dois perfis de escolaridade diferentes. Conferir a elegibilidade no anúncio original. Se a escolaridade for ambígua, registrar a dúvida para revisão.
2. Apresentar a um estudante elegível uma vaga com uma habilidade ausente do perfil. Pedir que explique por que recebeu a indicação, identifique a habilidade e encontre uma capacitação relacionada sem ajuda.
3. Pedir ao aluno que abra a oportunidade na fonte, salve-a e encontre a regra de horas aplicável a uma atividade. Registrar onde teve dificuldade.
4. Comparar a interpretação da IA com a revisão humana da amostra. Registrar erros de elegibilidade, habilidades atribuídas sem evidência e indicações de capacitação irrelevantes. Usar os resultados para revisar o backlog antes do pitch.

## Estrutura do repositório

```text
AGENTS.md                Instruções para contribuir e verificar mudanças
CONTEXTO.MD              Público, proposta e estado do protótipo
SKILLS.MD                Catálogo das skills e recursos do Codex
.agents/skills/          Skills compartilhadas com a equipe
.codex/agents/           Perfis de revisão para o Codex
frontend/
  package.json           Scripts e dependências do frontend
  package-lock.json      Versões usadas por npm ci
  vite.config.js         Configuração do Vite
  eslint.config.js       Configuração do ESLint
  public/               Arquivos estáticos
  src/
    main.jsx             Entrada da aplicação
    App.jsx              Navegação, busca, listas, detalhes e favoritos
    data.js              Catálogo de vagas, programas e cursos de exemplo
    App.css              Estilos da interface
    index.css            Estilos globais
    assets/              Imagens e fontes da interface
```

O [README da raiz](README.md) contém o ponto de partida para instalar e executar o protótipo.
