// Lê a curadoria de projetos de ensino (mesmas colunas de dados/projetos-ensino.csv).
// Origem: PLANILHA_PROJETOS_CSV_URL, se definida; senão, a cópia de teste em
// automacao/entrada-teste/projetos-ensino-teste.csv, com cenários marcados como TESTE.
// Só entram projetos com status_aprovacao = aprovado. O `status` (aberto, encerrado,
// historico) vem da planilha.
const fs = require('fs');
const REPO = $env.IFSTART_REPO || '/repo';

let csv = $input.first().json.data;
let origem = 'planilha publicada';
if (typeof csv !== 'string' || !csv.includes('status_aprovacao')) {
  csv = fs.readFileSync(`${REPO}/automacao/entrada-teste/projetos-ensino-teste.csv`, 'utf8');
  origem = 'cópia de teste';
}

function lerCsv(texto) {
  const linhas = [];
  let campo = '', linha = [], aspas = false;
  texto = texto.replace(/^﻿/, '');
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === ',') { linha.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++;
      linha.push(campo); campo = '';
      if (linha.some(v => v.trim() !== '')) linhas.push(linha);
      linha = [];
    } else campo += c;
  }
  linha.push(campo);
  if (linha.some(v => v.trim() !== '')) linhas.push(linha);
  const cab = linhas.shift().map(h => h.trim());
  return linhas.map(l => Object.fromEntries(cab.map((h, i) => [h, (l[i] || '').trim() || null])));
}

const linhas = lerCsv(csv);
const aprovados = linhas.filter(p => (p.status_aprovacao || '').toLowerCase() === 'aprovado');
const saida = aprovados.map(p => ({ json: { ...p, fonte: p.fonte || 'Curadoria de projetos do IFSul' } }));
const resumo = `Projetos (${origem}): ${linhas.length} linhas, ${aprovados.length} aprovadas`;
return saida.length ? saida.map((s, i) => (i ? s : { json: { ...s.json, _resumo: resumo } }))
  : [{ json: { _aviso: `${resumo}. Nenhum projeto aprovado.` } }];
