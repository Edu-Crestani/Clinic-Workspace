-- Cole no SQL Editor do Supabase e clique em Run

-- 1) Aparelhos inscritos para receber avisos
create table if not exists public.push_inscricoes (
  endpoint   text primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  dados      jsonb not null,
  criado_em  timestamptz not null default now()
);

-- 2) Cada pessoa só gerencia os próprios aparelhos
alter table public.push_inscricoes enable row level security;

drop policy if exists "dono gerencia inscricoes" on public.push_inscricoes;
create policy "dono gerencia inscricoes"
  on public.push_inscricoes
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
