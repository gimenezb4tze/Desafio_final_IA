import assert from 'node:assert/strict'
import { test } from 'node:test'
import { avisoDoLink, erroDeReenvioPodeSerExibido } from '../src/retornoAuth.js'

const home = 'https://impulsa.example'

test('reconhece a confirmação expirada no fragmento ou na consulta', () => {
  for (const url of [
    home + '/#error=access_denied&error_code=otp_expired',
    home + '/?error=access_denied&error_code=otp_expired',
  ]) assert.match(avisoDoLink(url), /inválido ou expirou/)
})

test('limita a mensagem de retorno ao texto da interface', () => {
  const aviso = avisoDoLink(home + '/#error=access_denied&error_description=mensagem+externa')
  assert.match(aviso, /Não foi possível confirmar/)
  assert.doesNotMatch(aviso, /mensagem externa/)
  assert.equal(avisoDoLink(home + '/#perfil'), '')
  assert.equal(avisoDoLink(home + '/#access_token=teste&type=signup'), '')
})

test('reenvio preserva a privacidade em respostas da API e comunica falhas de conexão', () => {
  for (const erro of [null, { status: 400 }, { status: 404 }, { status: 422 }, { status: 429 }, { status: 500 }]) {
    assert.equal(erroDeReenvioPodeSerExibido(erro), false)
  }
  for (const erro of [new Error('rede indisponível'), { status: 0 }]) {
    assert.equal(erroDeReenvioPodeSerExibido(erro), true)
  }
})
