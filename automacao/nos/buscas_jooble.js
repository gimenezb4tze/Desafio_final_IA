// Buscas enviadas à Jooble a cada execução (uma requisição por item, 1 s entre elas).
// Buscar por cidade rende mais do que pelo estado (ver docs/dados/IF-14-FONTES.md).
const buscas = [
  { keywords: 'estágio informática', location: 'Sapucaia do Sul, RS' },
  { keywords: 'suporte técnico', location: 'Sapucaia do Sul, RS' },
  { keywords: 'técnico em informática', location: 'Porto Alegre, RS' },
  { keywords: 'estágio desenvolvimento de sistemas', location: 'Porto Alegre, RS' },
  { keywords: 'desenvolvedor júnior', location: 'Canoas, RS' },
];
return buscas.map(b => ({ json: { ...b, radius: '40', page: '1' } }));
