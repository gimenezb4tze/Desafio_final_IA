// Junta a coleta desta execução com a anterior, sem duplicar, e marca os encerrados.
//  - ID estável: a mesma publicação atualiza o registro existente em vez de criar outro.
//  - Encerrado: status vindo da planilha, prazo vencido (regra da IF-03), projeto que saiu
//    da curadoria ou vaga/curso que a fonte deixou de devolver há mais de DIAS_SEM_VER dias.
//  - Encerrados ficam na coleta, com o motivo, como pede o contrato da IF-03.
// Grava automacao/saida/coleta-n8n.json e devolve a coleta para o serviço de IA.
const fs = require('fs');
const SAIDA = $env.IFSTART_SAIDA || '/saida';
const DIAS_SEM_VER = 7;
const agora = new Date();
const hoje = agora.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });

const arquivo = `${SAIDA}/coleta-n8n.json`;
const coleta = {};
if (fs.existsSync(arquivo)) {
  for (const r of JSON.parse(fs.readFileSync(arquivo, 'utf8')).registros) coleta[r.id] = r;
}
const antes = Object.keys(coleta).length;

const entrada = $input.all().map(i => i.json);
const avisos = entrada.filter(r => r._aviso).map(r => r._aviso);
const resumosFontes = entrada.filter(r => r._resumo).map(r => r._resumo);
const novos = entrada.filter(r => r.id).map(({ _resumo, ...r }) => r);

const vistos = new Set();
let inseridos = 0, atualizados = 0, repetidosNaEntrada = 0;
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
}

// Só considera "sumido" o que vem de fontes que responderam nesta execução.
const fontesOk = new Set(novos.map(r => r.tipo));
const encerrar = (r, motivo) => {
  if (r.status === 'aberto') { r.status = 'encerrado'; r.motivo_encerramento = motivo; encerradosAgora.push(r.id); }
};
const encerradosAgora = [];
for (const r of Object.values(coleta)) {
  if (!vistos.has(r.id) && fontesOk.has(r.tipo)) {
    const dias = (agora - new Date(r.visto_em)) / 864e5;
    if (r.tipo === 'projeto_ensino') encerrar(r, 'Saiu da curadoria de projetos aprovados.');
    else if (dias > DIAS_SEM_VER) encerrar(r, `A fonte não devolve o item há mais de ${DIAS_SEM_VER} dias.`);
  }
  if (r.prazo && r.prazo < hoje) encerrar(r, 'Prazo vencido na data da consulta.');
}

const registros = Object.values(coleta).sort((a, b) => a.id.localeCompare(b.id));
const saida = { versao: 'coleta-n8n-v1', consulta_em: hoje, registros };
fs.mkdirSync(SAIDA, { recursive: true });
fs.writeFileSync(arquivo, JSON.stringify(saida, null, 2) + '\n');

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
  avisos,
};
return [{ json: { coleta: saida, resumo_coleta: resumo } }];
