# Backlog do IFstart

**Prazo da entrega final.** Segunda-feira, **7 de dezembro de 2026, até 23h59**, no horário de Brasília. A entrega técnica é o projeto final completo. O percurso permite que um estudante de TDS do IFSul encontre uma vaga compatível, entenda a recomendação, encontre uma capacitação, abra a fonte oficial, salve a oportunidade e consulte as regras de horas complementares.

O [caderno da entrega técnica](ENTREGA-TECNICA.md) reúne o recorte, as perguntas de pesquisa, as evidências por requisito e os repasses para Bryan. O [roteiro da demonstração](DEMONSTRACAO.md) registra o ensaio do protótipo e os casos que precisam rodar no fluxo integrado.

A entrega usa React e Vite, Supabase e o catálogo limpo da IF-03. O aluno consulta oportunidades reais e exemplos marcados, usa o perfil para receber recomendações, abre as fontes, guarda favoritos na própria conta do navegador e consulta as horas por matriz. [Contexto do projeto](../../CONTEXTO.MD) · [Roteiro e evidências](DEMONSTRACAO.md#ensaio-no-navegador)

## Requisitos e pontos a confirmar

- **Desafio.** O material *CBL-DESAFIO-FINAL*, nas páginas 16 e 17, pede IA aplicada a um problema real, limpeza de dados reais, análise exploratória e automação. O pacote inclui o projeto funcional, as *Guiding Questions*, as respostas e a origem dos dados. Os [critérios da entrega final](ENTREGA-TECNICA.md#critérios-da-entrega-final) registram a evidência e a verificação de cada parte.
- **Uso de IA acordado.** Interpretar requisitos das vagas, verificar elegibilidade por curso e recomendar oportunidades conforme habilidades autodeclaradas, interesses e modalidade preferida. Quando faltar uma ou duas habilidades, indicar capacitação relacionada. Ver os casos de validação no [contexto](../../CONTEXTO.MD).
- **Automação.** Uma automação funcional do IFstart no n8n, com entrada e resultado verificáveis, atende ao critério. A IF-06 e a IF-14 acompanham a integração das fontes. A curadoria de projetos de ensino fica com Bryan.
- **Horas complementares.** Exibir a matriz do vínculo acadêmico, a regra e a fonte oficial. A matriz 254 registra 300 h. A matriz 669 registra 210 h, com 150 h de formação básica e 60 h de formação técnica. A entrega usa os documentos disponíveis e identifica as dúvidas como “a confirmar com a coordenação”. [Referências por matriz](../produto/HORAS-COMPLEMENTARES.md)

## Perguntas em aberto para a equipe

- [x] **Divisão das fontes.** Vagas, cursos e outras oportunidades externas por API ou catálogo automatizável. Projetos de ensino do IFSul por planilha.
- [x] **Validar as fontes candidatas.** Jooble Brasil para vagas e catálogo público do Microsoft Learn para cursos, ambos testados no plano gratuito e usados na IF-06. A EV.G não oferece CSV oficial localizável e ficou fora desta entrega. Limites de requisição e termos de reexibição seguem a confirmar. [Relatório da IF-14](../dados/IF-14-FONTES.md)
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

### Situação em 06/12/2026

| Pessoa | Resultado comprovado | Próximo repasse |
| --- | --- | --- |
| Mohamad | IF-14 e IF-06 concluídas. O workflow de ingestão roda no n8n 3.4.4 com Jooble, Microsoft Learn e a cópia de teste da curadoria, passa pela limpeza IF-03 e pela IA IF-05 e cumpre reexecução sem duplicatas e retirada de encerrados. [Automação](../../automacao/README.md) | Bryan revisa as decisões da IA sobre os trechos curtos da Jooble antes de exibi-las ao aluno. Publicar o CSV da planilha para a leitura direta. [Fontes](../dados/IF-14-FONTES.md) |
| Samuel | IF-09 a IF-12 e IF-15 validadas no fluxo integrado em janela estreita. | Refinar o design do percurso com Bryan. [Ensaio](DEMONSTRACAO.md#ensaio-no-navegador) |
| Nick | IF-03 integrada. A amostra e o catálogo têm os mesmos 8 IDs, sem duplicatas. | Usar o esquema limpo como referência para a integração das fontes. [IF-03](../dados/IF-03-LIMPEZA.md) |
| Bryan | IF-01, IF-04, IF-05, IF-07, IF-08 e IF-13 documentadas e verificadas. A amostra e a planilha da IF-02 estão prontas. | A confirmação de leitura pelo n8n segue na frente do Mohamad. Revisar regras institucionais quando houver resposta da coordenação. |
| Manuela | IF-02, IF-04 e IF-07 foram transferidas para Bryan. | A equipe define nova atribuição se houver outra frente. |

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

## Aceites verificados

| ID | Estado | Evidência e trabalho restante |
| --- | --- | --- |
| IF-01 | Concluída | [Escopo, perguntas de pesquisa e critérios](ENTREGA-TECNICA.md#critérios-da-entrega-final). |
| IF-02 | Amostra e curadoria prontas | [Planilha e CSV](../dados/ENTREGA-DADOS.md#if-02--amostra-e-curadoria) conferidos. Confirmação de leitura segue na IF-06 de Mohamad. |
| IF-03 | Concluída | [Catálogo limpo](../../dados/catalogo-if03.json), com 8 IDs preservados e 8 testes de limpeza. |
| IF-04 | Concluída | [Exploração antes e depois](../../analise/resultado-exploratorio.json), com 8 publicações únicas em cada entrada. |
| IF-05 | Concluída | [Análise e recomendações](../../analise/resultado-recomendacoes.json), [12 verificações sem divergências](../../analise/validacao.json) e caso do Samuel no navegador. |
| IF-06 e IF-14 | Concluídas | [Fontes testadas](../dados/IF-14-FONTES.md) e [workflow de ingestão](../../automacao/README.md#if-06--ingestão-de-oportunidades). Em 06/12/2026, 156 registros (54 vagas, 100 cursos, 2 projetos de teste). A reexecução teve 0 inseridos e 0 IDs duplicados, e o projeto de teste encerrado saiu dos abertos. [Registro das execuções](../../automacao/ingestao.execucao.json). As decisões da IA sobre a Jooble pedem revisão humana. |
| IF-07 e IF-11 | Entregues com ressalvas documentadas | [Regras das matrizes 254 e 669](../produto/HORAS-COMPLEMENTARES.md) e consulta no frontend. Cômputos da 254 e transições seguem em confirmação. |
| IF-08 | Pacote disponível | [README](../../README.md#gerar-e-verificar-os-dados), evidências e roteiro de instalação e reprodução. A execução independente anterior está registrada abaixo. |
| IF-09 a IF-10 | Concluídas | Perfil, catálogo, recomendação, status e ações oficiais. A ficha histórica explica a falha do AVA e oferece os editais como referência. [Ensaio](DEMONSTRACAO.md#ensaio-no-navegador) |
| IF-12 | Concluída | Salvar e remover persistem após recarga e ficam separados por conta no navegador. [Ensaio](DEMONSTRACAO.md#ensaio-no-navegador) |
| IF-13 | Ensaio técnico concluído | Fluxo integrado verificado com Playwright. O roteiro pode ser repetido no pitch. [Demonstração](DEMONSTRACAO.md) |
| IF-15 | Implementada | Uma abertura oficial por dia em Brasília, com contagem separada por conta no navegador. |

### Registro de reprodução da IF-08

Pré-teste de Bryan em 04/12/2026, com Python 3.14.7 no Windows e checkout limpo do [commit bcf1a47](https://github.com/gimenezb4tze/Desafio_final_IA/commit/bcf1a473d68d04c5901b5285fdc9e05b50f4a92f). Os três comandos foram executados na raiz, conforme as [instruções da entrega de dados](../dados/ENTREGA-DADOS.md).

```powershell
python -B analise/explorar.py --saida analise/resultado-exploratorio.json
python -B analise/recomendar.py --data 2026-12-04 --saida analise/resultado-recomendacoes.json
python -B analise/validar.py --saida analise/validacao.json
git diff -- analise/resultado-exploratorio.json analise/resultado-recomendacoes.json analise/validacao.json
```

Os três JSONs coincidiram byte a byte com os arquivos no commit. A análise contou 8 registros únicos. Os perfis `tds-uma-lacuna` e `tds-duas-lacunas` receberam a vaga da Proceconta (`vaga-pandape-3408589`). A validação executou 12 verificações com zero divergências. No Windows, o Git avisou sobre conversão de LF para CRLF e o comando `git diff` confirmou o conteúdo.

Bryan encaminhou o retorno do teste independente solicitado a Nick. A execução usou Python 3.14.6 no [commit 7bb822f da main](https://github.com/gimenezb4tze/Desafio_final_IA/commit/7bb822f2e0d176809c07563b32c4b6dc79c24f61). Os diretórios `analise/` e `dados/` têm conteúdo idêntico ao do commit do roteiro. O `git diff` dos arquivos de saída veio vazio, segundo o retorno. O roteiro enviado usou os comandos acima. Ajuda durante a execução ficou sem registro.

Os quatro JSONs recebidos coincidiram byte a byte com os arquivos versionados no commit informado. A análise encontrou 8 registros únicos. Os dois perfis emitiram a recomendação da Proceconta e o relatório registrou 12 verificações com zero divergências. O quarto arquivo, `treino-ia.json`, é a entrada de treino versionada. Seguem pendentes os testes integrados do n8n.
