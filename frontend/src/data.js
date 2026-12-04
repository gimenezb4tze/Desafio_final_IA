
import amostra from '../../dados/amostra-bruta.json'

const catalogo = amostra.registros.map((r) => ({
  id: r.id, titulo: r.titulo, org: r.instituicao, plataforma: r.instituicao,
  kind: { vaga: 'Vaga', projeto_ensino: 'Projeto', curso: 'Curso' }[r.tipo],
  local: r.cidade, modalidade: r.modalidade === 'presencial' ? 'Presencial' : r.modalidade,
  nivel: r.titulo.startsWith('Estágio') ? 'Estágio' : undefined,
  data: r.consultado_em, prazo: r.prazo, url: r.url_oficial, fonte: r.fonte,
  status: { aberto: 'Aberto', encerrado: 'Encerrado', historico: 'Histórico' }[r.status],
  resumo: r.descricao || r.evidencia_status,
  requisitos: [r.publico, ...Object.keys(r.revisao_humana?.obrigatorias ?? {})],
  horas: r.carga_horaria && r.carga_horaria + ' h',
}))

export const vagas = [...catalogo.filter((item) => item.kind === 'Vaga'),
  { id: 'v1', kind: 'Vaga', titulo: 'Estagiário de Desenvolvimento Web', org: 'Softplan', local: 'Porto Alegre', modalidade: 'Híbrido', nivel: 'Estágio', data: '01/12', prazo: '15/12', resumo: 'Ajudar o time a criar e manter telas de um sistema web usado por órgãos públicos. Você trabalha junto de um dev mais experiente.', requisitos: ['Cursando técnico ou superior em TI', 'Noções de HTML, CSS e JavaScript', 'Vontade de aprender'] },
  { id: 'v2', kind: 'Vaga', titulo: 'Jovem Aprendiz de Tecnologia', org: 'Banrisul', local: 'Porto Alegre', modalidade: 'Presencial', nivel: 'Aprendiz', data: '01/12', prazo: '20/12', resumo: 'Programa de aprendizagem com rotina de meio período e acompanhamento de um tutor na área de TI.', requisitos: ['16 a 22 anos', 'Matriculado no ensino técnico', 'Disponibilidade de meio período'] },
  { id: 'v3', kind: 'Vaga', titulo: 'Estágio em Suporte Técnico', org: 'Prefeitura de Sapucaia do Sul', local: 'Sapucaia do Sul', modalidade: 'Presencial', nivel: 'Estágio', data: '30/11', prazo: '10/12', resumo: 'Atendimento aos usuários, manutenção de computadores e apoio à rede interna.', requisitos: ['Cursando técnico em TI', 'Boa comunicação'] },
  { id: 'v4', kind: 'Vaga', titulo: 'Desenvolvedor Júnior React', org: 'Agência Pixel', local: 'Remoto', modalidade: 'Remoto', nivel: 'Júnior', data: '29/11', prazo: '30/12', resumo: 'Desenvolver interfaces com React para clientes da agência. Ótima vaga pra quem já tem projetos no GitHub.', requisitos: ['React e JavaScript', 'Git básico', 'Portfólio com 1 ou 2 projetos'] },
  { id: 'v5', kind: 'Vaga', titulo: 'Estagiário de QA', org: 'Zenvia', local: 'Remoto', modalidade: 'Remoto', nivel: 'Estágio', data: '28/11', prazo: '18/12', resumo: 'Testar funcionalidades, registrar bugs e ajudar a melhorar a qualidade do produto.', requisitos: ['Atenção a detalhes', 'Lógica de programação'] },
  { id: 'v6', kind: 'Vaga', titulo: 'Estágio em Banco de Dados', org: 'Procergs', local: 'Porto Alegre', modalidade: 'Híbrido', nivel: 'Estágio', data: '27/11', prazo: '12/12', resumo: 'Apoiar a equipe na consulta, organização e backup de dados.', requisitos: ['SQL básico', 'Cursando técnico em TI'] },
]

export const programas = [...catalogo.filter((item) => item.kind === 'Projeto'),
  { id: 'p1', kind: 'Programa', titulo: 'Geração Caldeira', org: 'Instituto Caldeira', prazo: '14/12', status: 'Aberto', data: '30/11', resumo: 'Programa de formação em tecnologia com aulas práticas e contato com empresas parceiras.', requisitos: ['Ter entre 18 e 29 anos', 'Ensino médio completo ou cursando'] },
  { id: 'p2', kind: 'Programa', titulo: 'Residência Eldorado', org: 'Instituto Eldorado', prazo: '20/01', status: 'Em breve', data: '28/11', resumo: 'Residência em software com bolsa e mentoria para quem está começando.', requisitos: ['Conhecimento básico de programação', 'Disponibilidade de 6 horas por dia'] },
  { id: 'p3', kind: 'Programa', titulo: 'Programadores do Amanhã', org: 'Prefeitura de Porto Alegre', prazo: '02/11', status: 'Encerrado', data: '10/10', resumo: 'Curso gratuito de programação para jovens da cidade.', requisitos: ['Morar em Porto Alegre'] },
]

export const cursos = [...catalogo.filter((item) => item.kind === 'Curso'),
  { id: 'c1', kind: 'Curso', titulo: 'Lógica de Programação', org: 'Fundação Bradesco', plataforma: 'EV.G', horas: '30h', nivel: 'Iniciante', tema: 'Programação', data: '01/12', resumo: 'Base para quem nunca programou: variáveis, condições e laços.', requisitos: ['Nenhum conhecimento prévio'] },
  { id: 'c2', kind: 'Curso', titulo: 'HTML e CSS', org: 'Curso em Vídeo', plataforma: 'YouTube', horas: '40h', nivel: 'Iniciante', tema: 'Web', data: '30/11', resumo: 'Monte suas primeiras páginas do zero, com exercícios.', requisitos: ['Nenhum conhecimento prévio'] },
  { id: 'c3', kind: 'Curso', titulo: 'Git e GitHub', org: 'Curso em Vídeo', plataforma: 'YouTube', horas: '8h', nivel: 'Iniciante', tema: 'Ferramentas', data: '29/11', resumo: 'Aprenda a versionar código e publicar seus projetos.', requisitos: ['Ter uma conta no GitHub'] },
  { id: 'c4', kind: 'Curso', titulo: 'JavaScript Básico', org: 'Rocketseat', plataforma: 'Rocketseat', horas: '12h', nivel: 'Iniciante', tema: 'Web', data: '27/11', resumo: 'Fundamentos da linguagem mais usada na web.', requisitos: ['Noções de HTML'] },
  { id: 'c5', kind: 'Curso', titulo: 'SQL para Iniciantes', org: 'Alura', plataforma: 'Alura', horas: '10h', nivel: 'Intermediário', tema: 'Dados', data: '25/11', resumo: 'Consultas, filtros e junções em bancos de dados.', requisitos: ['Lógica de programação'] },
]

export const todos = [...vagas, ...programas, ...cursos]
