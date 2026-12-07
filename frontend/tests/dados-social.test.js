import assert from 'node:assert/strict'
import { test } from 'node:test'
import { competenciasCadastradas, linkProfissional } from '../src/dadosSocial.js'

test('reaproveita os rótulos das habilidades salvas com separadores antigos e atuais', () => {
  assert.deepEqual(competenciasCadastradas('React, Análise de Dados; SQL\r\nReact, , C++'), [
    'React', 'Análise de Dados', 'SQL', 'C++',
  ])
  assert.deepEqual(competenciasCadastradas(''), [])
})

test('limpa os links de perfil e trata campos em branco como opcionais', () => {
  assert.equal(linkProfissional('github', '  https://www.github.com/aluna-qa/?origem=app  '), 'https://github.com/aluna-qa')
  assert.equal(linkProfissional('linkedin', 'https://br.linkedin.com/in/aluna-qa/?trk=feed#perfil'), 'https://www.linkedin.com/in/aluna-qa')
  assert.equal(linkProfissional('linkedin', 'https://www.linkedin.com/in/vit%C3%B3ria'), 'https://www.linkedin.com/in/vit%C3%B3ria')
  assert.equal(linkProfissional('github', ' '), '')
  assert.equal(linkProfissional('linkedin', ''), '')
})

test('rejeita domínios parecidos, esquemas inseguros e páginas que não são perfis', () => {
  for (const valor of [
    'javascript:alert(1)',
    'http://github.com/aluna',
    'https://github.com.exemplo.org/aluna',
    'https://aluna@github.com/aluna',
    'https://github.com:4040/aluna',
    'https://github.com/aluna/repositorio',
    'https://github.com/',
  ]) assert.equal(linkProfissional('github', valor), null, valor)
  for (const valor of [
    'https://linkedin.com.exemplo.org/in/aluna',
    'https://www.linkedin.com/company/aluna',
    'https://www.linkedin.com/in/',
  ]) assert.equal(linkProfissional('linkedin', valor), null, valor)
})
