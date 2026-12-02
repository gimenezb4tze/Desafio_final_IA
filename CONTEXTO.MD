# IFstart

O IFstart é a plataforma web do Desafio Final de IA e Dados para estudantes do curso Técnico em Desenvolvimento de Sistemas do IFSul. A ideia é ajudar os alunos a ampliar o currículo com cursos, projetos e programas, encontrar estágios e vagas de jovem aprendiz compatíveis com o curso e consultar regras de horas complementares no mesmo lugar.

## Estado atual

- A interface tem Início, Vagas, Programas, Cursos, Mundi e Salvos. Há busca por título ou instituição, filtros por nível ou modalidade nas vagas e por tema nos cursos, além de telas de detalhes.
- As vagas, os programas e os cursos vêm de dados estáticos em `frontend/src/data.js`. O catálogo atual tem caráter demonstrativo. A tela de detalhes ainda precisa de links de candidatura e acesso ao curso.
- Os favoritos funcionam durante a sessão da página. O estado se perde ao recarregar. A tela Mundi tem uma descrição e um botão sem ação implementada.
- Há um frontend React com Vite. Backend, autenticação, armazenamento compartilhado e integrações com fontes externas ainda não fazem parte do código.

## Escopo discutido pela equipe

- **Oportunidades.** Reunir vagas, cursos, programas e projetos relevantes. Workalove, o site do IFSul e o SUAP são referências de funcionalidade ou possíveis fontes. Confirmar a origem e a forma de acesso antes de definir integrações. Um catálogo atualizado manualmente com links para as fontes é uma opção inicial.
- **Horas complementares.** Criar uma aba com tipos de atividade, carga aproveitável, limites e referência oficial do curso. Um cálculo de estimativa poderá ser adicionado conforme a equipe confirmar as regras aplicáveis.
- **Engajamento.** Notificações ou sequência de dias de uso são ideias opcionais. A equipe ainda precisa definir o papel do Mundi na entrega.
- **IA e dados.** Confirmar com o enunciado quais resultados são exigidos pelo Desafio. O código atual ainda não demonstra um recurso de IA ou um fluxo de atualização de dados.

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
