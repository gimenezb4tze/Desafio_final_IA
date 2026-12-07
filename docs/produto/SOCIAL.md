# Social do ImPulsa

## Habilitar no ambiente da equipe

1. No Supabase da equipe, confira se `public.perfis` tem a coluna `personalizacao` e RLS com leitura e escrita restritas a `auth.uid() = id`. Para um projeto novo, aplique primeiro o [esquema de perfis](../../frontend/src/supabase/esquema.sql). Se só faltar a coluna de personagem, aplique [personalizacao.sql](../../frontend/src/supabase/personalizacao.sql).
2. No **SQL Editor**, execute [social.sql](../../frontend/src/supabase/social.sql) inteiro como `postgres`. A migração é transacional e pode ser reaplicada. Ela acrescenta os campos do Social com a participação desativada por padrão e publica a função `listar_perfis_sociais` para o papel `authenticated`.
3. Rode o [frontend com o Supabase da equipe](../../README.md#rodar-no-windows) ou publique o novo build apontando para ele. A aba usa a mesma URL e chave pública do login. O catálogo e a automação do n8n podem continuar nos seus ciclos atuais.

A função lê só linhas que aceitaram participar e retorna nome de exibição, estudo, trabalho, destaques, links e cor e acessório do personagem. O e-mail, o ID de login, a personalização completa e outros dados privados da conta ficam fora da resposta. Ao remover uma habilidade do perfil, ela deixa de aparecer no diretório. Ao retirar a participação, a consulta deixa de retornar o cartão, e o dono pode reutilizar os campos que já salvou. A lista consulta o banco ao abrir o Social, voltar o foco à janela ou usar **Atualizar perfis**.

## Roteiro para Bryan e Samuel

1. Abram o ImPulsa em dois perfis de navegador e entrem com duas contas de teste distintas. Em **Social**, confiram que as contas ainda estão ausentes.
2. Na primeira conta, em **Perfil**, salvem duas habilidades técnicas e escolham uma cor ou um acessório no personagem. Em **Seu perfil no Social**, marquem **Aparecer na aba Social**, preencham o nome e o local de estudo, escolham uma das habilidades e adicionem um link de perfil do GitHub ou LinkedIn. Confiram a prévia e salvem. O local de trabalho e os links são opcionais.
3. Na segunda conta, abram o **Social**. Busquem pelo nome e pela competência, e abram o link para conferir o destino. Busquem um termo inexistente para ver a mensagem de busca vazia. Repitam usando Tab, Enter e Espaço, em uma janela de cerca de 390 px.
4. Na primeira conta, editem o nome ou local de estudo e salvem. Na segunda, atualizem os perfis e confirmem a mudança. Na primeira, usem **Retirar da aba Social**. Na segunda, atualizem e confirmem que o perfil foi removido.

## Checagens no Supabase

Façam as chamadas com a chave pública e, nas chamadas autenticadas, o JWT da conta de teste no cabeçalho `Authorization: Bearer ...`.

| Chamada | Resultado esperado |
| --- | --- |
| `POST /rest/v1/rpc/listar_perfis_sociais` usando apenas a chave pública | Acesso negado |
| Mesma chamada com o JWT da segunda conta | Só campos do cartão, após a adesão da primeira conta |
| `GET /rest/v1/perfis?id=eq.<id-da-primeira-conta>&select=*` com o JWT da segunda conta | Lista vazia |
| `PATCH /rest/v1/perfis?id=eq.<id-da-primeira-conta>` com o JWT da segunda conta e `Prefer: return=representation` | Lista vazia, com os dados intactos |
| `POST /rest/v1/rpc/listar_perfis_sociais` com o JWT da segunda conta, após a retirada | O cartão da primeira conta fica ausente |

Para testar a validação local dos links e dos rótulos, execute `node --test tests/dados-social.test.js` em `frontend/`, além de `npm.cmd run lint` e `npm.cmd run build`.
