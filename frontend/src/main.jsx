import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { supabase } from './lib/supabase'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {supabase ? <App /> : (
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
    )}
  </StrictMode>,
)
