// Seleciona módulos e trilhas gratuitos do Microsoft Learn (pt-br, iniciante) ligados ao TDS
// e converte para o esquema da amostra (IF-03).
// `ementa_por_habilidade` só recebe uma habilidade do vocabulário da IA quando o título ou o
// resumo do módulo a cita textualmente. É isso que permite indicá-lo como capacitação.
const fs = require('fs');
const REPO = $env.IFSTART_REPO || '/repo';
const LIMITE = 100;
const hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });

const cat = $input.first().json;
if (!Array.isArray(cat.modules)) {
  return [{ json: { _fonte: { id: 'microsoft-learn', ok: false, completa: false },
    _aviso: 'Microsoft Learn não respondeu com o catálogo' } }];
}
const semAcento = s => (s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .split(/\s+/).join(' ');
const escapar = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Vocabulário de habilidades da IA (analise/treino-ia.json), com os mesmos apelidos.
const vocab = JSON.parse(fs.readFileSync(`${REPO}/analise/treino-ia.json`, 'utf8')).vocabulario;
const habilidades = Object.entries(vocab).map(([nome, apelidos]) => ({
  nome,
  re: new RegExp('(?<![\\w])(' + [nome, ...apelidos].map(semAcento).sort((a, b) => b.length - a.length)
    .map(escapar).join('|') + ')(?![\\w])'),
}));

const TDS = /(?<![a-z0-9])(python|javascript|typescript|html|css|java|c#|sql|banco de dados|git|github|web|api|programa|logica|desenvolv|react|node|\.net|visual studio code|devops|linux|windows|redes|suporte|microsoft 365|office|active directory)/;

const frases = texto => (texto || '').split(/(?<=[.!?])\s+/);
const ementa = item => {
  const out = {};
  for (const { nome, re } of habilidades) {
    const fonte = [item.title, ...frases(item.summary)].find(f => re.test(semAcento(f)));
    if (fonte) out[nome] = fonte.trim();
  }
  return out;
};

const candidatos = [...cat.modules, ...(cat.learningPaths || [])]
  .filter(i => i.locale === 'pt-br' && (i.levels || []).includes('beginner'))
  .filter(i => {
    const titulo = semAcento(i.title);
    if (titulo.includes('copilot') && !titulo.includes('github')) return false;
    return TDS.test(`${titulo} ${semAcento(i.summary)}`);
  })
  .map(i => ({ i, ementa: ementa(i) }))
  // Primeiro os que cobrem habilidades da IA, depois os mais populares.
  .sort((a, b) => (Object.keys(b.ementa).length > 0) - (Object.keys(a.ementa).length > 0)
    || (b.i.popularity || 0) - (a.i.popularity || 0))
  .slice(0, LIMITE);

const registros = candidatos.map(({ i, ementa }) => ({ json: {
  id: `curso-mslearn-${i.uid.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`,
  tipo: 'curso',
  titulo: i.title,
  instituicao: 'Microsoft',
  fonte: 'Microsoft Learn',
  localizador_fonte: i.uid,
  url_oficial: (i.url || '').replace(/\?WT\.mc_id=[^&]*$/, ''),
  consultado_em: hoje,
  prazo: null,
  status: 'aberto',
  evidencia_status: 'Item gratuito e sob demanda no catálogo público do Microsoft Learn. Salvar o progresso exige conta Microsoft.',
  modalidade: 'online',
  publico: null,
  gratuito: true,
  carga_horaria: Number.isInteger(i.duration_in_minutes) && i.duration_in_minutes > 0 && i.duration_in_minutes % 60 === 0
    ? i.duration_in_minutes / 60 : null,
  descricao: i.summary,
  ementa_por_habilidade: ementa,
  tipo_learn: i.type,
  duracao_min: i.duration_in_minutes,
}}));

return [{ json: { _fonte: { id: 'microsoft-learn', ok: true, completa: false },
  _resumo: 'Microsoft Learn: ' + registros.length + ' itens selecionados' } }, ...registros];
