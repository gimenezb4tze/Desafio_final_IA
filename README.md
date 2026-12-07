# ImPulsa

O ImPulsa reúne vagas, cursos, programas e projetos para estudantes do Técnico em Desenvolvimento de Sistemas do IFSul. O frontend usa React e Vite. O Supabase é o backend de autenticação e perfis. Scripts Python geram o catálogo limpo, a exploração e a leitura dos anúncios. O React usa esse catálogo e a interpretação da IA para recalcular a indicação quando o aluno edita o perfil.

## Rodar no Windows

Use Git, Node.js 24 LTS e uma conta de teste já confirmada no Supabase do projeto. A etapa de dados usa Python 3.10 ou posterior e a biblioteca padrão.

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

## Atualizar o catálogo pelo n8n

Siga o [guia da automação](automacao/README.md#revisar-e-publicar) para configurar a curadoria, validar os links e ligar a publicação. O n8n envia os dados para limpeza, EDA e IA. O serviço grava no Supabase um pacote único de oportunidades revisadas e suas interpretações. O frontend lê esse pacote quando `VITE_CATALOGO_DINAMICO=true` e usa o catálogo incluído no build quando a leitura dinâmica está indisponível.

## Preparar o banco

Em um projeto novo ou sem a tabela `public.perfis`, execute o [esquema SQL](frontend/src/supabase/esquema.sql) no **SQL Editor**. Em um projeto já usado pela equipe, compare o esquema, os privilégios e as políticas da tabela antes de aplicar somente os ajustes necessários. O aplicativo usa autenticação por e-mail e senha. O ID do perfil corresponde a `auth.users.id`, e a política da tabela restringe o acesso ao dono autenticado.

### Personalização do personagem

Se o Supabase já tem a tabela `public.perfis`, execute [personalizacao.sql](frontend/src/supabase/personalizacao.sql) no SQL Editor. Para uma instalação nova, o esquema inicial já inclui a coluna. Os perfis antigos começam com a aparência padrão e continuam sob a mesma política de acesso por conta.

Abra **Perfil → Personalize seu personagem** para editar nome, cor, acessório e estilo de assinatura. **Salvar personagem** grava apenas a aparência. **Salvar perfil** grava os dados usados nas recomendações. A animação de folhas dura 2,7 segundos e respeita a preferência de movimento do sistema.

### Aba Social

Execute a [migração e a validação do Social](docs/produto/SOCIAL.md) antes de publicar o frontend com a nova aba.

## Gerar e verificar os dados

Na raiz do repositório, rode os comandos abaixo para reproduzir a entrega de 6 de dezembro de 2026. A limpeza parte da amostra bruta e preserva os IDs das publicações. Para publicar uma nova versão, confira as fontes, atualize a entrada e informe a data da nova consulta em `--data`. O Vite incorpora o catálogo e a saída das interpretações no próximo build.

```powershell
python -B analise/limpar.py
python -B analise/testar_limpeza.py
python -B analise/explorar.py --catalogo-if03 dados/catalogo-if03.json --saida analise/resultado-exploratorio.json
python -B analise/recomendar.py --data 2026-12-06 --saida analise/resultado-recomendacoes.json
python -B analise/validar.py --saida analise/validacao.json
git diff -- dados/catalogo-if03.json analise/limpeza-relatorio.json analise/resultado-exploratorio.json analise/resultado-recomendacoes.json analise/validacao.json
```

Na reprodução da entrega, o diff acima deve vir vazio. O catálogo tem 8 publicações únicas e a validação roda 12 verificações. [Esquema do catálogo e regras de limpeza](docs/dados/IF-03-LIMPEZA.md) · [Contrato da saída de IA](docs/dados/ENTREGA-DADOS.md#repasse-ao-n8n-e-ao-frontend)

## Testar

1. Entre com uma conta de teste já confirmada e abra **Perfil**.
2. Edite as habilidades, os interesses e a modalidade. Salve e confira a confirmação.
3. Recarregue a página e confira os valores. Clique em **Sair** e verifique se o login volta.
4. Entre com outra conta de teste no mesmo navegador. Confira que ela carrega o próprio perfil, a própria lista de Salvos e sua sequência de dias. Para validar o banco, use sessões autenticadas das duas contas e confirme que cada uma pode ler e atualizar a própria linha, enquanto leituras e atualizações da linha da outra não retornam linhas. Use a chave pública nesses testes.

O perfil acompanha a conta entre dispositivos pelo Supabase. Salvos e sequência pertencem à conta no navegador que registrou as ações. Registros antigos sem vínculo com uma conta continuam no armazenamento original do navegador, fora das listas das contas atuais, pois o aplicativo não tem como identificar o proprietário. Os IDs de publicações foram preservados na mudança de catálogo.

Rode as verificações abaixo em `frontend/`:

```powershell
npm.cmd run lint
npm.cmd run build
```

## Documentação da equipe

- [Dados, fontes e contrato de integração](docs/dados/ENTREGA-DADOS.md)
- [Regras de horas por matriz](docs/produto/HORAS-COMPLEMENTARES.md)
- [Contexto, decisões e fluxo do estudante](CONTEXTO.MD)
- [Backlog e frentes de trabalho](docs/entrega/BACKLOG.md)
- [Escopo, requisitos e evidências da entrega](docs/entrega/ENTREGA-TECNICA.md)
- [Roteiro de demonstração](docs/entrega/DEMONSTRACAO.md)
- [Instruções de desenvolvimento](AGENTS.md)
- [Skills e roteiro de teste no navegador](SKILLS.MD#playwright-cli)
