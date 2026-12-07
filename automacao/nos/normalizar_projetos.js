// Lê a curadoria de projetos de ensino (mesmas colunas de dados/projetos-ensino.csv).
// A cópia de teste só é lida com IFSTART_MODO_TESTE=true.
// Só entram projetos com status_aprovacao = aprovado. O `status` (aberto, encerrado,
// historico) vem da planilha.
const fs = require('fs');
const REPO = $env.IFSTART_REPO || '/repo';

const teste = $env.IFSTART_MODO_TESTE === 'true';
const origem = teste ? 'cópia de teste' : 'planilha publicada';
const falha = motivo => [{ json: {
  _fonte: { id: 'curadoria', ok: false, completa: false, teste, motivo },
  _aviso: motivo,
} }];

function lerCsv(texto) {
  const linhas = [];
  let campo = '', linha = [], aspas = false, fechado = false;
  texto = texto.replace(/^﻿/, '');
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') { aspas = false; fechado = true; }
      else campo += c;
    } else if (c === '"' && !campo && !fechado) aspas = true;
    else if (c === ',') { linha.push(campo); campo = ''; fechado = false; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++;
      linha.push(campo); campo = ''; fechado = false;
      if (linha.some(v => v.trim() !== '')) linhas.push(linha);
      linha = [];
    } else if (fechado || c === '"') throw new Error('Aspas fora do formato CSV.');
    else campo += c;
  }
  if (aspas) throw new Error('Campo CSV com aspas não fechadas.');
  linha.push(campo);
  if (linha.some(v => v.trim() !== '')) linhas.push(linha);
  const cab = linhas.shift()?.map(h => h.trim()) ?? [];
  const obrigatorias = ['id', 'tipo', 'titulo', 'instituicao', 'url_oficial', 'status', 'status_aprovacao', 'consultado_em'];
  if (!obrigatorias.every(h => cab.includes(h)) || new Set(cab).size !== cab.length ||
      linhas.some(l => l.length !== cab.length)) {
    throw new Error('O CSV não corresponde ao contrato da curadoria.');
  }
  return linhas.map(l => Object.fromEntries(cab.map((h, i) => [h, (l[i] || '').trim() || null])));
}

try {
  const csv = teste
    ? fs.readFileSync(REPO + '/automacao/entrada-teste/projetos-ensino-teste.csv', 'utf8')
    : $input.first().json.data;
  if (typeof csv !== 'string') return falha('Curadoria indisponível.');
  const linhas = lerCsv(csv);
  const ids = new Set(linhas.map(p => p.id));
  if (ids.has(null) || ids.size !== linhas.length || linhas.some(p =>
    p.tipo !== 'projeto_ensino' || !['aprovado', 'em_revisao', 'recusado'].includes(p.status_aprovacao) ||
    (!teste && /^(?:teste|qa)-/i.test(p.id)))) {
    return falha('A curadoria contém identificadores ou aprovações inválidas.');
  }
  const aprovados = linhas.filter(p => p.status_aprovacao === 'aprovado');
  if (aprovados.some(p => !p.titulo || !p.instituicao || !/^https:\/\//i.test(p.url_oficial ?? '') ||
      !dataValida(p.consultado_em) || (p.prazo && !dataValida(p.prazo)) ||
      !['aberto', 'encerrado', 'historico'].includes(p.status))) {
    return falha('Um projeto aprovado está incompleto.');
  }
  return [
    { json: { _fonte: { id: 'curadoria', ok: true, completa: true, teste },
      _resumo: 'Projetos (' + origem + '): ' + linhas.length + ' linhas, ' + aprovados.length + ' aprovadas' } },
    ...aprovados.map(p => ({ json: { ...p, fonte: p.fonte || 'Curadoria de projetos do IFSul' } })),
  ];
} catch (erro) {
  return falha('Curadoria inválida: ' + erro.message);
}

function dataValida(valor) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor ?? '')) return false;
  const data = new Date(valor + 'T00:00:00Z');
  return Number.isFinite(data.getTime()) && data.toISOString().slice(0, 10) === valor;
}
