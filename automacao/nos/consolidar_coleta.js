// Junta a coleta desta execução com a anterior, sem duplicar, e marca os encerrados.
//  - ID estável: a mesma publicação atualiza o registro existente em vez de criar outro.
//  - Encerrado: estado explícito, prazo vencido ou ausência em uma curadoria completa.
//    A Jooble e o Microsoft Learn são recortes limitados e não provam ausência.
//  - Encerrados ficam na coleta, com o motivo, como pede o contrato da IF-03.
// Grava automacao/saida/coleta-n8n.json e devolve a coleta para o serviço de IA.
const fs = require('fs');
const SAIDA = $env.IFSTART_SAIDA || '/saida';
const agora = new Date();
const hoje = agora.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });

const teste = $env.IFSTART_MODO_TESTE === 'true';
const arquivo = SAIDA + (teste ? '/coleta-teste.json' : '/coleta-n8n.json');
const coleta = Object.create(null);
if (fs.existsSync(arquivo)) {
  for (const r of JSON.parse(fs.readFileSync(arquivo, 'utf8')).registros) coleta[r.id] = r;
}
const antes = Object.keys(coleta).length;

const entrada = $input.all().map(i => i.json);
const avisos = entrada.filter(r => r._aviso).map(r => r._aviso);
const resumosFontes = entrada.filter(r => r._resumo).map(r => r._resumo);
const saude = entrada.filter(r => r._fonte).map(r => r._fonte);
const curadoriaCompleta = saude.some(f => f.id === 'curadoria' && f.ok && f.completa && f.teste === teste);
const fontesValidadas = ['jooble', 'microsoft-learn', 'curadoria'].every(id =>
  saude.filter(f => f.id === id).length === 1 && saude.some(f => f.id === id && f.ok));
const novos = entrada.filter(r => r.id).map(({ _resumo, ...r }) => r);

const vistos = new Set();
let inseridos = 0, atualizados = 0, repetidosNaEntrada = 0;
const encerradosAgora = [];
for (const r of novos) {
  if (vistos.has(r.id)) { repetidosNaEntrada++; continue; }
  vistos.add(r.id);
  const antigo = coleta[r.id];
  const { motivo_encerramento, ...semMotivo } = r;
  coleta[r.id] = {
    ...semMotivo,
    ...(r.status === 'encerrado' ? { motivo_encerramento: 'Situação informada pela fonte.' } : {}),
    primeiro_visto_em: antigo ? antigo.primeiro_visto_em : agora.toISOString(),
    visto_em: agora.toISOString(),
  };
  antigo ? atualizados++ : inseridos++;
  if (r.status === 'encerrado' && antigo?.status !== 'encerrado') encerradosAgora.push(r.id);
}

const encerrar = (r, motivo) => {
  if (r.status === 'aberto') { r.status = 'encerrado'; r.motivo_encerramento = motivo; encerradosAgora.push(r.id); }
};
for (const r of Object.values(coleta)) {
  if (curadoriaCompleta && r.tipo === 'projeto_ensino' && !vistos.has(r.id))
    encerrar(r, 'Saiu da curadoria de projetos aprovados.');
  if (r.prazo && r.prazo < hoje) encerrar(r, 'Prazo vencido na data da consulta.');
}

const registros = Object.values(coleta).sort((a, b) => a.id.localeCompare(b.id));
const saida = { versao: 'coleta-n8n-v1', consulta_em: hoje, registros };
fs.mkdirSync(SAIDA, { recursive: true });
const temporario = arquivo + '.' + $execution.id + '.tmp';
fs.writeFileSync(temporario, JSON.stringify(saida, null, 2) + '\n');
fs.renameSync(temporario, arquivo);

const contar = lista => lista.reduce((m, r) => ({ ...m, [`${r.tipo}:${r.status}`]: (m[`${r.tipo}:${r.status}`] || 0) + 1 }), {});
const resumo = {
  recebidos: novos.length,
  repetidos_na_entrada: repetidosNaEntrada,
  inseridos,
  atualizados,
  total_antes: antes,
  total_depois: registros.length,
  ids_duplicados: registros.length - new Set(registros.map(r => r.id)).size,
  encerrados_nesta_execucao: encerradosAgora,
  por_tipo_e_status: contar(registros),
  fontes: resumosFontes,
  saude,
  fontes_validadas: fontesValidadas,
  teste,
  execucao: String($execution.id),
  coletado_em: agora.toISOString(),
  avisos,
};
return [{ json: { coleta: saida, resumo_coleta: resumo } }];
