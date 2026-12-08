# Entrega técnica do ImPulsa

## IF-01 — Problema, público e recorte

**Entrega final até segunda-feira, 7 de dezembro de 2026, às 23h59, no horário de Brasília.** O pacote técnico é o projeto final completo, com aplicação web funcional, dados reais rastreáveis, IA aplicada, análise exploratória, uma automação em execução no n8n, instruções de reprodução e evidências para avaliação e pitch.

Um estudante do Técnico em Desenvolvimento de Sistemas (TDS) do IFSul Câmpus Sapucaia do Sul precisa garimpar anúncios em fontes diferentes, conferir se seu curso é aceito e descobrir como se preparar para os requisitos que ainda não domina. A frequência dessa dificuldade entre estudantes será verificada no ensaio com o público.

**Big Idea** — Formação técnica e entrada no mercado de tecnologia.

**Challenge** — Como ajudar estudantes de TDS do IFSul Sapucaia do Sul a encontrar vagas às quais podem se candidatar e uma forma de desenvolver as habilidades que ainda faltam?

O estudante preenche o perfil com habilidades autodeclaradas, interesses e modalidade de trabalho preferida. Pode buscar e filtrar oportunidades e recebe uma recomendação explicada de estágio ou aprendizagem em tecnologia. A escolaridade e as demais condições obrigatórias vêm da publicação original. A explicação distingue requisitos atendidos, habilidades ausentes e diferenciais. Se faltar uma ou duas habilidades, o ImPulsa indica um curso gratuito ou projeto de ensino relacionado. O estudante abre a fonte oficial, salva ou remove a vaga e consulta as horas complementares pela matriz do seu vínculo acadêmico.

### Guiding Questions

| Ordem | Pergunta | Resposta com a evidência disponível | O que falta verificar |
| --- | --- | --- | --- |
| 1 | Como saber se uma vaga aceita TDS? | Conferir escolaridade, área do curso e demais exigências no anúncio. Há publicações que aceitam técnico, exigem ensino superior ou deixam a escolaridade ambígua. Os [casos reais de ensaio](DEMONSTRACAO.md#casos-com-fontes-reais) exemplificam os três cenários. | A comparação de Bryan está no [resultado da IF-05](../../analise/validacao.json). |
| 2 | Quais fontes oferecem vagas e capacitações adequadas ao público? | Anúncios originais podem informar a escolaridade e os requisitos. O Moodle do IFRS fornece fichas públicas de cursos. Jooble Brasil, Microsoft Learn e EV.G são candidatos à ingestão. Projetos de ensino do IFSul entram pela planilha de curadoria. Ver a [origem dos dados](#origem-dos-dados). | Mohamad testou Jooble e Microsoft Learn e registrou cobertura, acesso, campos e limites na [IF-14](../dados/IF-14-FONTES.md). O n8n lê a cópia importada da curadoria e só aceita projetos aprovados. Bryan mantém a amostra e aprova os projetos. Termos de reexibição seguem a confirmar. |
| 3 | Como ligar uma habilidade ausente a uma capacitação? | Comparar habilidades técnicas explícitas com o perfil e conferir o conteúdo na ficha oficial do curso ou projeto. Um curso de redes só justifica a indicação quando sua ementa sustenta essa relação. O [cenário de ensaio](DEMONSTRACAO.md#casos-com-fontes-reais) registra a expectativa revisada manualmente. | Bryan registra a comparação e os erros em [IF-05](../dados/ENTREGA-DADOS.md#if-05--recomendação-executável). |
| 4 | O estudante entende a indicação e consegue agir? | O protótipo permite buscar e abrir detalhes. Com o [roteiro](DEMONSTRACAO.md), o estudante deverá explicar a indicação e localizar a capacitação e a ação oficial sem ajuda. | Bryan observa estudantes de TDS no fluxo integrado e registra dificuldades. |
| 5 | Como orientar sobre atividades complementares? | A matriz 254 (2022/1) registra 300 h. A matriz 669 (2026/1) registra 210 h, divididas em 150 h básicas e 60 h técnicas pelo Anexo I do PPC reformulado. [Vigência e regras](../produto/HORAS-COMPLEMENTARES.md) | Exibir a fonte por regra e marcar dúvidas de interpretação ou transição como “a confirmar com a coordenação”. |

### Critérios da entrega final

O enunciado *CBL-DESAFIO-FINAL* orienta as etapas e perguntas (pp. 2–15), os requisitos técnicos (p. 16) e a entrega (p. 17). Bryan definiu o prazo, o escopo do projeto completo e o aceite de uma automação funcional em 04/12/2026. Estados da tabela conferidos sobre a `main` após o PR #5, no commit `c4eb06c`.

| Parte da entrega | Responsável | Evidência disponível e trabalho restante | Como conferir até o prazo |
| --- | --- | --- | --- |
| IA aplicada ao problema real (p. 16, IF-05) | Bryan | Modelo e [validação versionada](../../analise/validacao.json) com dois perfis. Conferir a saída sobre os dados do pacote final. | Comparar a elegibilidade, as lacunas e a capacitação com os anúncios e a ementa. Passar pelos casos de técnico, superior, ambiguidade e oportunidade encerrada. |
| Dados reais e limpeza (p. 16, IF-02 e IF-03) | Bryan e Nick | A [amostra bruta](../../dados/amostra-bruta.json) e o [catálogo limpo](../../dados/catalogo-if03.json) têm 8 publicações únicas e IDs preservados. | Conferir IDs, fonte, URL, data, prazo, escolaridade e situação. Registrar nulos, duplicatas e formatos corrigidos. Confirmar os destinos publicados e a situação das oportunidades usadas. |
| Análise exploratória (p. 16, IF-04) | Bryan | A [análise](../../analise/resultado-exploratorio.json) compara a amostra e a entrada limpa da IF-03. | Rodar o script antes de aplicar a IA e conferir volume, dados ausentes, escolaridade, habilidades e limites da amostra. |
| Automação (p. 16) | Mohamad, com evidência no pacote por Bryan | Workflow de resumo da amostra e [workflow de ingestão da IF-06](../../automacao/README.md#if-06--ingestão-de-oportunidades): coleta agendada da Jooble, do Microsoft Learn e da curadoria, limpeza IF-03 e IA IF-05 no mesmo fluxo. [Resumo](../../automacao/resumo-amostra.execucao.json) · [Ingestão](../../automacao/ingestao.execucao.json) | Subir `automacao/docker-compose.yml`, executar a ingestão duas vezes e conferir 0 inseridos na segunda. Encerrar o projeto de teste na cópia da curadoria e conferir sua saída dos abertos. |
| Perfil, busca, catálogo e recomendações (IF-09) | Samuel | Busca e filtros usam o catálogo integrado. O perfil explica a recomendação com a interpretação dos anúncios e indica capacitação. | Repetir o caso Proceconta com os dois perfis e verificar que a explicação e a capacitação acompanham as lacunas. Conferir busca, filtros, fonte, prazo quando informado e situação da oportunidade. |
| Links oficiais (IF-10) | Samuel | Os detalhes levam às fontes oficiais disponíveis e informam situações encerradas ou históricas. | Abrir da tela de detalhes a fonte de candidatura e a capacitação. Conferir que um item encerrado exibe a situação. |
| Horas complementares (IF-07 e IF-11) | Bryan e Samuel | [Regras por matriz](../produto/HORAS-COMPLEMENTARES.md) e [CSV](../../dados/horas-complementares.csv) ligados à consulta de matrizes na aplicação. | Usar a matriz do vínculo confirmada pelo aluno. Conferir carga total, formação, limite, comprovante, fonte e estado de cada regra. Testar as duas matrizes e um vínculo de transição com interpretação em aberto. |
| Favoritos persistentes (IF-12) | Samuel | A inclusão e a remoção sobrevivem à recarga e são isoladas por conta no navegador. | Salvar uma vaga, recarregar, abrir Salvos, remover a vaga e recarregar novamente. |
| Pacote funcional e documentação (p. 17, IF-08) | Bryan | Reprodução independente registrada para a amostra. O [README](../../README.md) reúne instalação, arquitetura, comandos e verificação do pacote atual. | Rodar o pacote em checkout limpo e abrir a versão web a partir das instruções. Conferir se o documento permite localizar entradas, saídas e as fontes efetivamente usadas. |
| Ensaio e pitch final (p. 17, IF-13) | Bryan e Samuel | [Roteiro e ensaio inicial](DEMONSTRACAO.md) disponíveis. O fluxo da entrega passou pelo ensaio técnico no Playwright. | Completar o percurso com a amostra real, testar teclado e tela estreita, rodar lint e build, e registrar commit, resultados e eventuais limitações da demonstração. |

Na consulta de horas, o vínculo acadêmico define a matriz. A interpretação do art. 7 da matriz 254, os casos de transferência, reingresso e mudança de matriz e as dúvidas descritas para a matriz 669 devem aparecer como “a confirmar com a coordenação”. A entrega final utiliza as regras documentadas e a resposta pode ser incorporada em revisão posterior.

Bryan reúne o commit, os dados, as instruções e as evidências para envio até o fim de 07/12. Canal, formato administrativo e duração do pitch seguem para conferência nos materiais da turma.

## IF-08 — Como os dados chegam à recomendação

### Origem dos dados

| Entrada | Origem e estado em 06/12/2026 |
| --- | --- |
| Vagas | Jooble Brasil, com chave gratuita, consultada pelo n8n. O trecho do anúncio é curto e não traz prazo, e o link passa pela Jooble. As vagas do roteiro foram conferidas manualmente nas páginas dos recrutadores. [IF-14](../dados/IF-14-FONTES.md#jooble-brasil) · [Jooble REST API](https://br.jooble.org/api/about) |
| Cursos e trilhas | Catálogo público do Microsoft Learn (`/api/catalog`, sem autenticação), consultado pelo n8n. A EV.G ficou fora por não oferecer CSV oficial localizável. O IFRS fornece a página oficial do curso usado no roteiro. [IF-14](../dados/IF-14-FONTES.md#microsoft-learn-catálogo-público) · [Moodle IFRS](https://moodle.ifrs.edu.br/course/info.php?id=10534) |
| Outras oportunidades externas | Sem fonte automatizável validada nesta entrega. |
| Projetos de ensino do IFSul | [Planilha de curadoria](../dados/ENTREGA-DADOS.md#if-02--amostra-e-curadoria) e [CSV importável](../../dados/projetos-ensino.csv). Bryan cadastra e aprova os projetos. O n8n lê a [cópia de teste](../../automacao/entrada-teste/projetos-ensino-teste.csv) ou o CSV publicado e só aceita `status_aprovacao = aprovado`. |
| Catálogo exibido no protótipo | O [adaptador do catálogo](../../frontend/src/data.js) usa a saída da IF-03 e inclui fontes complementares e exemplos identificados. |

### Fluxo e reprodução das evidências

1. **Ingestão.** O n8n consulta a Jooble e o Microsoft Learn às 6h e lê a curadoria de projetos aprovados. Para reproduzir, siga as [instruções da IF-06](../../automacao/README.md#como-rodar): configurar a chave no `.env`, subir o n8n e o serviço de IA, importar e executar. Repetir a execução e comparar os IDs. Marcar o projeto de teste como encerrado e conferir sua retirada dos abertos.
2. **Limpeza prevista.** O catálogo padronizado preserva ID, tipo, fonte, URL oficial, prazo e status quando informados. Conferir na IF-03 as contagens e os casos antes/depois, incluindo nulos, duplicatas e datas inválidas ou ausentes.
3. **Análise exploratória.** Reproduzir a [IF-04](../dados/ENTREGA-DADOS.md#if-04--análise-exploratória) e confrontar os resultados das entradas bruta e limpa.
4. **IA e recomendação.** Reproduzir o [modelo local e a validação da IF-05](../dados/ENTREGA-DADOS.md#if-05--recomendação-executável) para conferir escolaridade, habilidades e preferências do perfil.
5. **Interface ensaiada com o catálogo final.** Rodar os [comandos do repositório](../../AGENTS.md#comandos-do-projeto). Seguir as ações e comparar os resultados descritos no [ensaio no navegador](DEMONSTRACAO.md#ensaio-no-navegador). Conferir a indicação da Proceconta com o perfil de TDS.

O [registro de reprodução da IF-08](BACKLOG.md#registro-de-reprodução-da-if-08) reúne os comandos, o pré-teste e o retorno independente em Python 3.14.6, com 8 registros únicos, a mesma recomendação para os dois perfis e 12 verificações sem divergências.

### Evidências da integração no n8n

O [workflow de resumo da amostra](../../automacao/resumo-amostra.n8n.json) lê, via HTTP, o JSON público [fixado no commit `7bb822f`](https://github.com/gimenezb4tze/Desafio_final_IA/blob/7bb822f2e0d176809c07563b32c4b6dc79c24f61/dados/amostra-bruta.json). Agrupa os IDs pelas situações registradas na data da consulta e encaminha situações desconhecidas ao grupo `revisao`. A execução usa a amostra datada e o acesso ao GitHub.

A execução local nº 2, no n8n 2.49.9 em 04/12/2026 às 20h14 de Brasília, terminou com sucesso. O resultado agrupou 8 registros em 4 abertos, 2 encerrados, 2 históricos e 0 em revisão. Os IDs de cada grupo foram comparados com a entrada versionada. [Resultado da execução](../../automacao/resumo-amostra.execucao.json)

Importe o JSON no n8n, inicie a execução manual e abra a saída do nó **Agrupar por situação**. Para reproduzir pela [CLI do n8n](https://docs.n8n.io/hosting/cli-commands/#start-a-workflow), use uma instância de teste e rode na raiz do repositório.

```powershell
n8n import:workflow --input=automacao/resumo-amostra.n8n.json
n8n execute --id=ifstartAmostra01 --rawOutput
```

#### Teste histórico de ingestão das fontes (IF-06)

A versão anterior do workflow de ingestão rodou no n8n 3.4.4 em 06/12/2026, com o serviço de IA em Python no mesmo `docker-compose`. O [workflow atual](../../automacao/ifstart-ingestao.n8n.json) registra saúde por fonte e por consulta, separa o modo de teste e publica somente o pacote revisado. A evidência histórica abaixo corresponde a execuções manuais. [Registro das execuções 5 a 7](../../automacao/ingestao.execucao.json) · [Instruções](../../automacao/README.md)

| Etapa | Evidência | Resultado |
| --- | --- | --- |
| Consulta a fontes e agendamento | Gatilho diário às 6h e execução manual. Jooble com `POST /api/<chave>` e 5 buscas. Microsoft Learn com `GET /api/catalog/?locale=pt-br`. Campos e limites na [IF-14](../dados/IF-14-FONTES.md). | 100 anúncios recebidos, 54 vagas únicas de TI e 100 cursos iniciantes em português. |
| Leitura da curadoria | Cópia de [`projetos-ensino.csv`](../../automacao/entrada-teste/projetos-ensino-teste.csv) com três cenários `teste-`. | Entraram os 2 projetos de teste aprovados. Os 2 projetos reais e o de teste `em_revisao` ficaram fora. |
| Produção de recomendações | O fluxo envia a coleta a `analise/limpar.py` e `analise/recomendar.py` e grava o catálogo IF-03 e a saída v1 da mesma execução. | Limpeza sem descartes. Para cada perfil: 3 vagas recomendadas, 5 inelegíveis e 46 em revisão. Os trechos curtos da Jooble não geram lacunas nem capacitação, e as decisões `inelegivel` precisam de revisão humana. |
| Duplicatas e encerramentos | Reexecução com a mesma configuração e encerramento do projeto de teste. | 0 inseridos, 156 atualizados e 0 IDs duplicados. O projeto de teste ficou `encerrado`, com o motivo, e saiu dos abertos. |

### Publicação do catálogo revisado

O [guia de publicação](../../automacao/README.md#revisar-e-publicar) cobre a migração do Supabase, a revisão editorial e a leitura no Vercel. O pacote armazena o ID da execução, a data, os registros aprovados e as interpretações compatíveis. A saída de teste não pode ser publicada. A confirmação de produção exige o ID de uma execução agendada e uma oportunidade dessa execução visível no domínio público.

Na validação isolada do fechamento, o módulo [Introdução ao Git](https://learn.microsoft.com/pt-br/training/modules/intro-to-git/) foi coletado da API pública do Microsoft Learn, normalizado, revisado com a URL direta e exibido no navegador com um pacote de teste. A leitura do Supabase e a autenticação foram simuladas nesse ensaio. Também foram testados a rejeição de um pacote sem interpretações e o reconhecimento de Microsoft Office como pacote Office. Os arquivos de referência da limpeza, EDA e IA foram reproduzidos; o roteiro continua com 12 verificações e zero divergências.

### Verificação de fechamento em 07/12/2026

| Verificação | Ambiente e resultado |
| --- | --- |
| Código e dados | Instalação limpa, lint e build passaram. Foram 6 testes de frontend, 8 de limpeza, 7 de publicação e 5 dos nós da automação. As cinco saídas versionadas de catálogo, limpeza, EDA e IA e o workflow do n8n foram reproduzidos sem diferenças. A validação da IA executou 12 verificações sem divergências. |
| Cadastro e confirmação | Chrome com Playwright CLI, Supabase local e Mailpit. A primeira conta recebeu a confirmação, solicitou um novo link e recebeu uma segunda mensagem. O link anterior apresentou o aviso de expiração e o novo abriu a sessão. Também foi verificado o retorno neutro para e-mail inexistente e o foco ao entrar no formulário de reenvio. |
| Fluxo acadêmico | O perfil com manutenção de computadores e pacote Office encontrou a recomendação da Proceconta e o curso do IFRS para a lacuna de redes. Foram conferidos busca, abertura da fonte oficial, favoritos após recarregar e as cargas das matrizes 669 e 254. O percurso foi testado a 390 px e incluiu navegação por teclado. |
| Aba Social | Duas contas de teste confirmadas. Foram conferidos adesão, busca, edição e retirada. A consulta anônima retornou HTTP 401 (`42501`). A conta B recebeu zero linhas ao tentar ler ou editar a linha privada da conta A, e a consulta do diretório retornou apenas os campos compartilhados. |
| Vercel e Supabase da equipe | O site publicado respondeu HTTP 200, serviu a aba Social e usou o `impulsa-dev`. O Supabase exigiu autenticação na consulta ao Social. A correção de confirmação fica disponível na Vercel após a integração e o deploy. |

- **Entrega de e-mail em produção.** O SMTP próprio está desativado no `impulsa-dev`. O teste com Mailpit comprova o fluxo local. Para confirmar e-mails fora da equipe, o responsável pelo Supabase precisa configurar um provedor SMTP e verificar a entrega a uma caixa autorizada para o teste. [Configuração de SMTP do Supabase](https://supabase.com/docs/guides/auth/auth-smtp)
- **Catálogo em produção.** A API do projeto usado na Vercel retornou HTTP 404 (`PGRST205`) para `catalogo_impulsa`. A Vercel usa o catálogo incluído no build. A confirmação da publicação dinâmica depende da revisão de uma coleta, das configurações de publicação do n8n e do Supabase e de um deploy com a leitura dinâmica habilitada. [Passos para Mohamad e Nick](../../automacao/README.md#revisar-e-publicar)

### Repasses para avaliação e integração

| Quem entrega | Evidência | Critério que permite validar |
| --- | --- | --- |
| Bryan · IF-01 | Prazo, escopo e critérios documentados no [backlog](BACKLOG.md). | Usar os critérios para conferir o pacote final. |
| Bryan · IF-02 | Amostra com origem, data, escolaridade e situação das vagas, mais acesso à planilha de projetos aprovada para o ensaio. | Reproduzir entradas reais e conferir rastreabilidade. |
| Nick · IF-03 | Esquema, instruções de limpeza e comparação antes/depois. | Conferir nulos, duplicatas, formatos e preservação da fonte. |
| Bryan · IF-04 | Relatório de análise, entrada analisada e instruções para gerar os números. | Reproduzir a análise exploratória anterior à IA. |
| Bryan · IF-05 | Artefato executável e resultados revisados para técnico, superior, ambíguo e lacuna de uma ou duas habilidades. | Comparar a IA com revisão humana e conferir a explicação exibida. |
| Mohamad · IF-14 e IF-06 | Exportação e registro de execução de uma automação para o pacote. Amostras, acessos e resultados dos testes da integração de fontes conforme a evolução da IF-06. | Reproduzir a automação. Na integração, também verificar repetição sem duplicatas e remoção de encerrados. |
| Bryan e Samuel · IF-07 e IF-11 | Categorias, limites, comprovantes e fonte oficial por matriz na tela, com dúvidas sinalizadas. | Conferir uma regra de cada matriz e a sinalização de uma regra ainda em análise. |
| Samuel · IF-09, IF-10 e IF-12 | Commit ou ambiente com perfil, recomendações, links e favoritos persistentes. | Completar o roteiro no navegador e repetir em tela estreita e por teclado. |

Nick recebe a amostra da IF-02 e repassa o catálogo tratado a Bryan. Mohamad recebe o CSV de curadoria, o contrato e o JSON da IF-05. Samuel recebe a mesma saída de recomendação e a tabela de regras da IF-07. Bryan registra a resposta da coordenação e acompanha o ensaio integrado.
