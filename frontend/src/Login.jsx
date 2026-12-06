import { useState } from 'react'
import { entrar, cadastrar } from './services/auth'

function traduzir(erro) {
  const m = erro?.message || ''
  if (m.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.'
  if (m.includes('Email not confirmed')) return 'Confirme seu e-mail antes de entrar (veja a caixa de entrada).'
  if (m.includes('already registered')) return 'Este e-mail já tem conta. Use "Entrar".'
  if (m.includes('at least 6')) return 'A senha precisa ter 6 caracteres ou mais.'
  if (m.includes('valid email') || m.includes('invalid format')) return 'Digite um e-mail válido.'
  if (m.includes('rate limit')) return 'Muitas tentativas. Espere um pouco e tente de novo.'
  return 'Não foi possível continuar. Tente novamente.'
}

export default function Login({ avisoSessao }) {
  const [modo, setModo] = useState('entrar') 
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [info, setInfo] = useState('')
  const [carregando, setCarregando] = useState(false)

  const cadastro = modo === 'cadastrar'

  const enviar = async (e) => {
    e.preventDefault()
    setErro('')
    setInfo('')
    setCarregando(true)
    try {
      if (cadastro) {
        await cadastrar(email.trim(), senha)
        try {
          await entrar(email.trim(), senha)
        } catch {
          setInfo('Conta criada! Confirme o e-mail que enviamos e depois entre.')
          setModo('entrar')
        }
      } else {
        await entrar(email.trim(), senha)
      }
      
    } catch (err) {
      setErro(traduzir(err))
    } finally {
      setCarregando(false)
    }
  }

  return (
    <main className="login-pagina">
      <form className="login-cartao" onSubmit={enviar}>
        <p className="login-marca"><span>Im</span><b>Pulsa</b></p>
        <p className="login-tag">{cadastro ? '<Cadastro />' : '<Login />'}</p>
        <h1>{cadastro ? 'Criar conta' : 'Oi, aluno'}</h1>
        <p className="login-sub">
          {cadastro ? 'Crie sua conta para salvar seu perfil.' : 'Entre para ver seu perfil e suas vagas.'}
        </p>

        <label>E-mail
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@email.com" autoComplete="email" required />
        </label>
        <label>Senha
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)}
            placeholder="mínimo 6 caracteres" minLength={6}
            autoComplete={cadastro ? 'new-password' : 'current-password'} required />
        </label>

        <p role="alert" className="login-erro">{erro || avisoSessao}</p>
        <p role="status" className="login-info">{info}</p>

        <button className="login-botao" disabled={carregando}>
          {carregando ? 'Aguarde...' : cadastro ? 'Criar conta' : 'Entrar'}
        </button>

        <button type="button" className="login-trocar"
          onClick={() => { setModo(cadastro ? 'entrar' : 'cadastrar'); setErro(''); setInfo('') }}>
          {cadastro ? 'Já tenho conta → Entrar' : 'Não tenho conta → Criar conta'}
        </button>
      </form>
    </main>
  )
}
