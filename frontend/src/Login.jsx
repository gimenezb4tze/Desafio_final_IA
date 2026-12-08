import { useEffect, useRef, useState } from 'react'
import { entrar, cadastrar, reenviarConfirmacao } from './services/auth'
import { Espera, LightRays } from './Interface'
import './Acesso.css'

function traduzir(erro) {
  const m = erro?.message || ''
  if (m.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.'
  if (m.includes('Email not confirmed')) return 'Confirme seu e-mail antes de entrar.'
  if (m.includes('at least 6')) return 'A senha precisa ter 6 caracteres ou mais.'
  if (m.includes('valid email') || m.includes('invalid format')) return 'Digite um e-mail válido.'
  if (m.includes('rate limit')) return 'Muitas tentativas. Espere um pouco e tente de novo.'
  return 'Não foi possível continuar. Tente novamente.'
}

export default function Login({ avisoSessao, avisoConfirmacao }) {
  const [modo, setModo] = useState('entrar')
  const cadastro = modo === 'cadastrar'
  const reenvio = modo === 'reenviar'
  const rotulo = { entrar: 'Entrar', cadastrar: 'Criar conta', reenviar: 'Enviar confirmação' }[modo]
  const tituloFormulario = { entrar: 'Entre no ImPulsa', cadastrar: 'Crie sua conta', reenviar: 'Reenviar confirmação' }[modo]
  const instrucao = {
    entrar: 'Acesse seu perfil, suas recomendações e suas oportunidades salvas.',
    cadastrar: 'Monte seu perfil e encontre oportunidades para começar na área.',
    reenviar: 'Informe o e-mail usado no cadastro para solicitar outro link.',
  }[modo]
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [erro, setErro] = useState(avisoConfirmacao)
  const [info, setInfo] = useState('')
  const [carregando, setCarregando] = useState(false)
  const envio = useRef(false)
  const titulo = useRef(null)
  const mudouModo = useRef(false)

  useEffect(() => {
    if (mudouModo.current) titulo.current.focus()
  }, [modo])

  function trocarModo(novoModo) {
    mudouModo.current = true
    setModo(novoModo)
    setSenha('')
    setMostrarSenha(false)
    setErro('')
    setInfo('')
  }

  async function enviar(evento) {
    evento.preventDefault()
    if (envio.current) return
    envio.current = true
    setErro('')
    setInfo('')
    setCarregando(true)
    try {
      if (reenvio) {
        await reenviarConfirmacao(email.trim())
        setInfo('Se houver um cadastro pendente e o envio estiver disponível, você receberá um novo link. Confira também a pasta de spam.')
      } else if (cadastro) {
        const sessao = await cadastrar(email.trim(), senha)
        if (!sessao) {
          trocarModo('entrar')
          setInfo('Se o cadastro precisar de confirmação, confira seu e-mail. Você pode solicitar outro link abaixo.')
        }
      } else {
        await entrar(email.trim(), senha)
      }
    } catch (falha) {
      setErro(reenvio ? 'Não foi possível solicitar o link agora. Tente novamente em instantes.' : traduzir(falha))
    } finally {
      envio.current = false
      setCarregando(false)
    }
  }

  return <main className="acesso">
    <div className="acesso-visual">
      <LightRays />
      <div className="acesso-marca"><span className="acesso-simbolo" aria-hidden="true" />ImPulsa</div>
      <div className="acesso-chamada">
        <div>Seu primeiro<br />passo na <em>TI.</em></div>
      </div>
    </div>
    <div className="acesso-formulario">
      <form aria-labelledby="acesso-titulo" onSubmit={enviar}>
        <h1 id="acesso-titulo" tabIndex={-1} ref={titulo}>{tituloFormulario}</h1>
        <p className="acesso-intro">{instrucao}</p>
        <fieldset disabled={carregando}>
          <div className="acesso-campo">
            <label htmlFor="acesso-email">E-mail</label>
            <input id="acesso-email" type="email" value={email} onChange={(evento) => setEmail(evento.target.value)}
              placeholder="voce@email.com" autoComplete="email" required />
          </div>
          {!reenvio && <div className="acesso-campo">
            <label htmlFor="acesso-senha">Senha</label>
            <div className="acesso-senha">
              <input id="acesso-senha" type={mostrarSenha ? 'text' : 'password'} value={senha}
                onChange={(evento) => setSenha(evento.target.value)} required minLength={6}
                aria-describedby={cadastro ? 'acesso-dica' : undefined}
                autoComplete={cadastro ? 'new-password' : 'current-password'} />
              <button type="button" aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                onClick={() => setMostrarSenha(!mostrarSenha)}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {mostrarSenha ? <>
                    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8M9.5 5.4A11 11 0 0 1 22 12a11 11 0 0 1-3.2 4M6.4 6.4A12 12 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 4-.8M3 3l18 18" />
                  </> : <>
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                  </>}
                </svg>
              </button>
            </div>
            {cadastro && <small id="acesso-dica">Use pelo menos 6 caracteres.</small>}
          </div>}
          <p role="alert" className="acesso-erro">{erro || (modo === 'entrar' && avisoSessao)}</p>
          <p role="status" className="acesso-info">{info}</p>
          <button className="acesso-enviar flow-button" type="submit" disabled={carregando}>
            {carregando ? <Espera ativa texto={reenvio ? 'Solicitando link…' : cadastro ? 'Criando conta…' : 'Entrando…'} /> : rotulo}
          </button>
        </fieldset>
        <div className="acesso-troca">
          {!reenvio && <span>{cadastro ? 'Já tem uma conta?' : 'Primeira vez aqui?'}</span>}
          <button type="button" disabled={carregando} onClick={() => trocarModo(modo === 'entrar' ? 'cadastrar' : 'entrar')}>
            {modo === 'entrar' ? 'Criar uma conta' : 'Voltar para entrar'}
          </button>
        </div>
        {modo === 'entrar' && <div className="acesso-troca">
          <button type="button" disabled={carregando} onClick={() => trocarModo('reenviar')}>Reenviar confirmação</button>
        </div>}
      </form>
    </div>
  </main>
}
