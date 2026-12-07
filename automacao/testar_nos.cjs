const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { test } = require('node:test')

const pasta = path.join(__dirname, 'nos')
const fixture = fs.readFileSync(path.join(__dirname, 'entrada-teste/projetos-ensino-teste.csv'), 'utf8')
const soCabecalho = fixture.split(/\r?\n/)[0]

function no(arquivo, entrada, { env = {}, arquivos = new Map(), buscas = [] } = {}) {
  const executar = new Function('require', '$env', '$input', '$', '$execution',
    fs.readFileSync(path.join(pasta, arquivo + '.js'), 'utf8'))
  const sistema = {
    existsSync: nome => arquivos.has(nome),
    readFileSync: nome => arquivos.get(nome),
    mkdirSync() {},
    writeFileSync: (nome, conteudo) => arquivos.set(nome, conteudo),
    renameSync: (origem, destino) => {
      arquivos.set(destino, arquivos.get(origem))
      arquivos.delete(origem)
    },
  }
  return executar(nome => {
    assert.equal(nome, 'fs')
    return sistema
  }, env, { all: () => entrada, first: () => entrada[0] },
  () => ({ all: () => buscas }), { id: 'QA' })
}

function anteriores(registros) {
  return new Map([['/saida/coleta-n8n.json', JSON.stringify({ registros })]])
}

const projeto = { id: 'projeto-local', tipo: 'projeto_ensino', status: 'aberto' }
const vaga = { id: 'vaga-jooble-1', tipo: 'vaga', status: 'aberto', visto_em: '2000-01-01T00:00:00Z' }

test('falha ou CSV inválido preserva a curadoria e não lê o fixture', () => {
  for (const resposta of [{ error: 'sem acesso' }, { data: 'id,titulo\noutro,Incompleto' }]) {
    const arquivos = anteriores([projeto])
    const normalizados = no('normalizar_projetos', [{ json: resposta }], { arquivos })
    assert.equal(normalizados[0].json._fonte.ok, false)
    const [{ json }] = no('consolidar_coleta', normalizados, { arquivos })
    assert.equal(json.coleta.registros[0].status, 'aberto')
    assert.equal(json.resumo_coleta.fontes_validadas, false)
  }
})

test('curadoria completa, com zero aprovados, encerra projeto que saiu', () => {
  const arquivos = anteriores([projeto])
  const normalizados = no('normalizar_projetos', [{ json: { data: soCabecalho } }])
  assert.equal(normalizados[0].json._fonte.completa, true)
  const [{ json }] = no('consolidar_coleta', normalizados, { arquivos })
  assert.equal(json.coleta.registros[0].status, 'encerrado')
  assert.match(json.coleta.registros[0].motivo_encerramento, /Saiu da curadoria/)
})

test('teste explícito lê o fixture e grava histórico separado', () => {
  const env = { IFSTART_MODO_TESTE: 'true' }
  const arquivos = anteriores([projeto])
  arquivos.set('/repo/automacao/entrada-teste/projetos-ensino-teste.csv', fixture)
  const normalizados = no('normalizar_projetos', [{ json: {} }], { env, arquivos })
  const [{ json }] = no('consolidar_coleta', normalizados, { env, arquivos })
  assert.equal(json.resumo_coleta.teste, true)
  assert.ok(json.coleta.registros.every(r => r.id.startsWith('teste-')))
  assert.equal(JSON.parse(arquivos.get('/saida/coleta-n8n.json')).registros[0].id, projeto.id)
  assert.ok(arquivos.has('/saida/coleta-teste.json'))
})

test('Jooble registra falha por consulta e não encerra ausência em recortes limitados', () => {
  const buscas = ['suporte', 'redes'].map(keywords => ({ json: { keywords, location: 'RS', page: '1' } }))
  const anuncio = { title: 'Estágio de suporte TI', company: 'Instituição', link: 'https://br.jooble.org/desc/9876543210123456789' }
  for (const falhas of [1, 2, 0]) {
    const entrada = buscas.map((_, index) => ({ pairedItem: { item: index },
      json: index < falhas ? { error: 'indisponível' } : { jobs: [anuncio] } }))
    const novos = no('normalizar_vagas', entrada, { buscas })
    const saude = novos[0].json._fonte
    assert.equal(saude.consultas.filter(c => !c.ok).length, falhas)
    assert.equal(saude.ok, falhas === 0)
    assert.equal(saude.completa, false)
    const arquivos = anteriores([vaga])
    const [{ json }] = no('consolidar_coleta', novos, { arquivos })
    assert.equal(json.coleta.registros.find(r => r.id === vaga.id).status, 'aberto')
    if (falhas < 2) {
      const id = 'vaga-jooble-9876543210123456789'
      assert.equal(json.coleta.registros.filter(r => r.id === id).length, 1)
      const [reexecucao] = no('consolidar_coleta', novos, { arquivos })
      assert.equal(reexecucao.json.resumo_coleta.inseridos, 0)
    }
  }
})

test('prazo confirmado encerra mesmo com fonte indisponível', () => {
  const arquivos = anteriores([{ ...vaga, prazo: '2000-01-01' }])
  const [{ json }] = no('consolidar_coleta', [], { arquivos })
  assert.equal(json.coleta.registros[0].status, 'encerrado')
  assert.match(json.coleta.registros[0].motivo_encerramento, /Prazo vencido/)
})
