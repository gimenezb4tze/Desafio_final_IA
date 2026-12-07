-- Um único pacote público mantém dados e interpretações da mesma execução.
create table if not exists public.catalogo_impulsa (
  id smallint primary key check (id = 1),
  coletado_em timestamptz not null,
  pacote jsonb not null
);

alter table public.catalogo_impulsa enable row level security;
revoke all on public.catalogo_impulsa from public, anon, authenticated, service_role;
grant select on public.catalogo_impulsa to anon, authenticated;
drop policy if exists "ler catálogo revisado" on public.catalogo_impulsa;
create policy "ler catálogo revisado" on public.catalogo_impulsa
  for select to anon, authenticated using (id = 1);

create or replace function public.publicar_catalogo_impulsa(pacote jsonb)
returns boolean language plpgsql security definer
set search_path = pg_catalog
as $$
begin
  if length(coalesce(pacote->>'execucao', '')) = 0
     or pacote->>'versao' is distinct from '1'
     or jsonb_typeof(pacote->'registros') is distinct from 'array'
     or jsonb_typeof(pacote->'interpretacoes') is distinct from 'object' then
    raise exception 'Pacote de catálogo inválido';
  end if;
  insert into public.catalogo_impulsa as atual (id, coletado_em, pacote)
  values (1, (pacote->>'coletado_em')::timestamptz, pacote)
  on conflict (id) do update
    set coletado_em = excluded.coletado_em, pacote = excluded.pacote
    where atual.coletado_em < excluded.coletado_em;
  return found;
end;
$$;

revoke all on function public.publicar_catalogo_impulsa(jsonb) from public, anon, authenticated;
grant execute on function public.publicar_catalogo_impulsa(jsonb) to service_role;
