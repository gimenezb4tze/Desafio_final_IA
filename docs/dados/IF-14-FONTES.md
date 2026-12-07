# IF-14 — Teste das fontes automatizadas

Responsável: Mohamad. Consultas em 04/12/2026 (testes isolados) e 06/12/2026 (execução no n8n, ver [IF-06](../../automacao/README.md)).

**Resultado.** Recomendo a **Jooble Brasil** para vagas e o **catálogo público do Microsoft Learn** para cursos. As duas funcionam no plano gratuito e já alimentam o workflow do n8n. A EV.G e as "outras oportunidades externas" ficam fora desta entrega.

| Fonte | Uso | Situação | Decisão |
| --- | --- | --- | --- |
| Jooble Brasil | Vagas | Testada. Chave gratuita, obtida em 04/12/2026 | Usada na IF-06, com filtro de títulos de TI e revisão humana das decisões |
| Microsoft Learn, catálogo público | Cursos | Testada. Sem autenticação e sem custo | Usada na IF-06 |
| Microsoft Learn Platform API | Cursos | Não testada. Exige cadastro de aplicação e autenticação Entra | Alternativa caso o catálogo público seja descontinuado |
| EV.G | Cursos | A página do catálogo é uma aplicação JavaScript e não mostra um CSV oficial. A API interna não é documentada e não foi usada | Fora desta entrega. Procurar o conjunto no dados.gov.br ou perguntar à ENAP |
| Outras oportunidades externas | — | Sem fonte candidata | Fora desta entrega |

## Jooble Brasil

**Requisição.** `POST https://br.jooble.org/api/<JOOBLE_API_KEY>` com o corpo JSON `{keywords, location, radius, page}`. A chave fica em `automacao/.env`, fora do Git. Cada página traz até 20 anúncios.

**Campos úteis.** `title`, `company`, `location`, `snippet` (trecho do anúncio), `salary`, `type`, `source` (site do recrutador), `link` e `updated`.

**Medições.**

| Medida | 04/12 (teste isolado) | 06/12 (n8n) |
| --- | --- | --- |
| Buscas (1ª página, raio de 40 km) | 5 | 5 |
| Anúncios recebidos | 100 | 100 |
| Anúncios únicos | 90 | Não medido: o filtro de TI vem antes da deduplicação |
| Com título de TI, depois do filtro | 67 (estimativa sobre os 90 únicos) | 66, dos quais 54 únicos |
| Leitura da escolaridade | Por palavras-chave: 31 aceitam técnico, 1 exige superior, 58 ambíguos | Pela IA da IF-05: 3 aceitam técnico, 4 exigem graduação, 1 área incompatível, 46 ambíguos |

Buscas de 06/12: estágio informática e suporte técnico (Sapucaia do Sul), técnico em informática e estágio em desenvolvimento de sistemas (Porto Alegre) e desenvolvedor júnior (Canoas). Recrutadores mais frequentes em 04/12: infojobs, pandape, vagaspoa, gupy e quickin.

Os números de 06/12 são evidência da versão anterior da ingestão. O fluxo revisado exige evidência explícita para concluir escolaridade, mantém anúncios inconclusivos para revisão e exige o destino final do recrutador antes da publicação.

**Limitações.**
- **Busca ampla.** "Júnior" e "estágio" trazem vagas de outras áreas (advogada, pedagogia, promotor de vendas). O n8n filtra pelo título antes da IA.
- **Trecho curto.** O `snippet` raramente informa a escolaridade. Sem o texto completo, a IA deixa a maioria em `revisao` e quase não encontra habilidades obrigatórias. Por isso não aparecem lacunas nem capacitações.
- **Classificação sem evidência.** Em 06/12, as decisões `inelegivel` da IA citaram trechos que não falam de escolaridade, por exemplo "Install and configure software on workstations". Até a IA ser revisada para essa fonte, as vagas da Jooble só devem chegar ao aluno com revisão humana.
- **Link intermediário.** O `link` aponta para `br.jooble.org/desc/<id>`. Ele abre no navegador, mas devolve HTTP 403 a acessos automatizados, então o fluxo não chega à URL do recrutador. O ID usado é o do link, porque o `id` numérico passa de 2^53 e é arredondado no JSON.
- **Sem prazo.** `updated` é a data de publicação. O fluxo registra `prazo: null`.
- **A mesma vaga em duas fontes.** O "Estágio em TI" da Proceconta apareceu na Jooble com outro ID e outro link. A deduplicação da IF-03 usa ID e publicação oficial, então trata os dois como registros distintos.
- **A confirmar:** limite de requisições do plano gratuito e termos de reexibição dos anúncios no ImPulsa.

## Microsoft Learn, catálogo público

**Requisição.** `GET https://learn.microsoft.com/api/catalog/?locale=pt-br`. O catálogo inteiro vem numa resposta de cerca de 15 MB.

**Medições de 04/12/2026.**

| Medida | Quantidade |
| --- | --- |
| Módulos e trilhas | 4.413 |
| Com versão em português | 4.205 |
| Iniciantes, em português | 1.598 |
| Iniciantes, em português, ligados a TDS (palavras-chave) | 416 |
| Cursos com instrutor (pagos), descartados | 135 |

**No n8n (06/12/2026).** Entram 100 itens iniciantes em português. Primeiro vêm os que citam no título ou no resumo uma habilidade do vocabulário da IA (`analise/treino-ia.json`); só esses recebem `ementa_por_habilidade`, com a frase do título ou do resumo que justifica a indicação. Depois vêm os mais populares. Habilidades cobertas: Microsoft 365 (42 itens), Windows (38), redes (9), pacote Office (8), infraestrutura de TI (6), Java (4), Git (2), Linux, VPN, suporte remoto e ferramentas de produtividade (1 cada).

**Campos úteis.** `uid`, `title`, `summary`, `levels`, `roles`, `products`, `duration_in_minutes`, `locale`, `last_modified` e `url`. O fluxo remove o parâmetro `WT.mc_id` da URL.

**Limitações.**
- O conteúdo é centrado em produtos Microsoft. Há pouco de lógica de programação ou banco de dados genérico.
- Não há campo de habilidade. A ementa usada é o título ou o resumo do módulo.
- Os itens são on-demand e não têm prazo. Salvar o progresso exige conta Microsoft.
- **A confirmar:** se o catálogo público continua suportado, já que a documentação nova aponta para a Learn Platform API, e os termos de reexibição.

## Projetos de ensino

O n8n lê as mesmas colunas de [`dados/projetos-ensino.csv`](../../dados/projetos-ensino.csv) e só aceita linhas com `status_aprovacao = aprovado`. Os dois projetos reais estão `em_revisao` e não entram. A [cópia de teste](../../automacao/entrada-teste/projetos-ensino-teste.csv) acrescenta três cenários com o prefixo `teste-`: aprovado e aberto, aprovado a encerrar e em revisão. A planilha do Google entra quando o CSV for publicado em `PLANILHA_PROJETOS_CSV_URL`.
