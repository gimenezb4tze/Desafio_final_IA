# Backlog do IFstart

**Prazo da entrega final.** Segunda-feira, **7 de dezembro de 2026, até 23h59**, no horário de Brasília. A entrega técnica é o projeto final completo. O percurso permite que um estudante de TDS do IFSul encontre uma vaga compatível, entenda a recomendação, encontre uma capacitação, abra a fonte oficial, salve a oportunidade e consulte as regras de horas complementares.

O [caderno da entrega técnica](ENTREGA-TECNICA.md) reúne o recorte, as perguntas de pesquisa, as evidências por requisito e os repasses para Bryan. O [roteiro da demonstração](DEMONSTRACAO.md) registra o ensaio do protótipo e os casos que precisam rodar no fluxo integrado.

O protótipo de partida, no commit `1395d01`, já tem busca, filtros e telas de detalhes. O [catálogo](frontend/src/data.js) usa exemplos, os botões de candidatura e acesso estão sem destino e os favoritos se perdem ao recarregar. Projetos e horas complementares ainda precisam de um espaço na [interface](frontend/src/App.jsx). Veja também o [contexto do projeto](CONTEXTO.MD).

## Requisitos e pontos a confirmar

- **Desafio.** O material *CBL-DESAFIO-FINAL*, nas páginas 16 e 17, pede IA aplicada a um problema real, limpeza de dados reais, análise exploratória e automação. O pacote inclui o projeto funcional, as *Guiding Questions*, as respostas e a origem dos dados. Os [critérios da entrega final](ENTREGA-TECNICA.md#critérios-da-entrega-final) registram a evidência e a verificação de cada parte.
- **Uso de IA acordado.** Interpretar requisitos das vagas, verificar elegibilidade por curso e recomendar oportunidades conforme habilidades autodeclaradas, interesses e modalidade preferida. Quando faltar uma ou duas habilidades, indicar capacitação relacionada. Ver os casos de validação no [contexto](CONTEXTO.MD).
- **Automação.** Uma automação funcional do IFstart no n8n, com entrada e resultado verificáveis, atende ao critério. A IF-06 e a IF-14 acompanham a integração das fontes. A curadoria de projetos de ensino fica com Bryan.
- **Horas complementares.** Exibir a matriz do vínculo acadêmico, a regra e a fonte oficial. A matriz 254 registra 300 h. A matriz 669 registra 210 h, com 150 h de formação básica e 60 h de formação técnica. A entrega usa os documentos disponíveis e identifica as dúvidas como “a confirmar com a coordenação”. [Referências por matriz](HORAS-COMPLEMENTARES.md)

## Perguntas em aberto para a equipe

- [x] **Divisão das fontes.** Vagas, cursos e outras oportunidades externas por API ou catálogo automatizável. Projetos de ensino do IFSul por planilha.
- [ ] **Validar as fontes candidatas.** Testar a [Jooble Brasil](https://br.jooble.org/api/about) para vagas e a [Microsoft Learn Platform Catalog API](https://learn.microsoft.com/en-us/training/support/integrations-learn-platform-api-catalog) para cursos. Avaliar o [catálogo da EV.G](https://www.escolavirtual.gov.br/catalogo) como opção por CSV oficial. Confirmar acesso, custo dentro do plano gratuito, cobertura para TDS, dados retornados e condições de reutilização na IF-14.
- [x] **Público da entrega final.** Estudantes do Técnico em Desenvolvimento de Sistemas (TDS) do IFSul Câmpus Sapucaia do Sul.
- [x] **Regra do streak.** Abrir, pelo IFstart, o link oficial de uma vaga, curso ou projeto conta como atividade. A primeira abertura válida do dia conta uma vez, no horário de Brasília.

## Tarefas priorizadas

**P0** prepara a entrega técnica ou resolve uma dependência institucional. **P1** fecha a demonstração web. **P2** indica uma melhoria após o fluxo principal estar pronto. **P, M e G** indicam esforço relativo pequeno, médio e grande.

| Prioridade | ID | Responsável | Tarefa | Resultado esperado | Critério de aceite | Entrada para trabalho independente | Esforço |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P0 | IF-01 | Bryan | Fechar o recorte do Desafio | Problema, público, prazo e escopo final documentados | Registrar o *Challenge*, o percurso e os critérios acordados com Bryan. Associar cada requisito a estado, evidência, responsável e forma de verificar. | Enunciado e contexto do curso | M |
| P0 | IF-02 | Bryan | Montar a amostra real e preparar a planilha de projetos | Amostra revisada e planilha compartilhada com a equipe | Registrar origem e data de consulta. Para vagas da amostra, conferir escolaridade e requisitos. Para cada projeto, preencher título, público, prazo, link oficial e status. | Páginas oficiais dos anúncios e projetos | M |
| P0 | IF-14 | Mohamad | Testar as fontes automatizadas | Fonte de vagas e fonte de cursos recomendadas, com limitações registradas | Registrar requisição, amostra de resposta e campos úteis. Medir quantos anúncios únicos aceitam nível técnico na região e verificar cursos em português, gratuidade, acesso e termos. Usar a amostra revisada da IF-02 para testar o fluxo enquanto a integração candidata estiver em validação. | APIs e catálogos candidatos | M |
| P0 | IF-03 | Nick | Padronizar e limpar os dados | Formato de catálogo compartilhado entre n8n, IA e frontend | Tratar duplicatas, campos ausentes, datas e termos equivalentes. Cada registro preserva ID estável, tipo, fonte e URL oficial. | Amostra real versionada | M |
| P0 | IF-04 | Bryan | Fazer a análise exploratória | Relatório sobre a amostra antes de aplicar a IA | Reproduzir sobre a amostra versionada os volumes por fonte e tipo, as duplicatas, os campos ausentes, a escolaridade e as habilidades, com denominadores e limites da amostra. | Amostra e script de análise versionados | M |
| P0 | IF-05 | Bryan | Interpretar vagas e recomendar por perfil | Vagas elegíveis com explicação e capacitação relacionada | Executar o modelo e comparar escolaridade, requisitos e evidências com a revisão humana. Testar graduação obrigatória, ambiguidade, encerramento e a mesma vaga em perfis com uma e duas lacunas. Registrar capacitação com ementa e entregar JSON para integração. | Trechos dos anúncios e perfis fictícios versionados | G |
| P0 | IF-06 | Mohamad | Integrar as fontes no n8n | Fluxo repetível para vagas, cursos e projetos de ensino | Demonstrar consulta agendada a uma fonte pública acessível, leitura de uma cópia importada do CSV com cenários de aprovação identificados como teste e integração com a IA. Reexecutar com os mesmos dados sem duplicar itens. Retirar dos resultados ativos oportunidades marcadas como encerradas. | Fontes públicas, CSV importável e modelo local | G |
| P0 | IF-07 | Bryan | Documentar regras de horas complementares | Referência aplicável ao vínculo | Registrar tipos, cômputos, limites, comprovantes e fonte oficial por matriz. Marcar dúvidas como “a confirmar com a coordenação” e incorporar eventual resposta em revisão posterior. | Matrizes e regulamentos oficiais | P |
| P0 | IF-08 | Bryan | Fechar a entrega técnica e a documentação | Pacote funcional para avaliação antes do pitch | Outra pessoa reproduz análise e IA com a amostra publicada. Acrescentar uma execução funcional do IFstart no n8n com entrada e resultado. Registrar separadamente o avanço da integração das fontes. | Scripts, dados e instruções disponíveis na branch | M |
| P1 | IF-09 | Samuel | Implementar perfil e catálogo no frontend | Vagas, cursos e projetos navegáveis com recomendações | O aluno informa habilidades, interesses e modalidade. A tela explica as recomendações, mostra fonte e prazo quando aplicável e preserva busca e filtros. Exemplos ficam identificados. | JSON de recomendações versionado | G |
| P1 | IF-10 | Samuel | Conectar os links de candidatura e acesso | Ação oficial disponível nos detalhes | Uma vaga aberta leva à candidatura. Cursos e projetos levam à página oficial. Itens encerrados ou sem destino exibem uma situação clara. | Detalhes do catálogo e URLs da amostra | P |
| P1 | IF-11 | Samuel | Criar a aba de horas complementares | Consulta por tipo de atividade | Exibir as categorias, os limites e comprovantes fornecidos por Bryan. Enquanto a vigência estiver em confirmação, mostrar a fonte e o status da consulta. | Tabela de regras por matriz versionada | P |
| P1 | IF-12 | Samuel | Persistir favoritos no navegador | Lista de salvos disponível após recarregar | Salvar e remover funcionam nos detalhes, e a lista reflete as duas ações após recarregar a página. | Catálogo local e armazenamento do navegador | P |
| P1 | IF-13 | Bryan | Validar o fluxo e ensaiar o pitch | Demonstração repetível com uma oportunidade real | Ensaiar perfil, busca, recomendação, curso ou projeto relacionado, link oficial, favorito após recarregar e consulta de horas. Conferir tela estreita, uso por teclado, lint e build no protótipo disponível e registrar etapas simuladas ou pendentes. | Protótipo atual, roteiro e amostra real | M |
| P2 | IF-15 | Samuel | Exibir o streak | Contagem de dias consecutivos na interface | A primeira abertura de um link oficial pelo IFstart conta uma vez por dia no horário de Brasília. Cliques adicionais no mesmo dia mantêm o contador. Um dia sem atividade interrompe a sequência. | Eventos de abertura simulados e relógio de teste | P |

A IF-15 (streak), a calculadora de horas, a pontuação por certificados e o destaque de habilidades são melhorias opcionais. O Mundi é complementar ao percurso final.

## Ordem e trabalho em paralelo

### Situação em 04/12/2026 e próximo repasse

| Pessoa | Estado atual | Próximo resultado verificável |
| --- | --- | --- |
| Mohamad | IF-14 e IF-06 em andamento. | Conferir a automação sobre a amostra e incluir sua evidência no pacote. Na integração das fontes, registrar respostas de teste, confirmar a leitura da planilha, verificar IDs únicos e retirada de encerrados. |
| Samuel | Está construindo o fluxo do usuário no frontend. IF-09 a IF-12 compõem o percurso. | Demonstrar com a [saída da IF-05](analise/resultado-recomendacoes.json) como o estudante preenche o perfil, entende a lacuna, abre a capacitação e a fonte, salva a vaga e a reencontra após recarregar. Na consulta de horas, mostrar a matriz, a regra e a fonte. |
| Nick | A reprodução independente da IF-08 foi validada. A saída limpa da IF-03 segue em aberto. | Entregar o catálogo com IDs estáveis e trechos de origem. Registrar as contagens antes e depois da limpeza e repassar o arquivo a Bryan e o esquema a Mohamad e Samuel. |
| Bryan | IF-01 documentada. IF-04 e IF-05 reproduzidas. Curadoria compartilhada com Mohamad e consulta de horas enviada à coordenação. | Reexecutar análise e recomendação sobre o catálogo da IF-03, conferir fontes e situações das ofertas, reunir as evidências do pacote, ensaiar com Samuel e preparar o envio até 07/12 às 23h59. Incorporar retorno da coordenação quando chegar. |
| Manuela | IF-02, IF-04 e IF-07 foram transferidas para Bryan. | A equipe ainda precisa definir uma nova atribuição, caso Manuela assuma outra frente. |

### Integração dos resultados

Cada responsável pode iniciar e verificar sua tarefa com a entrada indicada na tabela. No ensaio integrado, a equipe compara os resultados independentes com o fluxo conectado e registra o que foi executado com dados reais ou simulados.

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
| IF-01 | Concluída | Prazo e escopo final acordados com Bryan. O [caderno da entrega](ENTREGA-TECNICA.md#critérios-da-entrega-final) registra problema, público, percurso, responsáveis e verificação por critério. |
| IF-02 | Aberta, aguarda confirmação de leitura | [Aba de curadoria](https://docs.google.com/spreadsheets/d/17ihSCTsxcyty-q7vZ8G1C1tD9e09vDETVj8Ep3dpitA/edit#gid=0) conferida com o [CSV versionado](dados/projetos-ensino.csv). Em 04/12/2026, Mohamad solicitou acesso e recebeu permissão de leitor. A notificação pediu a confirmação da abertura da aba e da leitura pelo n8n. |
| IF-04 | Reproduzida na amostra | Em 04/12/2026, rodou localmente com Python 3.14.7. Os 8 registros únicos, sem duplicatas, geraram a mesma [saída exploratória](analise/resultado-exploratorio.json) byte a byte. A repetição com o catálogo da IF-03 segue no ensaio de integração. |
| IF-05 | Reproduzida na amostra | Em 04/12/2026, a [recomendação](analise/resultado-recomendacoes.json) e a [validação](analise/validacao.json) rodaram localmente com Python 3.14.7 e coincidiram byte a byte com as saídas versionadas. Foram 12 verificações, sem divergências na saída final. O repasse para integração segue nas IF-06 e IF-09. |
| IF-07 | Referência documental disponível | Usar as [regras por matriz](HORAS-COMPLEMENTARES.md) na entrega. A consulta sobre matriz 254, transição e casos omissos fica aberta para revisão após retorno da coordenação. |
| IF-08 | Reprodução e automação verificadas | O retorno em Python 3.14.6 confirmou a amostra. O [n8n processou os 8 registros](automacao/resumo-amostra.execucao.json). Bryan reúne as evidências do pacote final e a integração das fontes segue nas IF-06 e IF-14. |

### Registro de reprodução da IF-08

Pré-teste de Bryan em 04/12/2026, com Python 3.14.7 no Windows e checkout limpo do [commit bcf1a47](https://github.com/gimenezb4tze/Desafio_final_IA/commit/bcf1a473d68d04c5901b5285fdc9e05b50f4a92f). Os três comandos foram executados na raiz, conforme as [instruções da entrega de dados](ENTREGA-DADOS.md).

```powershell
python -B analise/explorar.py --saida analise/resultado-exploratorio.json
python -B analise/recomendar.py --data 2026-12-04 --saida analise/resultado-recomendacoes.json
python -B analise/validar.py --saida analise/validacao.json
git diff -- analise/resultado-exploratorio.json analise/resultado-recomendacoes.json analise/validacao.json
```

Os três JSONs coincidiram byte a byte com os arquivos no commit. A análise contou 8 registros únicos. Os perfis `tds-uma-lacuna` e `tds-duas-lacunas` receberam a vaga da Proceconta (`vaga-pandape-3408589`). A validação executou 12 verificações com zero divergências. No Windows, o Git avisou sobre conversão de LF para CRLF e o comando `git diff` confirmou o conteúdo.

Bryan encaminhou o retorno do teste independente solicitado a Nick. A execução usou Python 3.14.6 no [commit 7bb822f da main](https://github.com/gimenezb4tze/Desafio_final_IA/commit/7bb822f2e0d176809c07563b32c4b6dc79c24f61). Os diretórios `analise/` e `dados/` têm conteúdo idêntico ao do commit do roteiro. O `git diff` dos arquivos de saída veio vazio, segundo o retorno. O roteiro enviado usou os comandos acima. Ajuda durante a execução ficou sem registro.

Os quatro JSONs recebidos coincidiram byte a byte com os arquivos versionados no commit informado. A análise encontrou 8 registros únicos. Os dois perfis emitiram a recomendação da Proceconta e o relatório registrou 12 verificações com zero divergências. O quarto arquivo, `treino-ia.json`, é a entrada de treino versionada. Seguem pendentes os testes integrados do n8n.
