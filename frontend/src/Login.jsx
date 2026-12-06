import { useEffect, useRef, useState } from 'react'
import { entrar, cadastrar } from './services/auth'
import { Espera, LightRays } from './Interface'
import './Acesso.css'

function traduzir(erro) {
  const m = erro?.message || ''
  if (m.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.'
  if (m.includes('Email not confirmed')) return 'Confirme seu e-mail antes de entrar.'
  if (m.includes('already registered')) return 'Este e-mail já tem conta. Use “Entrar”.'
  if (m.includes('at least 6')) return 'A senha precisa ter 6 caracteres ou mais.'
  if (m.includes('valid email') || m.includes('invalid format')) return 'Digite um e-mail válido.'
  if (m.includes('rate limit')) return 'Muitas tentativas. Espere um pouco e tente de novo.'
  return 'Não foi possível continuar. Tente novamente.'
}

export default function Login({ avisoSessao }) {
  const [cadastro, setCadastro] = useState(false)
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [erro, setErro] = useState('')
  const [info, setInfo] = useState('')
  const [carregando, setCarregando] = useState(false)
  const envio = useRef(false)
  const titulo = useRef(null)
  const mudouModo = useRef(false)

  useEffect(() => {
    if (mudouModo.current) titulo.current.focus()
  }, [cadastro])

  function trocarModo(novoModo) {
    mudouModo.current = true
    setCadastro(novoModo)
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
      if (cadastro) {
        const sessao = await cadastrar(email.trim(), senha)
        if (!sessao) {
          trocarModo(false)
          setInfo('Conta criada. Confirme seu e-mail para entrar.')
        }
      } else {
        await entrar(email.trim(), senha)
      }
    } catch (falha) {
      setErro(traduzir(falha))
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
        <h1 id="acesso-titulo" tabIndex={-1} ref={titulo}>{cadastro ? 'Crie sua conta' : 'Entre no ImPulsa'}</h1>
        <p className="acesso-intro">{cadastro ? 'Monte seu perfil e encontre oportunidades para começar na área.' : 'Acesse seu perfil, suas recomendações e suas oportunidades salvas.'}</p>
        <fieldset disabled={carregando}>
          <div className="acesso-campo">
            <label htmlFor="acesso-email">E-mail</label>
            <input id="acesso-email" type="email" value={email} onChange={(evento) => setEmail(evento.target.value)}
              placeholder="voce@email.com" autoComplete="email" required />
          </div>
          <div className="acesso-campo">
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
          </div>
          <p role="alert" className="acesso-erro">{erro || avisoSessao}</p>
          <p role="status" className="acesso-info">{info}</p>
          <button className="acesso-enviar flow-button" type="submit" disabled={carregando}>
            {carregando ? <Espera ativa texto={cadastro ? 'Criando conta…' : 'Entrando…'} /> : cadastro ? 'Criar conta' : 'Entrar'}
          </button>
        </fieldset>
        <div className="acesso-troca">
          <span>{cadastro ? 'Já tem uma conta?' : 'Primeira vez aqui?'}</span>
          <button type="button" disabled={carregando} onClick={() => trocarModo(!cadastro)}>
            {cadastro ? 'Voltar para entrar' : 'Criar uma conta'}
          </button>
        </div>
      </form>
    </div>
  </main>
}
