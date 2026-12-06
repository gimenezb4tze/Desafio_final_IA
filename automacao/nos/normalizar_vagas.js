// Converte as respostas da Jooble para o esquema da amostra (IF-03) e mantém só vagas de TI.
// A escolaridade e as habilidades ficam para a IA (serviço `ia`), que lê os `trechos`.
const hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const semAcento = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const limparHtml = s => (s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

// A busca da Jooble devolve vagas de outras áreas: o título precisa citar TI.
const TI = /(desenvolv|programa|software|sistemas?\b|full ?stack|back ?end|front ?end|dados|\bti\b|informatica|suporte|help ?desk|service desk|infraestrutura|redes|\bqa\b|web|mobile|devops|testes)/;
const FORA_TI = /(infantil|pedagog|vendedor|vendas|promotor|instalador|incendio|seguranca|organizacional|juridic|advog|confeit|negocios|cnc|torno|operador de sistemas|academico)/;

const INTERESSES = [
  ['suporte', /(suporte|help ?desk|service desk|atendimento tecnico|tecnico de informatica|tecnico em informatica)/],
  ['infraestrutura', /(infraestrutura|redes|servidor|cabeamento)/],
  ['desenvolvimento', /(desenvolv|programa|software|full ?stack|back ?end|front ?end|web|mobile)/],
  ['dados', /(dados|\bbi\b|power bi|analytics|sql)/],
];
const modalidade = t => /(home ?office|remot|teletrabalho)/.test(t) ? 'remoto'
  : /hibrid/.test(t) ? 'híbrido' : /presencial/.test(t) ? 'presencial' : null;

// Divide o trecho do anúncio em frases numeradas, como os `trechos` da amostra.
const emTrechos = texto => {
  const frases = texto.replace(/\.{3}|…/g, '. ').split(/(?<=[.;!?])\s+|\s+\*\s+/)
    .map(f => f.trim()).filter(f => f.length >= 12).slice(0, 8);
  return Object.fromEntries(frases.map((f, i) => [String(i + 1), f]));
};

const saida = [];
let recebidas = 0, foraDeTi = 0, buscasComErro = 0;
for (const item of $input.all()) {
  const jobs = item.json.jobs;
  if (!Array.isArray(jobs)) { buscasComErro++; continue; }
  for (const job of jobs) {
    recebidas++;
    const titulo = semAcento(job.title);
    if (!TI.test(titulo) || FORA_TI.test(titulo)) { foraDeTi++; continue; }
    const trecho = limparHtml(job.snippet);
    const tudo = `${titulo} ${semAcento(trecho)}`;
    // O ID exato vem do link (/desc/<id>): no campo numérico ele já chega arredondado.
    const idJooble = ((job.link || '').match(/\/desc\/(-?\d+)/) || [])[1] || String(job.id);
    saida.push({ json: {
      id: `vaga-jooble-${idJooble.replace(/^-/, 'n')}`,
      tipo: 'vaga',
      titulo: (job.title || '').trim(),
      instituicao: (job.company || '').trim() || null,
      fonte: 'Jooble',
      localizador_fonte: `Jooble ${idJooble} · anúncio de ${job.source || 'recrutador não informado'}`,
      url_oficial: job.link,
      consultado_em: hoje,
      prazo: null,
      status: 'aberto',
      evidencia_status: 'Anúncio devolvido pela API da Jooble na data da consulta. A fonte não informa prazo.',
      cidade: (job.location || '').replace(/,\s*([A-Z]{2})$/, '/$1') || null,
      modalidade: modalidade(tudo),
      interesses: INTERESSES.filter(([, re]) => re.test(tudo)).map(([nome]) => nome),
      publico: null,
      trechos: emTrechos(trecho),
      publicado_em: job.updated ? job.updated.slice(0, 10) : null,
      contrato: job.type || null,
    }});
  }
}
const resumo = `Jooble: ${recebidas} recebidas, ${foraDeTi} fora de TI, ${buscasComErro} buscas com erro`;
return saida.length ? saida.map((s, i) => (i ? s : { json: { ...s.json, _resumo: resumo } }))
  : [{ json: { _aviso: resumo } }];
