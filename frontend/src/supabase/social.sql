begin;

alter table public.perfis
  add column if not exists social_visivel boolean not null default false,
  add column if not exists social_nome text not null default '',
  add column if not exists social_estudo text not null default '',
  add column if not exists social_trabalho text not null default '',
  add column if not exists social_habilidades text[] not null default '{}',
  add column if not exists social_github text not null default '',
  add column if not exists social_linkedin text not null default '';

alter table public.perfis
  drop constraint if exists perfis_social_dados_validos,
  add constraint perfis_social_dados_validos check (
    char_length(social_nome) <= 80
    and (not social_visivel or social_nome ~ '[^[:space:]]')
    and char_length(social_estudo) <= 120
    and char_length(social_trabalho) <= 120
    and (social_github = '' or social_github ~ '^https://github[.]com/[a-zA-Z0-9]([a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$')
    and (social_linkedin = '' or (
      char_length(social_linkedin) <= 240
      and social_linkedin ~ '^https://www[.]linkedin[.]com/in/([a-zA-Z0-9_-]|%[a-fA-F0-9]{2})+$'
    ))
  );

-- A tabela de origem continua protegida pela RLS do dono. A função é a
-- única leitura entre contas e retorna apenas os campos do cartão.
create or replace function public.listar_perfis_sociais()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'nome', p.social_nome,
    'estudo', p.social_estudo,
    'trabalho', p.social_trabalho,
    'github', p.social_github,
    'linkedin', p.social_linkedin,
    'personalizacao', jsonb_build_object(
      'cor', case when p.personalizacao->>'cor' in ('damasco', 'lavanda', 'menta', 'amarelo')
                  then p.personalizacao->>'cor' end,
      'acessorio', case when p.personalizacao->>'acessorio' in ('nenhum', 'lenco', 'oculos', 'antena')
                        then p.personalizacao->>'acessorio' end
    ),
    'habilidades', array(
      select destaque.nome
      from unnest(p.social_habilidades) with ordinality as destaque(nome, posicao)
      where exists (
        select 1
        from regexp_split_to_table(p.habilidades, E'[,;\\n]+') as cadastrada(nome)
        where btrim(cadastrada.nome, E' \\t\\r\\n') = destaque.nome
      )
      group by destaque.nome
      order by min(destaque.posicao)
    )
  ) order by lower(p.social_nome), p.id), '[]'::jsonb)
  from public.perfis as p
  where auth.uid() is not null and p.social_visivel;
$$;

revoke execute on function public.listar_perfis_sociais() from public, anon;
grant execute on function public.listar_perfis_sociais() to authenticated;

notify pgrst, 'reload schema';

commit;
