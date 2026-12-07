
import { catalogoPublico } from './lib/catalogoPublico'
import { diaBrasilia } from './atividade'

const diaISO = (dia) => new Date(dia * 86400000).toISOString().slice(0, 10)
const rotulosStatus = { aberto: 'Aberto', encerrado: 'Encerrado', historico: 'Histórico' }
const temasProjetos = {
  'projeto-ifsul-pje2022057': 'Tecnologia',
  'projeto-ifsul-pje2022172': 'Arte e cultura',
}

export function situacaoDaOferta(item, hoje = diaBrasilia()) {
  if (item.status !== 'Aberto') return item.status
  if (item.prazo && item.prazo < diaISO(hoje)) return 'Encerrado'
  if (item.conclusaoAte && item.conclusaoAte < diaISO(hoje + item.diasMinimosCertificado)) {
    return 'Encerrado'
  }
  return item.status
}

const catalogo = catalogoPublico.registros.map((r) => ({
  id: r.id, titulo: r.titulo, org: r.instituicao,
  kind: { vaga: 'Vaga', projeto_ensino: 'Projeto', curso: 'Curso' }[r.tipo],
  local: r.cidade, modalidade: r.modalidade,
  modalidadeRotulo: { presencial: 'Presencial', híbrido: 'Híbrido', remoto: 'Remoto', online: 'Online' }[r.modalidade],
  interesses: r.interesses ?? [],
  escolaridade: r.revisao_humana?.escolaridade,
  nivel: r.titulo.startsWith('Estágio') ? 'Estágio' : undefined,
  data: r.consultado_em, prazo: r.prazo, url: r.url_oficial, fonte: r.fonte,
  status: rotulosStatus[r.status] ?? 'A confirmar',
  conclusaoAte: r.conclusao_ate,
  diasMinimosCertificado: r.dias_minimos_certificado ?? 0,
  resumo: r.descricao || r.evidencia_status,
  evidenciaStatus: r.descricao && r.evidencia_status,
  referencia: r.localizador_fonte,
  publico: r.publico,
  requisitos: [r.publico, ...Object.keys(r.revisao_humana?.obrigatorias ??
    catalogoPublico.interpretacoes[r.id]?.obrigatorias ?? {})].filter(Boolean),
  horas: r.carga_horaria ? r.carga_horaria + ' h'
    : (r.duracao_min > 0 ? r.duracao_min + ' min' : undefined),
  tema: r.tema ?? temasProjetos[r.id] ?? (r.ementa_por_habilidade?.redes ? 'Redes' : undefined),
  ementa: r.gratuito && (r.tipo !== 'projeto_ensino' || r.status_aprovacao === 'aprovado')
    ? r.ementa_por_habilidade : undefined,
}))

export const vagas = [...catalogo.filter((item) => item.kind === 'Vaga'),
  { id: 'v1', kind: 'Vaga', titulo: 'Estagiário de Desenvolvimento Web', org: 'Softplan', local: 'Porto Alegre', modalidade: 'Híbrido', nivel: 'Estágio', data: '01/12', prazo: '15/12', resumo: 'Ajudar o time a criar e manter telas de um sistema web usado por órgãos públicos. Você trabalha junto de um dev mais experiente.', requisitos: ['Cursando técnico ou superior em TI', 'Noções de HTML, CSS e JavaScript', 'Vontade de aprender'] },
  { id: 'v2', kind: 'Vaga', titulo: 'Jovem Aprendiz de Tecnologia', org: 'Banrisul', local: 'Porto Alegre', modalidade: 'Presencial', nivel: 'Aprendiz', data: '01/12', prazo: '20/12', resumo: 'Programa de aprendizagem com rotina de meio período e acompanhamento de um tutor na área de TI.', requisitos: ['16 a 22 anos', 'Matriculado no ensino técnico', 'Disponibilidade de meio período'] },
  { id: 'v3', kind: 'Vaga', titulo: 'Estágio em Suporte Técnico', org: 'Prefeitura de Sapucaia do Sul', local: 'Sapucaia do Sul', modalidade: 'Presencial', nivel: 'Estágio', data: '30/11', prazo: '10/12', resumo: 'Atendimento aos usuários, manutenção de computadores e apoio à rede interna.', requisitos: ['Cursando técnico em TI', 'Boa comunicação'] },
  { id: 'v4', kind: 'Vaga', titulo: 'Desenvolvedor Júnior React', org: 'Agência Pixel', local: 'Remoto', modalidade: 'Remoto', nivel: 'Júnior', data: '29/11', prazo: '30/12', resumo: 'Desenvolver interfaces com React para clientes da agência. Ótima vaga pra quem já tem projetos no GitHub.', requisitos: ['React e JavaScript', 'Git básico', 'Portfólio com 1 ou 2 projetos'] },
  { id: 'v5', kind: 'Vaga', titulo: 'Estagiário de QA', org: 'Zenvia', local: 'Remoto', modalidade: 'Remoto', nivel: 'Estágio', data: '28/11', prazo: '18/12', resumo: 'Testar funcionalidades, registrar bugs e ajudar a melhorar a qualidade do produto.', requisitos: ['Atenção a detalhes', 'Lógica de programação'] },
  { id: 'v6', kind: 'Vaga', titulo: 'Estágio em Banco de Dados', org: 'Procergs', local: 'Porto Alegre', modalidade: 'Híbrido', nivel: 'Estágio', data: '27/11', prazo: '12/12', resumo: 'Apoiar a equipe na consulta, organização e backup de dados.', requisitos: ['SQL básico', 'Cursando técnico em TI'] },
]

const programasVerificados = [
  {
    id: 'p1', titulo: 'Geração Caldeira 2026', org: 'Instituto Caldeira', status: 'Encerrado',
    url: 'https://www.geracaocaldeira.org/docs/regulamento-gc-2026.pdf',
    resumo: 'Formação em tecnologia com uma etapa presencial em Porto Alegre.',
    tema: 'Tecnologia', publico: 'Jovens de 16 a 24 anos que atendam às condições de escolaridade do regulamento.',
    requisitos: ['Jovens de 16 a 24 anos que atendam às condições de escolaridade do regulamento.'],
  },
  {
    id: 'p2', titulo: 'Residência Tecnológica em IA', org: 'Instituto Eldorado', status: 'Encerrado',
    url: 'https://formacao.eldorado.org.br/residencia-ia-poa',
    resumo: 'Formação presencial em IA e análise de dados em Porto Alegre. Esta turma exige ensino superior.',
    tema: 'IA e dados', publico: 'Maiores de 18 anos que cursam ou concluíram graduação ou pós-graduação.',
    requisitos: ['Ter mais de 18 anos e estar cursando ou ter concluído graduação ou pós-graduação.'],
  },
  {
    id: 'p3', titulo: 'Programadores do Amanhã', org: 'Programadores do Amanhã', status: 'A confirmar',
    url: 'https://programadoresdoamanha.org.br/pt',
    resumo: 'Iniciativa de formação em tecnologia para jovens. Consulte a organização sobre novas turmas.',
    tema: 'Programação', publico: 'Jovens. Consulte os requisitos da turma.',
    requisitos: ['Confira o público e os requisitos no edital da turma.'],
  },
]

const cursosVerificados = [
  {
    id: 'c1', titulo: 'Algoritmos e Lógica de Programação', org: 'Curso em Vídeo',
    tema: 'Programação', horas: '40 h', url: 'https://www.cursoemvideo.com/curso/curso-de-algoritmo/',
    resumo: 'Fundamentos da lógica e da criação de algoritmos.',
  },
  {
    id: 'c2', titulo: 'HTML5 e CSS3 · Módulo 1', org: 'Curso em Vídeo',
    tema: 'Web', horas: '40 h', url: 'https://www.cursoemvideo.com/curso/html5-css3-modulo1/',
    resumo: 'Introdução à criação de páginas para a web.',
  },
  {
    id: 'c3', titulo: 'Git e GitHub', org: 'Curso em Vídeo',
    tema: 'Ferramentas', horas: '20 h', url: 'https://www.cursoemvideo.com/curso/curso-de-git-e-github/',
    resumo: 'Controle de versões e publicação de projetos.',
  },
  {
    id: 'c4', titulo: 'Discover · Introdução à programação', org: 'Rocketseat',
    tema: 'Web', horas: '6 h', url: 'https://www.rocketseat.com.br/discover',
    resumo: 'Trilha para iniciantes com HTML, CSS, JavaScript e introdução à programação assistida por IA.',
  },
  {
    id: 'c5', titulo: 'MySQL', org: 'Curso em Vídeo',
    tema: 'Dados', horas: '40 h', url: 'https://www.cursoemvideo.com/curso/mysql/',
    resumo: 'Banco de dados relacional e consultas em SQL.',
  },
  {
    id: 'curso-ev-office', titulo: 'Office na Prática', org: 'Fundação Bradesco',
    tema: 'Ferramentas', horas: '48 h', url: 'https://www.ev.org.br/trilhas-de-conhecimento/office-na-pratica',
    resumo: 'Trilha gratuita com cursos de Word, Excel e PowerPoint.',
    ementa: { 'pacote Office': 'Word, Excel e PowerPoint' },
  },
]

export const programas = [
  ...catalogo.filter((item) => item.kind === 'Projeto'),
  ...programasVerificados.map((item) => ({ kind: 'Programa', fonte: item.org, data: '2026-12-04', ...item })),
]

export const cursos = [
  ...catalogo.filter((item) => item.kind === 'Curso'),
  ...cursosVerificados.map((item) => ({
    kind: 'Curso', fonte: item.org, data: '2026-12-04', status: 'Aberto',
    nivel: 'Iniciante', requisitos: ['Consulte as condições de acesso na página oficial.'], ...item,
  })),
]

export const todos = [...vagas, ...programas, ...cursos]
