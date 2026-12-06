# IF-03 · Padronização e limpeza dos dados

## O que a limpeza entrega

| Artefato | Função |
| --- | --- |
| [`analise/limpar.py`](../../analise/limpar.py) | Lê a amostra bruta, padroniza, remove duplicatas e grava o catálogo e o relatório. |
| [`dados/catalogo-if03.json`](../../dados/catalogo-if03.json) | Catálogo limpo, no mesmo esquema da amostra (`registros[]`). |
| [`analise/limpeza-relatorio.json`](../../analise/limpeza-relatorio.json) | Antes/depois, alterações, duplicatas removidas, descartes e pendências da amostra real. |
| [`analise/testar_limpeza.py`](../../analise/testar_limpeza.py) | 8 testes com defeitos injetados nos próprios registros reais. |
| [`dados/amostra-suja-teste.json`](../../dados/amostra-suja-teste.json) | Entrada **sintética de teste**: os 8 registros reais com defeitos e 4 linhas extras. |
| [`analise/limpeza-relatorio-teste.json`](../../analise/limpeza-relatorio-teste.json) | Antes/depois da amostra suja. |

## Esquema do catálogo

O catálogo mantém os campos da amostra, com ID, tipo, fonte e URL oficial preservados. Assim o `explorar.py`, o `recomendar.py` e o frontend leem o arquivo sem adaptação.

| Campo | Regra no catálogo |
| --- | --- |
| `id` | Preservado. Se faltar, é gerado como `tipo-` mais 10 caracteres de SHA-1 da publicação oficial, estável entre execuções. |
| `tipo` | `vaga`, `curso` ou `projeto_ensino`. Sinônimos como "Estágio" viram `vaga`. |
| `status` | `aberto`, `encerrado` ou `historico`. Vaga aberta com `prazo` anterior à consulta vira `encerrado`. |
| `modalidade` | `presencial`, `remoto`, `híbrido` ou `online`. |
| `prazo`, `consultado_em`, `conclusao_ate` | ISO `AAAA-MM-DD`. Data inválida vira `null` e entra nas pendências. |
| `cidade` | `Cidade/UF`. Sem UF, mantém o nome e registra pendência. |
| `url_oficial` | Esquema e domínio em minúsculas, sem `utm_*`, `fbclid` e `gclid`, sem barra final. O fragmento (`#page=2`) é mantido porque distingue projetos do mesmo documento. |
| `interesses` | Minúsculas, sem repetição, com sinônimos unificados ("infra" vira `infraestrutura`). |
| `trechos`, `revisao_humana`, `ementa_por_habilidade` | Só remove espaços sobrando. O conteúdo não é alterado. |

Um valor ausente permanece `null`. A limpeza não inventa prazo, cidade nem modalidade.

## Regras de duplicata e descarte

- Duplicata: mesmo `id` ou mesma publicação oficial (domínio, caminho, consulta e localizador), **depois** de limpar a URL. Fica o registro mais completo, e os campos vazios dele são preenchidos com os do outro.
- Possível duplicata: mesmo título, instituição e cidade com publicações diferentes. Não remove, só lista para revisão humana. Na amostra, as duas vagas "Estágio em TI" são de recrutadores distintos e não entram.
- Descarte: sem `tipo` válido, `titulo` ou `url_oficial`. O registro sai do catálogo e aparece em `descartados` com o motivo.

## Antes e depois

**A amostra real já estava limpa.** Os 8 registros foram conferidos à mão na IF-02, então a limpeza gerou 8 registros sem nenhuma alteração. O catálogo é idêntico à amostra, e é isso que o teste `test_amostra_real_ja_estava_limpa` verifica.

Para mostrar a limpeza funcionando, `amostra-suja-teste.json` reaproveita os mesmos 8 registros com defeitos típicos de coleta: espaços, caixa, datas em outros formatos, sinônimos, URL com rastreio, linha repetida, linha sem link e tipo desconhecido. Depois da limpeza, o resultado é **igual** ao catálogo da amostra real.

| Medida | Antes | Depois |
| --- | --- | --- |
| Linhas | 12 | 8 |
| Duplicatas removidas | 1 pelo critério do `explorar.py` | 2 (uma por ID, uma por URL com rastreio) |
| Linhas descartadas (sem link, tipo estranho) | 0 | 2, com motivo |
| Valores distintos de `status` | 6 | 3 |
| Valores distintos de `modalidade` | 5 | 3 |
| Valores distintos de `cidade` | 6 | 3 |
| Valores distintos de `fonte` | 7 | 4 |
| Valores distintos de `tipo` | 5 | 3 |
| Datas fora do padrão ISO | 4 | 0 |
| `id`, `url_oficial`, `consultado_em` ausentes | 1, 1, 2 | 0, 0, 0 |
| `prazo` ausente | 12 de 12 | 8 de 8 (a fonte não publica) |

Esses números são de dados **sintéticos de teste**. Não os apresente como limpeza de dados reais coletados.

## Como reproduzir

Na raiz do repositório, com Python 3.10 ou posterior e só a biblioteca padrão:

```powershell
python -B analise/limpar.py
python -B analise/testar_limpeza.py
python -B analise/explorar.py --catalogo-if03 dados/catalogo-if03.json
python -B analise/recomendar.py --catalogo dados/catalogo-if03.json --data 2026-12-04
```

Para a amostra suja:

```powershell
python -B analise/testar_limpeza.py --gravar-amostra-suja dados/amostra-suja-teste.json
python -B analise/limpar.py --entrada dados/amostra-suja-teste.json --saida dados/catalogo-suja.json --relatorio analise/limpeza-relatorio-teste.json
```

Verificado em 05/12/2026: a análise exploratória do catálogo coincide com a da amostra bruta (8 publicações únicas), e as recomendações geradas a partir do catálogo coincidem com `resultado-recomendacoes.json`.

## Repasse

- **Bryan (IF-04, IF-05):** `explorar.py --catalogo-if03` e `recomendar.py --catalogo` já funcionam com o arquivo.
- **Mohamad (IF-06):** a saída do n8n deve ter o esquema acima. Passar a coleta por `limpar.py` (ou replicar as regras num nó de código) antes da IA. Fontes novas podem trazer termos que as tabelas ainda não conhecem; eles aparecem em `pendencias` como `valor_desconhecido`.
- **Samuel (IF-09):** o frontend consome `dados/catalogo-if03.json` em `frontend/src/data.js` e preserva os IDs dos itens em Salvos.

## Limitações

- As tabelas de sinônimos (`status`, `modalidade`, `interesses`, `fonte`) foram escritas a partir da amostra e de variações comuns. Elas precisam crescer quando Jooble, Microsoft Learn ou EV.G entrarem.
- Títulos não são unificados ("Estágio em TI" e "Estágio em Tecnologia da Informação (TI) | POA" continuam diferentes). Só entram em `possiveis_duplicatas_para_revisao` quando instituição e cidade coincidem.
- A deduplicação depende da URL oficial. Anúncios iguais publicados em portais diferentes têm URLs diferentes e não são unidos automaticamente.
- A limpeza ainda não foi rodada sobre dados reais de uma API, porque a IF-14 não entregou nenhuma fonte.
