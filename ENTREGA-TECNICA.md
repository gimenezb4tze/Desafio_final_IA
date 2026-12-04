# Entrega técnica do IFstart

## IF-01 — Problema, público e recorte

Um estudante do Técnico em Desenvolvimento de Sistemas (TDS) do IFSul Câmpus Sapucaia do Sul precisa garimpar anúncios em fontes diferentes, conferir se seu curso é aceito e descobrir como se preparar para os requisitos que ainda não domina. A frequência dessa dificuldade entre estudantes será verificada no ensaio com o público.

**Big Idea** — Formação técnica e entrada no mercado de tecnologia.

**Challenge** — Como ajudar estudantes de TDS do IFSul Sapucaia do Sul a encontrar vagas às quais podem se candidatar e uma forma de desenvolver as habilidades que ainda faltam?

O percurso prioritário parte do perfil com habilidades autodeclaradas, interesses e modalidade de trabalho preferida. O estudante recebe uma recomendação explicada de estágio ou aprendizagem na área de tecnologia. A escolaridade e as demais condições obrigatórias vêm da publicação original. A explicação distingue requisitos atendidos, habilidades ausentes e diferenciais. Se faltar uma ou duas habilidades, o IFstart indica um curso gratuito ou projeto de ensino relacionado. A interface também deve abrir o destino oficial, persistir favoritos e permitir a consulta de horas complementares. A sequência de dias é opcional.

### Guiding Questions

| Ordem | Pergunta | Resposta com a evidência disponível | O que falta verificar |
| --- | --- | --- | --- |
| 1 | Como saber se uma vaga aceita TDS? | Conferir escolaridade, área do curso e demais exigências no anúncio. Há publicações que aceitam técnico, exigem ensino superior ou deixam a escolaridade ambígua. Os [casos reais de ensaio](DEMONSTRACAO.md#casos-com-fontes-reais) exemplificam os três cenários. | A comparação de Bryan está no [resultado da IF-05](analise/validacao.json). |
| 2 | Quais fontes oferecem vagas e capacitações adequadas ao público? | Anúncios originais podem informar a escolaridade e os requisitos. O Moodle do IFRS fornece fichas públicas de cursos. Jooble Brasil, Microsoft Learn e EV.G são candidatos à ingestão. Projetos de ensino do IFSul entram pela planilha de curadoria. Ver a [origem dos dados](#origem-dos-dados). | Mohamad verifica cobertura, acesso gratuito, termos e qualidade das respostas. Bryan mantém a amostra e aprova os projetos. Mohamad recebeu acesso de leitor à planilha e ainda precisa confirmar a leitura pelo n8n. |
| 3 | Como ligar uma habilidade ausente a uma capacitação? | Comparar habilidades técnicas explícitas com o perfil e conferir o conteúdo na ficha oficial do curso ou projeto. Um curso de redes só justifica a indicação quando sua ementa sustenta essa relação. O [cenário de ensaio](DEMONSTRACAO.md#casos-com-fontes-reais) registra a expectativa revisada manualmente. | Bryan registra a comparação e os erros em [IF-05](ENTREGA-DADOS.md#if-05--recomendação-executável). |
| 4 | O estudante entende a indicação e consegue agir? | O protótipo permite buscar e abrir detalhes. Com o [roteiro](DEMONSTRACAO.md), o estudante deverá explicar a indicação e localizar a capacitação e a ação oficial sem ajuda. | Bryan observa estudantes de TDS no fluxo integrado e registra dificuldades. |
| 5 | Como orientar sobre atividades complementares? | A matriz 254 (2022/1) registra 300 h. A matriz 669 (2026/1) registra 210 h, divididas em 150 h básicas e 60 h técnicas pelo Anexo I do PPC reformulado. [Vigência e regras](HORAS-COMPLEMENTARES.md) | Bryan encaminha as dúvidas sobre a aplicação do art. 7 de 2022/1, transições e casos omissos. |

### Requisitos do enunciado e evidências

Fonte consultada em 04/12/2026: *CBL-DESAFIO-FINAL*, pp. 2–15 para as etapas e perguntas, p. 16 para os requisitos técnicos e p. 17 para a entrega. O PDF foi consultado na cópia fornecida à equipe. A p. 17 permite avaliação da parte técnica sem interface. A demonstração web é o percurso de produto acordado pela equipe.

| Requisito | Evidência para a avaliação | Estado em 04/12/2026 |
| --- | --- | --- |
| IA aplicada ao problema real (p. 16) | Entrada com perfil e anúncios reais, saída registrada da IA e comparação com a revisão humana para elegibilidade, habilidades e capacitação. | [IF-05 executada sobre a amostra](ENTREGA-DADOS.md#if-05--recomendação-executável). |
| Limpeza e tratamento de dados reais (p. 16) | Amostra com fonte, data de consulta e URL original. Comparação antes/depois para nulos, duplicatas, formatos e padronização. | [Amostra da IF-02 conferida](dados/amostra-bruta.json). Aguardando a saída da IF-03. |
| Análise exploratória antes do uso (p. 16) | Relatório gerado sobre a amostra limpa, com volume por fonte, dados ausentes, escolaridade, habilidades e limites da amostra. | [Análise preliminar executada](analise/resultado-exploratorio.json). Falta repetir sobre a saída da IF-03. |
| Automação de um processo (p. 16) | Exportação e instruções do workflow n8n. Execução agendada com fontes validadas, projetos aprovados, saída da IA, repetição sem duplicatas e retirada de itens encerrados. | Aguardando validação das fontes na IF-14 e execução da IF-06. |
| Parte técnica funcional com dados reais, viável e entregue antes do pitch (p. 17) | Uma segunda pessoa da equipe executa o pacote e confere a saída com dados reais antes da apresentação. | Reprodução independente da amostra validada na IF-08. A execução integrada do n8n segue pendente. |
| Documentação das perguntas, respostas e origem dos dados (p. 17) | Perguntas priorizadas, respostas com fontes, data da consulta e registro das fontes efetivamente usadas no pacote. | Fontes, data e limites da amostra em [Dados e recomendações](ENTREGA-DADOS.md). Atualizar após a IF-06. |
| Pitch final (p. 17) | Roteiro e ensaio com registro dos testes e resultados. | [Pitch e ensaio inicial](DEMONSTRACAO.md) preparados. IF-13 segue aberta até o ensaio integrado. |

**A confirmar com o professor** — Qual é a data e o canal de envio da parte técnica? Em qual formato devem ser entregues código, dados, instruções e evidências? Há evidências obrigatórias além das páginas 16 e 17, como vídeo, captura do workflow ou relatório específico? Qual é a duração prevista para o pitch? Bryan registra a resposta da turma aqui e ajusta a entrega conforme a orientação.

## IF-08 — Como os dados chegam à recomendação

### Origem dos dados

| Entrada | Origem prevista e estado em 04/12/2026 |
| --- | --- |
| Vagas | Jooble Brasil é candidato e solicita chave. Mohamad verifica condições de acesso, custo, cobertura regional de TDS e se a resposta permite recuperar requisitos, prazo e destino oficial. As vagas do roteiro foram conferidas manualmente nas páginas dos recrutadores. [Jooble REST API](https://br.jooble.org/api/about) |
| Cursos e trilhas | Microsoft Learn documenta catálogo gratuito com autenticação e cadastro da aplicação. A alternativa da EV.G depende da validação do CSV e de sua atualização. O IFRS fornece a página oficial do curso usado no roteiro. [Microsoft Learn](https://learn.microsoft.com/en-us/training/support/integrations-learn-platform-api-catalog) · [Catálogo EV.G](https://www.escolavirtual.gov.br/catalogo) · [Moodle IFRS](https://moodle.ifrs.edu.br/course/info.php?id=10534) |
| Outras oportunidades externas | API ou catálogo automatizável. A confirmar na IF-14 a fonte, condições de acesso e cobertura. |
| Projetos de ensino do IFSul | [Planilha de curadoria](ENTREGA-DADOS.md#if-02--amostra-e-curadoria) e [CSV importável](dados/projetos-ensino.csv). Bryan cadastra e aprova os projetos. Mohamad configura a leitura dos aprovados na IF-06. |
| Catálogo exibido no protótipo | Exemplos estáticos em [frontend/src/data.js](frontend/src/data.js), lidos por [frontend/src/App.jsx](frontend/src/App.jsx). Os exemplos permitem testar a interface local. |

### Fluxo e reprodução das evidências

1. **Ingestão prevista.** O n8n consulta as fontes validadas periodicamente e lê a planilha dos projetos aprovados. Na IF-06, importar o workflow com as instruções de Mohamad, configurar as credenciais no ambiente e guardar o identificador e o resultado da execução. Repetir com a mesma entrada e comparar os IDs. Marcar um item como encerrado na entrada de teste e conferir sua retirada da saída ativa.
2. **Limpeza prevista.** O catálogo padronizado preserva ID, tipo, fonte, URL oficial, prazo e status quando informados. Conferir na IF-03 as contagens e os casos antes/depois, incluindo nulos, duplicatas e datas inválidas ou ausentes.
3. **Análise exploratória.** Reproduzir a [IF-04](ENTREGA-DADOS.md#if-04--análise-exploratória-preliminar) e repetir a comparação com o catálogo de Nick quando a IF-03 estiver pronta.
4. **IA e recomendação.** Reproduzir o [modelo local e a validação da IF-05](ENTREGA-DADOS.md#if-05--recomendação-executável) para conferir escolaridade, habilidades e preferências do perfil.
5. **Interface ensaiada com exemplos.** Rodar os [comandos do repositório](AGENTS.md#comandos-do-projeto). Seguir as ações e comparar os resultados descritos no [ensaio no navegador](DEMONSTRACAO.md#ensaio-no-navegador). Repetir com dados reais após IF-09 e IF-10.

O [registro de reprodução da IF-08](BACKLOG.md#registro-de-reprodução-da-if-08) reúne os comandos, o pré-teste e o retorno independente em Python 3.14.6, com 8 registros únicos, a mesma recomendação para os dois perfis e 12 verificações sem divergências.

### Evidências da integração no n8n

Verificação em 04/12/2026. As branches publicadas do projeto e os PRs consultados ainda aguardam a exportação do workflow e um registro de execução.

| Etapa | Evidência disponível | Teste integrado pendente |
| --- | --- | --- |
| Consulta a fontes e agendamento | O grupo relatou no WhatsApp um teste local bem-sucedido de uma API de vagas. O relatório de teste ainda precisa do nome ou endpoint da fonte, da amostra da resposta e do identificador da execução. | Executar a consulta agendada no n8n e guardar a fonte, o identificador, os campos retornados e a saída. Validar também a fonte de cursos. |
| Leitura da curadoria | Planilha conferida com o CSV e permissão de leitor concedida a Mohamad. A confirmação de leitura pelo n8n segue aberta. | Executar a leitura da aba `projetos_ensino` e conferir o filtro de aprovação com uma cópia de teste identificada. |
| Produção de recomendações | Os scripts locais reproduziram a análise, a recomendação e a validação da amostra. | Registrar uma execução que alimente o modelo com os dados do fluxo e consuma o JSON gerado. |
| Duplicatas e encerramentos | A análise e a validação locais registraram, respectivamente, a contagem de duplicatas da amostra e a exclusão de vagas encerradas das recomendações. | Reexecutar com a mesma entrada e comparar os IDs. Marcar uma oportunidade como encerrada, reexecutar e verificar sua retirada da saída ativa. |

### Repasses para avaliação e integração

| Quem entrega | Evidência | Critério que permite validar |
| --- | --- | --- |
| Professor, via Bryan · IF-01 | Confirmação do prazo, formato, canal e evidências da turma. | Fechar o recorte e as instruções de entrega. |
| Bryan · IF-02 | Amostra com origem, data, escolaridade e situação das vagas, mais acesso à planilha de projetos aprovada para o ensaio. | Reproduzir entradas reais e conferir rastreabilidade. |
| Nick · IF-03 | Esquema, instruções de limpeza e comparação antes/depois. | Conferir nulos, duplicatas, formatos e preservação da fonte. |
| Bryan · IF-04 | Relatório de análise, entrada analisada e instruções para gerar os números. | Reproduzir a análise exploratória anterior à IA. |
| Bryan · IF-05 | Artefato executável e resultados revisados para técnico, superior, ambíguo e lacuna de uma ou duas habilidades. | Comparar a IA com revisão humana e conferir a explicação exibida. |
| Mohamad · IF-14 e IF-06 | Acesso e amostra de cada fonte validada, exportação do workflow, configuração sem segredos e registro de execução. | Rodar o pacote técnico, comprovar automação, repetição sem duplicatas e remoção de encerrados. |
| Bryan e Samuel · IF-07 e IF-11 | Regulamento aplicável à turma, resposta da coordenação sobre a divergência de carga horária, categorias, limites e comprovantes na tela. | Conferir uma atividade e sua referência oficial no ensaio. |
| Samuel · IF-09, IF-10 e IF-12 | Commit ou ambiente com perfil, recomendações, links e favoritos persistentes. | Completar o roteiro no navegador e repetir em tela estreita e por teclado. |

Nick recebe a amostra da IF-02 e repassa o catálogo tratado a Bryan. Mohamad recebe o CSV de curadoria, o contrato e o JSON da IF-05. Samuel recebe a mesma saída de recomendação e a tabela de regras da IF-07. Bryan registra a resposta da coordenação e acompanha o ensaio integrado.
