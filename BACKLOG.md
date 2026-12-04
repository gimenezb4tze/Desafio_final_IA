# Backlog do IFstart

A primeira demonstração deve permitir que um estudante de TDS do IFSul encontre uma vaga compatível, identifique uma habilidade pedida, encontre um curso ou projeto relacionado, abra a fonte oficial, salve a oportunidade e consulte as regras de horas complementares.

O [caderno da entrega técnica](ENTREGA-TECNICA.md) reúne o recorte, as perguntas de pesquisa, as evidências por requisito e os repasses para Bryan. O [roteiro da demonstração](DEMONSTRACAO.md) registra o ensaio do protótipo e os casos que precisam rodar no fluxo integrado.

O protótipo de partida, no commit `1395d01`, já tem busca, filtros e telas de detalhes. O [catálogo](frontend/src/data.js) usa exemplos, os botões de candidatura e acesso estão sem destino e os favoritos se perdem ao recarregar. Projetos e horas complementares ainda precisam de um espaço na [interface](frontend/src/App.jsx). Veja também o [contexto do projeto](CONTEXTO.MD).

## Requisitos e pontos a confirmar

- **Desafio.** O material *CBL-DESAFIO-FINAL*, nas páginas 16 e 17, pede IA aplicada a um problema real, limpeza de dados reais, análise exploratória e automação. A parte técnica funcional é avaliada e entregue antes do pitch e pode rodar separadamente da interface. A documentação precisa registrar as *Guiding Questions*, as respostas e as fontes dos dados. **A confirmar** com o professor o prazo, o formato de envio e as evidências específicas esperadas.
- **Uso de IA acordado.** Interpretar requisitos das vagas, verificar elegibilidade por curso e recomendar oportunidades conforme habilidades autodeclaradas, interesses e modalidade preferida. Quando faltar uma ou duas habilidades, indicar capacitação relacionada. Ver os casos de validação no [contexto](CONTEXTO.MD).
- **Fontes para o n8n.** Vagas e outras oportunidades externas entram por APIs ou catálogos automatizáveis. Cursos e trilhas entram pelo catálogo do provedor. A planilha fica reservada aos projetos de ensino do IFSul, com Manuela como responsável proposta pela curadoria. O n8n lê as três entradas e mantém o link oficial de cada item.
- **Horas complementares.** **A confirmar** com a coordenação a versão aplicável à turma e as regras de contagem antes de publicar valores ou cálculos. [Regulamento de atividades complementares do TDS de Sapucaia do Sul](https://intranet.ifsul.edu.br/catalogo/download/documento/2594)

## Perguntas em aberto para a equipe

- [x] **Divisão das fontes.** Vagas, cursos e outras oportunidades externas por API ou catálogo automatizável. Projetos de ensino do IFSul por planilha.
- [ ] **Validar as fontes candidatas.** Testar a [Jooble Brasil](https://br.jooble.org/api/about) para vagas e a [Microsoft Learn Platform Catalog API](https://learn.microsoft.com/en-us/training/support/integrations-learn-platform-api-catalog) para cursos. Avaliar o [catálogo da EV.G](https://www.escolavirtual.gov.br/catalogo) como opção por CSV oficial. Confirmar acesso, custo dentro do plano gratuito, cobertura para TDS, dados retornados e condições de reutilização na IF-14.
- [x] **Público da primeira entrega.** A primeira versão atenderá exclusivamente estudantes do Técnico em Desenvolvimento de Sistemas (TDS).
- [x] **Regra do streak.** Abrir, pelo IFstart, o link oficial de uma vaga, curso ou projeto conta como atividade. A primeira abertura válida do dia conta uma vez, no horário de Brasília.

## Tarefas priorizadas

**P0** prepara a entrega técnica ou resolve uma dependência institucional. **P1** fecha a demonstração web. **P2** indica uma melhoria após o fluxo principal estar pronto. **P, M e G** indicam esforço relativo pequeno, médio e grande.

| Prioridade | ID | Responsável | Tarefa | Resultado esperado | Critério de aceite | Dependências | Esforço |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P0 | IF-01 | Bryan | Fechar o recorte do Desafio | Problema, público e escopo documentados | Registrar o *Challenge*, priorizar as perguntas de pesquisa, confirmar a entrega com o professor e associar cada requisito técnico a uma evidência. | — | M |
| P0 | IF-02 | Manuela | Montar a amostra real e preparar a planilha de projetos | Amostra revisada e planilha compartilhada com a equipe | Registrar origem e data de consulta. Para vagas da amostra, conferir escolaridade e requisitos. Para cada projeto, preencher título, público, prazo, link oficial e status. | IF-01 para fechar o recorte | M |
| P0 | IF-14 | Mohamad | Testar as fontes automatizadas | Fonte de vagas e fonte de cursos recomendadas, com limitações registradas | Registrar requisição, amostra de resposta e campos úteis. Medir quantos anúncios únicos aceitam nível técnico na região e verificar cursos em português, gratuidade, acesso e termos. Usar a amostra revisada da IF-02 para testar o fluxo enquanto a integração candidata estiver em validação. | — | M |
| P0 | IF-03 | Nick | Padronizar e limpar os dados | Formato de catálogo compartilhado entre n8n, IA e frontend | Tratar duplicatas, campos ausentes, datas e termos equivalentes. Cada registro preserva ID estável, tipo, fonte e URL oficial. | IF-02 | M |
| P0 | IF-04 | Manuela | Fazer a análise exploratória | Relatório sobre a amostra antes de aplicar a IA | Mostrar volume por fonte, dados faltantes, escolaridade e habilidades recorrentes. Explicitar os limites da amostra. | IF-03 | M |
| P0 | IF-05 | Nick | Interpretar vagas e recomendar por perfil | Vagas elegíveis com explicação e capacitação relacionada | Comparar a saída com a revisão humana. Testar anúncio que exige ensino superior, escolaridade ambígua e perfil de TDS com uma ou duas habilidades ausentes. | IF-03, IF-04 | G |
| P0 | IF-06 | Mohamad | Integrar as fontes no n8n | Fluxo repetível para vagas, cursos e projetos de ensino | Demonstrar consulta agendada às fontes validadas, leitura dos projetos aprovados da planilha e integração com a IA. Reexecutar com os mesmos dados sem duplicar itens. Retirar dos resultados ativos oportunidades marcadas como encerradas. | IF-02, IF-03, IF-05, IF-14 | G |
| P0 | IF-07 | Manuela | Confirmar regras de horas complementares | Referência aplicável à turma | Registrar a versão do documento, a turma abrangida, os tipos de atividade, os limites e os comprovantes exigidos. | — | P |
| P0 | IF-08 | Bryan | Fechar a entrega técnica e a documentação | Pacote funcional para avaliação antes do pitch | Outra pessoa consegue rodar o fluxo com dados reais. O pacote inclui perguntas com respostas e fontes, análise exploratória e evidências de IA e automação. | IF-01 a IF-06, IF-14 | M |
| P1 | IF-09 | Samuel | Implementar perfil e catálogo no frontend | Vagas, cursos e projetos navegáveis com recomendações | O aluno informa habilidades, interesses e modalidade. A tela explica as recomendações, mostra fonte e prazo quando aplicável e preserva busca e filtros. Exemplos ficam identificados. | IF-03 para integrar o catálogo, IF-05 e IF-06 para os dados reais | G |
| P1 | IF-10 | Samuel | Conectar os links de candidatura e acesso | Ação oficial disponível nos detalhes | Uma vaga aberta leva à candidatura. Cursos e projetos levam à página oficial. Itens encerrados ou sem destino exibem uma situação clara. | IF-09 | P |
| P1 | IF-11 | Samuel | Criar a aba de horas complementares | Consulta por tipo de atividade | Exibir as categorias, os limites e comprovantes fornecidos por Manuela. Enquanto a vigência estiver em confirmação, mostrar a fonte e o status da consulta. | IF-07 para publicar valores | P |
| P1 | IF-12 | Samuel | Persistir favoritos no navegador | Lista de salvos disponível após recarregar | Salvar e remover funcionam nos detalhes, e a lista reflete as duas ações após recarregar a página. | IF-09 | P |
| P1 | IF-13 | Bryan | Validar o fluxo e ensaiar o pitch | Demonstração repetível com uma oportunidade real | Ensaiar perfil, busca, recomendação, curso ou projeto relacionado, link oficial, favorito após recarregar e consulta de horas. Conferir tela estreita, uso por teclado, lint e build com Samuel. | IF-08 a IF-12 | M |
| P2 | IF-15 | Samuel | Exibir o streak | Contagem de dias consecutivos na interface | A primeira abertura de um link oficial pelo IFstart conta uma vez por dia no horário de Brasília. Cliques adicionais no mesmo dia mantêm o contador. Um dia sem atividade interrompe a sequência. | IF-10, IF-13 | P |

A calculadora pode entrar após a validação das regras. O streak é candidato à primeira versão e conta a abertura de um link oficial. Pontuação por certificados e destaque visual de habilidades ficam para uma etapa futura. O Mundi pode ficar fora do roteiro enquanto o botão de acesso estiver sem destino.

## Ordem e trabalho em paralelo

- **Início.** Bryan fecha IF-01. Em paralelo, Mohamad testa as fontes (IF-14), Manuela prepara a planilha e confere as horas (IF-02 e IF-07), e Samuel prepara as telas de IF-09 com exemplos identificados.
- **Entrega técnica.** A amostra de Manuela passa pela padronização de Nick (IF-03), volta para a análise exploratória de Manuela (IF-04) e segue para a IA de Nick (IF-05). Mohamad integra as entradas e a saída no n8n (IF-06). Bryan fecha a entrega técnica (IF-08).
- **Demonstração web.** Samuel integra o catálogo e as recomendações e finaliza os links, favoritos e horas (IF-09 a IF-12). Bryan conduz o ensaio (IF-13). A equipe acrescenta o streak (IF-15) depois de validar o percurso principal.

## Cinco frentes de trabalho

| Responsável | Frente | IDs | Carga estimada |
| --- | --- | --- | --- |
| Bryan | Coordenação, documentação, validação e pitch | IF-01, IF-08, IF-13 | 3 M |
| Manuela | Curadoria da planilha de projetos, análise exploratória e regras de horas | IF-02, IF-04, IF-07 | 2 M + P |
| Nick | Formato dos dados e recomendações com IA | IF-03, IF-05 | G + M |
| Mohamad | Testes de fontes e integração no n8n | IF-14, IF-06 | G + M |
| Samuel | Frontend, incluindo perfil, catálogo, links, horas e favoritos | IF-09 a IF-12, IF-15 | G + 3 P na entrega web, mais P do streak |

Samuel é o responsável pelo frontend indicado pelo grupo. As demais atribuições são uma proposta de divisão para a equipe.
