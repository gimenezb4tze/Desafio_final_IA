-- Execute no SQL Editor dos projetos que já possuem public.perfis.
alter table public.perfis
  add column if not exists personalizacao jsonb not null default '{}'::jsonb;
