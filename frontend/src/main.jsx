import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { carregarCatalogoPublico } from './lib/catalogoPublico'
import { supabase } from './lib/supabase'
import { avisoDoLink } from './retornoAuth'

const root = createRoot(document.getElementById('root'))
const avisoConfirmacao = avisoDoLink(window.location.href)

async function iniciar() {
  if (!supabase) {
    root.render(
      <main className="login-pagina">
        <section className="login-cartao" aria-labelledby="configuracao-titulo">
          <p className="login-marca"><span>Im</span><b>Pulsa</b></p>
          <h1 id="configuracao-titulo">Configure o Supabase</h1>
          <p className="login-sub">
            Preencha <code>VITE_SUPABASE_URL</code> com a URL do projeto e <code>VITE_SUPABASE_KEY</code>{' '}
            com a chave pública no arquivo <code>frontend/.env.local</code>. Depois reinicie o Vite.
          </p>
        </section>
      </main>
    )
    return
  }

  root.render(<main className="login-pagina"><p role="status">Carregando ImPulsa…</p></main>)
  await carregarCatalogoPublico()
  const { default: App } = await import('./App.jsx')
  root.render(<StrictMode><App avisoConfirmacao={avisoConfirmacao} /></StrictMode>)
}

void iniciar()
