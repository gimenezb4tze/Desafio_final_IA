# Automação no n8n

| Workflow | O que faz | Evidência |
| --- | --- | --- |
| [`resumo-amostra.n8n.json`](resumo-amostra.n8n.json) | Agrupa por situação os 8 registros da amostra versionada | [`resumo-amostra.execucao.json`](resumo-amostra.execucao.json) |
| [`ifstart-ingestao.n8n.json`](ifstart-ingestao.n8n.json) | IF-06: coleta as fontes, consolida sem duplicar, retira encerrados e passa pela limpeza e pela IA | [`ingestao.execucao.json`](ingestao.execucao.json) |

## IF-06 — Ingestão de oportunidades

```
Agendamento (6h) ─┬─ Buscas Jooble ─ Jooble API ─ Normalizar vagas ───────┐
Execução manual ──┼─ Microsoft Learn API ─ Normalizar cursos ─────────────┼─ Juntar ─ Consolidar coleta ─ IA ─ Gravar
                  └─ Curadoria de projetos (CSV) ─ Normalizar projetos ───┘
```

- **Fontes:** Jooble para vagas e catálogo público do Microsoft Learn para cursos (ver [IF-14](../docs/dados/IF-14-FONTES.md)), mais a curadoria de projetos com as colunas de `dados/projetos-ensino.csv`.
- **Normalizar:** cada fonte vira o esquema da amostra bruta (IF-03), com `id` estável, `tipo`, `fonte`, `url_oficial`, `consultado_em`, `status` e `trechos`.
- **Consolidar coleta:** junta a coleta com a da execução anterior pelo `id` e marca como `encerrado`, com `motivo_encerramento`:
  - o item que a fonte informa como encerrado;
  - o que tem prazo vencido;
  - o projeto que saiu da curadoria;
  - a vaga ou o curso que a fonte deixou de devolver há mais de 7 dias.

  Uma fonte fora do ar não encerra nada.
- **IA:** o nó HTTP envia a coleta ao serviço `ia` ([`servico_ia.py`](servico_ia.py)), que roda `analise/limpar.py` e `analise/recomendar.py` com os perfis de `dados/perfis-tds.json`. São o mesmo código e os mesmos perfis do pacote da IF-05.
- **Gravar:** escreve em `automacao/saida/` (fora do Git):
  - `coleta-n8n.json`;
  - `catalogo-n8n.json`, no esquema IF-03;
  - `limpeza-n8n.json`;
  - `recomendacoes-n8n.json`, na saída v1;
  - `execucoes.jsonl`, uma linha por execução.

O catálogo e as recomendações do frontend (`dados/catalogo-if03.json` e `analise/resultado-recomendacoes.json`) não são alterados.

### Como rodar

Com o Docker Desktop aberto, dentro de `automacao/`:

1. Copie `.env.example` para `.env` e preencha `JOOBLE_API_KEY`. Sem `PLANILHA_PROJETOS_CSV_URL`, o fluxo lê `entrada-teste/projetos-ensino-teste.csv`.
2. Suba o n8n e o serviço de IA, depois importe o workflow:
   ```powershell
   docker compose up -d
   docker exec impulsa-n8n n8n import:workflow --input=/repo/automacao/ifstart-ingestao.n8n.json
   ```
3. Execute de um destes jeitos:
   - **Pela interface:** abra http://localhost:5678, crie o usuário local, abra **ImPulsa · Ingestão de oportunidades (IF-06)** e use **Execute workflow**. Para o agendamento das 6h, ative o workflow.
   - **Pelo terminal:** as variáveis `-e` evitam conflito de porta com o servidor em execução.
     ```powershell
     docker exec -e N8N_RUNNERS_BROKER_PORT=5690 -e N8N_PORT=5691 impulsa-n8n n8n execute --id=ifstartIngestao01 --rawOutput *> $null
     Get-Content saida/execucoes.jsonl -Tail 1
     ```

No Git Bash, use `MSYS_NO_PATHCONV=1` antes do `docker exec`. Sem isso, o caminho `/repo/...` é convertido para um caminho do Windows.

Para mudar a lógica de um nó, edite o arquivo em [`nos/`](nos/), rode `python -B automacao/gerar_workflow.py` na raiz e reimporte o JSON.

### Critérios de aceite e resultado de 06/12/2026

Rodado no n8n 3.4.4 (Docker), com dados reais da Jooble e do Microsoft Learn e a cópia de teste da curadoria. [Registro completo](ingestao.execucao.json).

| Execução | Teste | Resultado |
| --- | --- | --- |
| 5 | Primeira carga, com a saída vazia | 156 registros: 54 vagas, 100 cursos e 2 projetos de teste aprovados. Os 2 projetos reais e o de teste `em_revisao` ficaram fora. A limpeza IF-03 não descartou nada. A IA recomendou 3 vagas a cada perfil, marcou 5 como inelegíveis e 46 para revisão. |
| 6 | Reexecução com a mesma configuração | 0 inseridos, 156 atualizados, 0 IDs duplicados |
| 7 | `teste-projeto-aprovado-encerrar` trocado para `encerrado` na cópia de teste | Ficou `encerrado` no catálogo, com o motivo, e saiu dos abertos (155 abertos). Uma vaga nova publicada na Jooble entrou com ID próprio. |

Para repetir o teste de encerramento:
1. Troque o `status` da linha `teste-projeto-aprovado-encerrar` para `encerrado` em `entrada-teste/projetos-ensino-teste.csv`.
2. Execute o workflow e confira a última linha de `saida/execucoes.jsonl`.
3. Desfaça a troca.

### Limites conhecidos

- **A IA precisa de revisão humana nas vagas da Jooble.** Os trechos são curtos, então quase todas as vagas ficam em `revisao`, sem lacunas nem capacitação. Algumas `inelegivel` citam trechos que não falam de escolaridade. Detalhes na [IF-14](../docs/dados/IF-14-FONTES.md).
- **Link intermediário.** O `url_oficial` das vagas é o link da Jooble, que redireciona ao anúncio no navegador.
- **Planilha real.** A leitura da planilha do Google depende de publicar o CSV e preencher `PLANILHA_PROJETOS_CSV_URL`.
