# Dados e recomendações do ImPulsa

Consulta das fontes e execução de referência em **04/12/2026**. A amostra cobre o Técnico em Desenvolvimento de Sistemas (TDS) do IFSul Sapucaia do Sul. Vagas regionais de suporte foram escolhidas para testar a decisão sobre escolaridade e a recomendação de capacitação.

## IF-02 · Amostra e curadoria

A [amostra bruta](../../dados/amostra-bruta.json) preserva os IDs, URLs, datas, prazos, situação da oferta e trechos selecionados. `trechos` registra fragmentos curtos com rótulos de seção, reticências quando há cortes e indicação de resumo quando aplicável. `revisao_humana` guarda a leitura de referência separadamente. Status aberto em vaga indica candidatura visível no dia da consulta. Prazo nulo indica que a data de inscrição daquela publicação não foi localizada. O prazo de conclusão do curso é registrado em campo próprio.

| Fonte | Publicações verificadas |
| --- | --- |
| Pandapé do recrutador | [Proceconta](https://proceconta.pandape.infojobs.com.br/Detail/3408589), técnico aceito em área correlata, e [OrthoMundi](https://orthomundi.pandape.infojobs.com.br/Detail/3963377), graduação em andamento obrigatória. |
| Gupy do recrutador | [Silveiro Advogados](https://silveiroadvogados.gupy.io/jobs/12929949), nível de ensino ambíguo, e [Wyntech](https://wyntech.gupy.io/job/eyJqb2JJZCI6MTI4MDA1NzAsInNvdXJjZSI6Imd1cHlfcG9ydGFsIn0%3D), técnico aceito com inscrições encerradas. |
| IFRS | Turmas [2026A](https://moodle.ifrs.edu.br/course/info.php?id=10079), concluída, e [2026B](https://moodle.ifrs.edu.br/course/info.php?id=10534), com ficha pública consultada e acesso por login. A [oferta EaD 2026 do IFRS](https://estude.ifrs.edu.br/inscricoes-abertas/cursos-ead-2025-plataforma-moodle/) informa inscrição gratuita. A ficha 2026B tem 200 h, conclusão até 31/01/2027 e mínimo de 28 dias a partir da inscrição para obtenção do certificado. |
| IFSul | Ambiente virtual do TDS e Arte Contemporânea para Cursos Técnicos Integrados. O [registro institucional](https://ava.ifsul.edu.br/reitoria/mod/resource/view.php?id=5240) permite localizar os projetos por PJE2022057 e PJE2022172. São referências históricas com público aplicável. O registro não informa prazo de inscrições nem uma edição atual. |

A [planilha importável de curadoria](../../dados/projetos-ensino.csv) contém exclusivamente projetos de ensino do IFSul. `status_aprovacao` é decisão de curadoria de Bryan, com valores `em_revisao`, `aprovado` ou `recusado`. `status` é a situação da oferta. Os dois registros começam em revisão, com status histórico e evidência oficial. Só incluir no n8n linhas aprovadas com publicação e disponibilidade conferidas.

A [planilha de curadoria](https://docs.google.com/spreadsheets/d/17ihSCTsxcyty-q7vZ8G1C1tD9e09vDETVj8Ep3dpitA/edit#gid=0) está no Google Planilhas. Em 04/12/2026, as 13 colunas e os dois registros da aba `projetos_ensino` foram conferidos com o CSV. Bryan enviou o link a Mohamad, liberou a leitura para a conta que solicitou acesso e pediu que ele confirme a abertura da aba e a leitura pelo n8n. O compartilhamento é restrito. O aceite fecha após a confirmação de leitura por Mohamad. As credenciais do n8n ficam no ambiente da equipe.

## IF-04 · Análise exploratória

A [saída gerada](../../analise/resultado-exploratorio.json) preserva os denominadores e foi produzida antes da execução de IA. A comparação inclui o catálogo da IF-03. Amostra e catálogo têm as mesmas 8 publicações e nenhum ID duplicado. A contagem usa uma cópia em memória com chaves de publicação únicas. A amostra bruta permanece intacta.

| Medida | Resultado |
| --- | --- |
| Volume por tipo, de 8 publicações | 4 vagas, 2 cursos, 2 projetos de ensino. |
| Volume por fonte, de 8 publicações | 2 Pandapé, 2 Gupy, 2 Moodle IFRS e 2 no registro de projetos de ensino do IFSul. |
| Situação, de 8 publicações | 4 itens abertos conforme a consulta (3 vagas e 1 turma), 2 encerrados (1 vaga e 1 turma) e 2 projetos históricos. A turma disponível exige login para matrícula. |
| Duplicatas, de 8 linhas | 0 por ID ou publicação oficial. As 2 vagas intituladas “Estágio em TI” são de recrutadores distintos. O mesmo documento hospeda projetos diferentes, identificados pelo código PJE. As turmas do mesmo curso têm datas e IDs próprios. |
| Campos ausentes, de 8 publicações | Prazo de inscrição em 8/8, modalidade em 3/8 e cidade em 3/8. Cidade fica vazia para as duas turmas EaD e para a vaga Wyntech sem local explícito na página conferida. Os demais campos medidos constam em 8/8. |
| Escolaridade, de 4 vagas | 2 aceitam técnico, das quais 1 seguia aberta. 1 vaga exige graduação e 1 mantém a escolaridade ambígua. |
| Habilidades, de 4 vagas | Redes é obrigatória em 2/4. Manutenção de computadores, pacote Office, informática básica, sistemas operacionais e ferramentas de produtividade aparecem em 1/4 cada. Cada diferencial listado ocorre em 1/4. Uma habilidade repetida na mesma vaga é contada uma vez, no grupo de maior exigência. A contagem inclui a vaga encerrada. |

A amostra mostra que duas vagas com título igual podem ter critérios de escolaridade diferentes. Redes recorre nos anúncios de suporte coletados e já tem capacitação relacionada na amostra. A escolha dirigida de quatro vagas da mesma área serve para validar comportamento. Ela não estima a proporção regional de vagas para técnico nem a frequência de habilidades em outros tipos de oportunidade.

Reproduza na raiz com Python 3.10 ou posterior, usando apenas a biblioteca padrão.

```powershell
python -B analise/explorar.py --catalogo-if03 dados/catalogo-if03.json --saida analise/resultado-exploratorio.json
```

O comando compara a amostra com o catálogo limpo da IF-03. Ele espera um objeto com `registros` e os campos da amostra, com IDs preservados. Se o esquema entregue for diferente, adapte a leitura de entrada com Nick e registre o mapeamento. A análise por escolaridade e habilidade usa a revisão humana vinculada por ID. Vagas novas aparecem na lista `vagas_sem_revisao` até serem anotadas. Comparar os totais e explicar diferenças antes de fechar IF-04.

## IF-05 · Recomendação executável

O modelo **IFstart TF-IDF + vizinho mais próximo (v1)** interpreta a escolaridade e o papel de cada trecho do anúncio. Ele aprende com [exemplos sintéticos rotulados](../../analise/treino-ia.json), independentes dos anúncios reais. Um vocabulário liga habilidades técnicas a trechos do anúncio. Regras de negócio aplicam escolaridade, situação e prazo, comparam as habilidades obrigatórias com o perfil e consultam as fichas oficiais. [Instruções de classificação e treinamento](../../analise/instrucoes-ia.txt)

O modelo roda localmente, sem serviço pago, chave de API ou dependências externas ao Python. A modalidade preferida e a interseção de interesses influenciam a ordem das recomendações. Diferenciais aparecem na explicação estruturada e ficam fora da lista de lacunas. Uma ou duas lacunas acionam uma busca por ementa, com preferência pela capacitação que cobre mais habilidades. O catálogo pode indicar uma capacitação para cada habilidade quando não houver uma opção que cubra as duas. Itens com situação incerta vão para revisão. O escopo avaliado é suporte em TI. O modelo precisa de exemplos e vocabulário adicionais para novos domínios e revisão humana quando a redação for ambígua.

### Reproduzir

Na raiz, com Python 3.10 ou posterior:

```powershell
python -B analise/recomendar.py --data 2026-12-06 --saida analise/resultado-recomendacoes.json
python -B analise/validar.py --saida analise/validacao.json
```

O primeiro comando lê o [catálogo limpo](../../dados/catalogo-if03.json) e os [perfis fictícios](../../dados/perfis-tds.json), substituíveis com `--catalogo` e `--perfis`. Cada vaga precisa de `trechos` no formato objeto de ID → texto, com seção e contexto preservados. Cursos ou projetos podem ter `ementa_por_habilidade` no formato habilidade → fragmento oficial. Cada perfil presume matrícula no TDS e fornece `id`, `habilidades`, `interesses` e `modalidade`. Use a data da amostra para reproduzir o ensaio. Num novo ensaio, consulte novamente as fontes e atualize as datas e situações antes de gerar a recomendação.

### Repasse ao n8n e ao frontend

Mohamad pode ler o JSON de saída por arquivo ou stdout (omita `--saida`). A entrada segue o [contrato IF-03](IF-03-LIMPEZA.md#esquema-do-catálogo). Preserve IDs na atualização e mantenha `trechos`, `status`, `prazo`, `interesses` e `modalidade` nas vagas. Encerrados podem ficar no catálogo para consulta, com o estado registrado. Envie o catálogo e a saída v1 da mesma execução. `resultados[].recomendacoes_ativas` vale para os perfis fictícios da execução. As `decisoes[]` com estado `revisao` podem alimentar uma fila.

O React combina `interpretacoes[id]` com o catálogo usando o mesmo ID. Aplica a data de Brasília, elegibilidade e até duas lacunas ao perfil autenticado e ordena por modalidade, interesses em comum e quantidade de lacunas. As capacitações usam a ementa do catálogo e a curadoria local, que inclui a trilha Office na Prática. A atualização atual acontece por arquivo e build, com o n8n sob responsabilidade do Mohamad. Mantenha as entradas do modelo livres de dados pessoais de alunos.

| Campo da [saída v1](../../analise/resultado-recomendacoes.json) | Uso |
| --- | --- |
| `versao`, `modelo`, `avaliado_em` | Identificar o contrato, a versão de referência e a data de avaliação. |
| `resultados[].perfil_id` e `recomendacoes_ativas[]` | Encontrar por perfil os IDs ordenados das vagas que podem ser exibidas. |
| `resultados[].decisoes[]` | Unir pelo ID para mostrar título, status, fonte, prazo, link oficial, explicação, lacunas e capacitação. `estado` pode ser `recomendada`, `baixa_aderencia`, `inelegivel`, `revisao` ou `encerrada`. |
| `interpretacoes[id]` | Samuel exibe as evidências de escolaridade, requisitos e diferenciais em separado. A leitura de referência do modelo fica em `modelo`, junto das similaridades por trecho. |
| `capacitacoes[].habilidades_cobertas` | Mostrar a ementa que justifica cada indicação no link oficial. `conclusao_ate` indica o fim do curso. O acesso pode exigir conta do provedor. |

### Validação sobre o catálogo de entrega

[A validação reproduzível](../../analise/validacao.json) registra entrada, resultado esperado e observado. Foram **12 verificações, sem divergências na saída final**. Quatro comparam escolaridade, habilidades e referências com a revisão humana. Oito conferem decisões em dois perfis.

| Entrada | Esperado | Observado |
| --- | --- | --- |
| Proceconta, `tds-uma-lacuna` com manutenção e Office | Recomendar com lacuna de redes e ementa que cubra redes. | Recomendou a turma 2026B do IFRS e mostrou o conteúdo de redes. Informou aderência a suporte e à modalidade presencial. |
| Proceconta, `tds-duas-lacunas` só com Office | Recomendar e apontar redes mais manutenção. | Explicação atualizada. A mesma turma cobriu as duas lacunas, com fragmentos de ementa distintos. |
| OrthoMundi, ambos os perfis | Excluir por graduação obrigatória. | `inelegivel` e fora da lista ativa. |
| Silveiro Advogados, ambos os perfis | Encaminhar a escolaridade para revisão. | `revisao` e fora da lista ativa. |
| Wyntech, ambos os perfis | Retirar das recomendações ativas. | `encerrada`, apesar de aceitar curso técnico. |

Na leitura isolada do classificador, o trecho “Ensino Técnico ou Superior” da Proceconta levou ao rótulo errado de graduação obrigatória. A saída final registra esse erro e a correção feita pela regra de alternativa explícita. Nas outras três vagas, a escolaridade final coincidiu com a classificação do modelo. A validação cobre os casos usados na construção do piloto. Em 06/12/2026, a execução sobre a saída de Nick repetiu as 12 verificações sem divergências. A equipe deve comparar com revisão humana de outros anúncios antes de ampliar o catálogo.
