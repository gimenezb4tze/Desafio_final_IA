create table perfis (
  id uuid primary key references auth.users on delete cascade,
  habilidades text not null default '',
  interesses text not null default '',
  modalidade text not null default '',
  personalizacao jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

alter table perfis enable row level security;

create policy "cada um acessa o seu" on perfis
  for all using (auth.uid() = id) with check (auth.uid() = id);

grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.perfis to authenticated;