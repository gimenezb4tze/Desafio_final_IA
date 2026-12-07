// Grava o catálogo limpo e a saída v1 da IA da mesma execução e registra a execução.
// O artefato de execução reúne catálogo, limpeza, EDA e IA antes da publicação.
const fs = require('fs');
const SAIDA = $env.IFSTART_SAIDA || '/saida';
const ia = $input.first().json;
const { resumo_coleta } = $('Consolidar coleta').first().json;

if (!ia.catalogo || !ia.recomendacoes) {
  throw new Error(`O serviço de IA não devolveu catálogo e recomendações: ${JSON.stringify(ia).slice(0, 300)}`);
}
const registros = ia.catalogo.registros;
const porPerfil = {};
for (const r of ia.recomendacoes.resultados) {
  const estados = {};
  for (const d of r.decisoes) estados[d.estado] = (estados[d.estado] || 0) + 1;
  porPerfil[r.perfil_id] = {
    recomendacoes_ativas: r.recomendacoes_ativas.length,
    primeiras: r.recomendacoes_ativas.slice(0, 3),
    estados,
    com_capacitacao: r.decisoes.filter(d => (d.capacitacoes || []).length).length,
  };
}
const registro = {
  execucao_n8n: $execution.id,
  em: new Date().toISOString(),
  consulta_em: ia.catalogo.consulta_em,
  coleta: resumo_coleta,
  limpeza: {
    entrada: ia.limpeza.n_entrada,
    saida: ia.limpeza.n_saida,
    descartados: ia.limpeza.descartados.length,
    duplicatas_removidas: ia.limpeza.duplicatas_removidas.length,
    pendencias: ia.limpeza.pendencias.length,
  },
  catalogo: {
    registros: registros.length,
    abertos: registros.filter(r => r.status === 'aberto').length,
    encerrados: registros.filter(r => r.status === 'encerrado').length,
    historicos: registros.filter(r => r.status === 'historico').length,
  },
  ia: { modelo: ia.recomendacoes.modelo, avaliado_em: ia.recomendacoes.avaliado_em, por_perfil: porPerfil },
};
const modo = resumo_coleta.teste ? 'teste' : 'n8n';
const destino = SAIDA + '/execucao-' + modo + '.json';
const temporario = destino + '.' + $execution.id + '.tmp';
fs.writeFileSync(temporario, JSON.stringify({ registro, ...ia }, null, 2) + '\n');
fs.renameSync(temporario, destino);
fs.appendFileSync(SAIDA + '/execucoes-' + modo + '.jsonl', JSON.stringify(registro) + '\n');
return [{ json: { registro, catalogo: ia.catalogo, coleta: resumo_coleta } }];
