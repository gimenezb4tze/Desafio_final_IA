# Automação no n8n

O [workflow de resumo](resumo-amostra.n8n.json) e sua [execução registrada](resumo-amostra.execucao.json) demonstram a leitura e o agrupamento dos oito registros da amostra. O [workflow de ingestão](ifstart-ingestao.n8n.json) é o fluxo da IF-06. Os [registros de execução 5 a 7](ingestao.execucao.json) correspondem à versão anterior do workflow, com fontes reais de vagas e cursos e uma curadoria de teste. A [execução nº 10](agendamento.execucao.json), em 07/12/2026 às 22h19 de Brasília, foi iniciada pelo Schedule Trigger de uma cópia de teste do workflow, com publicação desligada. Terminou com sucesso, com as três fontes respondendo e 141 registros coletados e processados.

## Como rodar

1. Abra o Docker Desktop. Em `automacao/`, copie `.env.example` para `.env` e preencha `JOOBLE_API_KEY` e `PLANILHA_PROJETOS_CSV_URL`. Use um endereço CSV ao qual a instância tenha acesso autorizado. Para exercitar apenas a cópia de curadoria de teste, configure `IFSTART_MODO_TESTE=true`.
2. Suba os serviços e importe o workflow.

   ```powershell
   docker compose up -d
   docker exec impulsa-n8n n8n import:workflow --input=/repo/automacao/ifstart-ingestao.n8n.json
   ```

3. Abra [o editor local](http://localhost:5678), selecione **ImPulsa · Ingestão de oportunidades (IF-06)** e execute manualmente para conferir a saúde das fontes. Em produção, publique e ative o workflow para rodar diariamente às 6h de Brasília. Confirme o tipo de gatilho na execução seguinte.

A execução grava `saida/execucao-n8n.json` com catálogo, relatório de limpeza, EDA, IA e identificador da execução. O histórico fica em `saida/execucoes-n8n.jsonl`. O modo de teste usa arquivos separados e a etapa de publicação recusa o pacote. O status de publicação aparece no último nó.

A curadoria só é considerada completa quando o CSV é válido. Uma resposta vazia com cabeçalho válido retira projetos que perderam aprovação. Uma falha preserva a curadoria anterior. A Jooble registra sucesso por consulta e o Microsoft Learn registra a saúde da resposta. Ausência nesses recortes não encerra vagas nem cursos. Prazo vencido e situação explícita continuam tendo efeito.

## Revisar e publicar

1. Rode a primeira coleta real com `IFSTART_PUBLICAR=false`. Use a saída para conferir requisitos, escolaridade, situação, título e destino oficial. Na Jooble, registre a URL final do recrutador. Anúncios sem evidência suficiente ficam em revisão.
2. Na raiz do repositório, liste os candidatos com `python -B automacao/registrar_revisao.py`. Após conferir uma publicação, registre o aceite com o ID e o endereço final.

   ```powershell
   python -B automacao/registrar_revisao.py --id ID_REVISADO --url-oficial URL_HTTPS_FINAL
   ```

   O comando verifica se a URL final responde e grava `saida/aprovacoes.json` com a assinatura do conteúdo revisado. Quando dois anúncios parecidos forem comprovadamente distintos, use `--distinta-de ID` para registrar a decisão. Duplicatas com o mesmo destino mantêm o ID da publicação já conhecida.
3. Aplique [catalogo.sql](../frontend/src/supabase/catalogo.sql) no Supabase do ImPulsa. Configure `IFSTART_SUPABASE_URL` e `IFSTART_SUPABASE_SERVICE_KEY` só no serviço Python. Use `IFSTART_PUBLICAR=true` depois da revisão e da migração. Defina `VITE_CATALOGO_DINAMICO=true` na produção do Vercel e faça um deploy da configuração.
4. Confirme que o último nó retorna `publicado`, confira o campo `execucao` no pacote do Supabase e procure no site uma oportunidade aprovada nessa execução. Em falha de fonte, aprovação incompatível ou execução mais antiga, o Supabase mantém o último pacote aceito. O frontend usa o catálogo revisado do build quando a leitura dinâmica está indisponível.

O serviço Python recalcula a IA a partir dos mesmos registros que publica e não envia os perfis fictícios ao catálogo público. O projeto web usa a chave pública para leitura. Somente o serviço autorizado pode substituir o pacote.

## Verificação local

Na raiz, execute `node --test automacao/testar_nos.cjs` e `python -B automacao/testar_publicacao.py`. Os testes cobrem falha total e parcial, curadoria vazia válida, fixture isolado, IDs estáveis, encerramento confirmado, evidência de escolaridade e publicação restrita a itens revisados. Para reproduzir o catálogo de referência, use os [comandos do projeto](../README.md#gerar-e-verificar-os-dados).

Edite os nós em [nos/](nos/), regenere o workflow com `python -B automacao/gerar_workflow.py` e reimporte o JSON. A [IF-14](../docs/dados/IF-14-FONTES.md) registra a cobertura, os limites e os testes históricos das fontes.
