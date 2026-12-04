# Backlog do IFstart

A primeira demonstração deve permitir que um estudante de TDS do IFSul encontre uma vaga compatível, identifique uma habilidade pedida, encontre um curso ou projeto relacionado, abra a fonte oficial, salve a oportunidade e consulte as regras de horas complementares.

O [caderno da entrega técnica](ENTREGA-TECNICA.md) reúne o recorte, as perguntas de pesquisa, as evidências por requisito e os repasses para Bryan. O [roteiro da demonstração](DEMONSTRACAO.md) registra o ensaio do protótipo e os casos que precisam rodar no fluxo integrado.

O protótipo de partida, no commit `1395d01`, já tem busca, filtros e telas de detalhes. O [catálogo](frontend/src/data.js) usa exemplos, os botões de candidatura e acesso estão sem destino e os favoritos se perdem ao recarregar. Projetos e horas complementares ainda precisam de um espaço na [interface](frontend/src/App.jsx). Veja também o [contexto do projeto](CONTEXTO.MD).

## Requisitos e pontos a confirmar

- **Desafio.** O material *CBL-DESAFIO-FINAL*, nas páginas 16 e 17, pede IA aplicada a um problema real, limpeza de dados reais, análise exploratória e automação. A parte técnica funcional é avaliada e entregue antes do pitch e pode rodar separadamente da interface. A documentação precisa registrar as *Guiding Questions*, as respostas e as fontes dos dados. **A confirmar** com o professor o prazo, o formato de envio e as evidências específicas esperadas.
- **Uso de IA acordado.** Interpretar requisitos das vagas, verificar elegibilidade por curso e recomendar oportunidades conforme habilidades autodeclaradas, interesses e modalidade preferida. Quando faltar uma ou duas habilidades, indicar capacitação relacionada. Ver os casos de validação no [contexto](CONTEXTO.MD).
- **Fontes para o n8n.** Vagas e outras oportunidades externas entram por APIs ou catálogos automatizáveis. Cursos e trilhas entram pelo catálogo do provedor. A planilha fica reservada aos projetos de ensino do IFSul, com Bryan responsável pela curadoria. O n8n lê as três entradas e mantém o link oficial de cada item.
- **Horas complementares.** Matriz 254 (2022/1), 300 h. Matriz 669 (2026/1), 210 h em duas formações. Consultar [vigência, comprovantes e regras pendentes](HORAS-COMPLEMENTARES.md) antes de publicar valores ou cálculos.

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
| P0 | IF-02 | Bryan | Montar a amostra real e preparar a planilha de projetos | Amostra revisada e planilha compartilhada com a equipe | Registrar origem e data de consulta. Para vagas da amostra, conferir escolaridade e requisitos. Para cada projeto, preencher título, público, prazo, link oficial e status. | IF-01 para fechar o recorte | M |
| P0 | IF-14 | Mohamad | Testar as fontes automatizadas | Fonte de vagas e fonte de cursos recomendadas, com limitações registradas | Registrar requisição, amostra de resposta e campos úteis. Medir quantos anúncios únicos aceitam nível técnico na região e verificar cursos em português, gratuidade, acesso e termos. Usar a amostra revisada da IF-02 para testar o fluxo enquanto a integração candidata estiver em validação. | — | M |
| P0 | IF-03 | Nick | Padronizar e limpar os dados | Formato de catálogo compartilhado entre n8n, IA e frontend | Tratar duplicatas, campos ausentes, datas e termos equivalentes. Cada registro preserva ID estável, tipo, fonte e URL oficial. | IF-02 | M |
| P0 | IF-04 | Bryan | Fazer a análise exploratória | Relatório sobre a amostra antes de aplicar a IA | Reproduzir sobre a saída da IF-03 os volumes por fonte e tipo, as duplicatas, os campos ausentes, a escolaridade e as habilidades, com denominadores e limites da amostra. | IF-03 | M |
| P0 | IF-05 | Bryan | Interpretar vagas e recomendar por perfil | Vagas elegíveis com explicação e capacitação relacionada | Executar o modelo e comparar escolaridade, requisitos e evidências com a revisão humana. Testar graduação obrigatória, ambiguidade, encerramento e a mesma vaga em perfis com uma e duas lacunas. Registrar capacitação com ementa e entregar JSON para integração. | IF-03, IF-04 | G |
| P0 | IF-06 | Mohamad | Integrar as fontes no n8n | Fluxo repetível para vagas, cursos e projetos de ensino | Demonstrar consulta agendada às fontes validadas, leitura dos projetos aprovados da planilha e integração com a IA. Reexecutar com os mesmos dados sem duplicar itens. Retirar dos resultados ativos oportunidades marcadas como encerradas. | IF-02, IF-03, IF-05, IF-14 | G |
| P0 | IF-07 | Bryan | Confirmar regras de horas complementares | Referência aplicável à turma | Registrar vigência por vínculo, tipos, cômputos, limites, comprovantes e fonte oficial. Registrar a resposta da coordenação às dúvidas de transição e aplicação antes de fechar o aceite. | — | P |
| P0 | IF-08 | Bryan | Fechar a entrega técnica e a documentação | Pacote funcional para avaliação antes do pitch | Outra pessoa consegue rodar o fluxo com dados reais. O pacote inclui perguntas com respostas e fontes, análise exploratória e evidências de IA e automação. | IF-01 a IF-06, IF-14 | M |
| P1 | IF-09 | Samuel | Implementar perfil e catálogo no frontend | Vagas, cursos e projetos navegáveis com recomendações | O aluno informa habilidades, interesses e modalidade. A tela explica as recomendações, mostra fonte e prazo quando aplicável e preserva busca e filtros. Exemplos ficam identificados. | IF-03 para integrar o catálogo, IF-05 e IF-06 para os dados reais | G |
| P1 | IF-10 | Samuel | Conectar os links de candidatura e acesso | Ação oficial disponível nos detalhes | Uma vaga aberta leva à candidatura. Cursos e projetos levam à página oficial. Itens encerrados ou sem destino exibem uma situação clara. | IF-09 | P |
| P1 | IF-11 | Samuel | Criar a aba de horas complementares | Consulta por tipo de atividade | Exibir as categorias, os limites e comprovantes fornecidos por Bryan. Enquanto a vigência estiver em confirmação, mostrar a fonte e o status da consulta. | IF-07 para publicar valores | P |
| P1 | IF-12 | Samuel | Persistir favoritos no navegador | Lista de salvos disponível após recarregar | Salvar e remover funcionam nos detalhes, e a lista reflete as duas ações após recarregar a página. | IF-09 | P |
| P1 | IF-13 | Bryan | Validar o fluxo e ensaiar o pitch | Demonstração repetível com uma oportunidade real | Ensaiar perfil, busca, recomendação, curso ou projeto relacionado, link oficial, favorito após recarregar e consulta de horas. Conferir tela estreita, uso por teclado, lint e build com Samuel. | IF-08 a IF-12 | M |
| P2 | IF-15 | Samuel | Exibir o streak | Contagem de dias consecutivos na interface | A primeira abertura de um link oficial pelo IFstart conta uma vez por dia no horário de Brasília. Cliques adicionais no mesmo dia mantêm o contador. Um dia sem atividade interrompe a sequência. | IF-10, IF-13 | P |

A calculadora pode entrar após a validação das regras. O streak é candidato à primeira versão e conta a abertura de um link oficial. Pontuação por certificados e destaque visual de habilidades ficam para uma etapa futura. O Mundi pode ficar fora do roteiro enquanto o botão de acesso estiver sem destino.

## Ordem e trabalho em paralelo

### Situação em 04/12/2026 e próximo repasse

| Pessoa | Estado atual | Próximo resultado verificável |
| --- | --- | --- |
| Mohamad | IF-14 e IF-06 em andamento. Está validando as fontes candidatas e montando o fluxo no n8n. | Registrar uma resposta real de cada fonte testada, os campos disponíveis e a cobertura para TDS. Em paralelo, usar a amostra da IF-02 para testar o fluxo. Reexecutar a mesma entrada e conferir IDs únicos e retirada de encerrados. |
| Samuel | Está construindo o fluxo do usuário no frontend. IF-09 a IF-12 compõem o percurso. | Demonstrar com a [saída da IF-05](analise/resultado-recomendacoes.json) como o estudante preenche o perfil, entende a lacuna, abre a capacitação e a fonte, salva a vaga e a reencontra após recarregar. Na consulta de horas, mostrar a matriz, a regra e a fonte. |
| Nick | IF-03 atribuída. A amostra está disponível e a saída limpa ainda é aguardada. | Entregar o catálogo com IDs estáveis e trechos de origem. Registrar as contagens antes e depois da limpeza e repassar o arquivo a Bryan e o esquema a Mohamad e Samuel. |
| Bryan | IF-04 preliminar e IF-05 validada na amostra. IF-02 e IF-07 têm pendências externas. | Compartilhar a planilha de projetos com Mohamad e encaminhar a pergunta à coordenação. Com a IF-03, repetir análise e recomendação. Confirmar a entrega com o professor (IF-01), organizar a reprodução por outra pessoa (IF-08) e ensaiar o percurso com Samuel (IF-13). |
| Manuela | IF-02, IF-04 e IF-07 foram transferidas para Bryan. | A equipe ainda precisa definir uma nova atribuição, caso Manuela assuma outra frente. |

### Dependências entre as entregas

- **Início.** Bryan fecha IF-01 e toca a curadoria da IF-02 e a consulta documental da IF-07 em paralelo. Mohamad testa as fontes (IF-14) e Samuel prepara IF-09 com exemplos identificados.
- **Entrega técnica.** Bryan repassa a amostra da IF-02 a Nick para a IF-03. Bryan já pode analisar a amostra preliminar e testar a IF-05. Com a saída de Nick, Bryan repete IF-04 e revalida a entrada da IF-05. Mohamad recebe a planilha e o JSON da IA para IF-06. Samuel recebe a saída da IF-05 e a tabela da IF-07 para IF-09 e IF-11.
- **Demonstração web.** Samuel integra o catálogo e as recomendações e finaliza os links, favoritos e horas (IF-09 a IF-12). Bryan conduz o ensaio (IF-13). A equipe acrescenta o streak (IF-15) depois de validar o percurso principal.

## Carga de trabalho

| Responsável | Frente | IDs | Carga estimada |
| --- | --- | --- | --- |
| Bryan | Coordenação, curadoria, análise, recomendação, horas, entrega técnica e pitch | IF-01, IF-02, IF-04, IF-05, IF-07, IF-08, IF-13 | G + 5 M + P |
| Nick | Formato e limpeza dos dados | IF-03 | M |
| Mohamad | Testes de fontes e integração no n8n | IF-14, IF-06 | G + M |
| Samuel | Frontend, incluindo perfil, catálogo, links, horas e favoritos | IF-09 a IF-12, IF-15 | G + 3 P na entrega web, mais P do streak |

Bryan assumiu IF-02, IF-04 e IF-07 de Manuela e IF-05 de Nick. A carga registra o esforço relativo original dos itens assumidos.

## Aceites da entrega de Bryan

| ID | Estado | Evidência e pendência |
| --- | --- | --- |
| IF-02 | Aberta | [Amostra e CSV disponíveis](ENTREGA-DADOS.md#if-02--amostra-e-curadoria). Registrar a planilha compartilhada e confirmar o acesso de Mohamad. |
| IF-04 | Preliminar | [Análise executada sobre a amostra](ENTREGA-DADOS.md#if-04--análise-exploratória-preliminar). Repetir sobre a saída da IF-03 de Nick. |
| IF-05 | Validada na amostra | [Saída e comparação reproduzíveis](ENTREGA-DADOS.md#if-05--recomendação-executável). Repetir com o catálogo da IF-03; o consumo no n8n e no frontend segue nas IF-06 e IF-09. |
| IF-07 | Aberta | [Versões, 37 regras e pergunta para a coordenação](HORAS-COMPLEMENTARES.md). Registrar resposta sobre matriz 254, transição e casos omissos. |
