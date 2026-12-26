-- Cole este código no Supabase: SQL Editor > New query > Run

-- 1) Tabela com os dados de cada profissional (um registro por conta)
create table if not exists public.consultorio (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  payload    jsonb not null default '{}'::jsonb,
  device     text,
  updated_at timestamptz not null default now()
);

-- 2) Segurança: cada pessoa só enxerga e altera os próprios dados
alter table public.consultorio enable row level security;

drop policy if exists "dono acessa os proprios dados" on public.consultorio;
create policy "dono acessa os proprios dados"
  on public.consultorio
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3) Atualização em tempo real entre aparelhos
alter publication supabase_realtime add table public.consultorio;
