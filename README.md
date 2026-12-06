# ImPulsa

O ImPulsa reúne vagas, cursos, programas e projetos para estudantes do Técnico em Desenvolvimento de Sistemas do IFSul. O frontend usa React e Vite. O Supabase faz o login e guarda o perfil usado nas recomendações.

## Rodar no Windows

Use Git, Node.js 24 LTS e uma conta de teste do Supabase do projeto.

```powershell
git clone https://github.com/gimenezb4tze/Desafio_final_IA.git
Set-Location Desafio_final_IA/frontend
Copy-Item .env.example .env.local
```

No painel do Supabase da equipe, abra **Connect** para encontrar a URL do projeto e a chave pública. As chaves ficam também em **Settings → API Keys**. Em `.env.local`, preencha:

| Variável | Valor |
| --- | --- |
| `VITE_SUPABASE_URL` | URL do projeto |
| `VITE_SUPABASE_KEY` | Chave pública `sb_publishable_…` ou chave legada `anon` |

O Git ignora `.env.local`. Chaves administrativas, como `service_role` e `sb_secret_…`, devem ficar no servidor. [Chaves da API do Supabase](https://supabase.com/docs/guides/getting-started/api-keys)

```powershell
npm.cmd ci
npm.cmd run dev
```

Abra a URL `Local` impressa no terminal. A porta padrão é `http://localhost:5173`. Após editar `.env.local`, reinicie o Vite.

## Preparar o banco

Em um projeto novo ou sem a tabela `public.perfis`, execute o [esquema SQL](frontend/src/supabase/esquema.sql) no **SQL Editor**. Em um projeto já usado pela equipe, compare o esquema, os privilégios e as políticas da tabela antes de aplicar somente os ajustes necessários. O aplicativo usa autenticação por e-mail e senha. O ID do perfil corresponde a `auth.users.id`, e a política da tabela restringe o acesso ao dono autenticado.

## Testar

1. Entre com uma conta de teste já confirmada e abra **Perfil**.
2. Edite as habilidades, os interesses e a modalidade. Salve e confira a confirmação.
3. Recarregue a página e confira os valores. Clique em **Sair** e verifique se o login volta.
4. Entre com outra conta de teste no mesmo navegador. Confira que ela carrega o próprio perfil. Para validar o banco, use sessões autenticadas das duas contas e confirme que cada uma pode ler e atualizar a própria linha, enquanto leituras e atualizações da linha da outra não retornam linhas. Use a chave pública nesses testes.

Rode as verificações abaixo em `frontend/`:

```powershell
npm.cmd run lint
npm.cmd run build
```

## Documentação da equipe

- [Contexto, decisões e fluxo do estudante](CONTEXTO.MD)
- [Backlog e frentes de trabalho](BACKLOG.md)
- [Escopo, requisitos e evidências da entrega](ENTREGA-TECNICA.md)
- [Roteiro de demonstração](DEMONSTRACAO.md)
- [Instruções de desenvolvimento](AGENTS.md)
- [Skills e roteiro de teste no navegador](SKILLS.MD#playwright-cli)
