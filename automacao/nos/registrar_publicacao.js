const fs = require('fs');
const SAIDA = $env.IFSTART_SAIDA || '/saida';
const resultado = $input.first().json;
const { resumo_coleta } = $('Consolidar coleta').first().json;
const modo = resumo_coleta.teste ? 'teste' : 'n8n';
const evidencia = { execucao: resumo_coleta.execucao, coletado_em: resumo_coleta.coletado_em, resultado };
fs.appendFileSync(SAIDA + '/publicacoes-' + modo + '.jsonl', JSON.stringify(evidencia) + '\n');
return [{ json: evidencia }];
