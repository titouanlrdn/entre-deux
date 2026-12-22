create table public.entre_deux (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  donnees jsonb not null,
  maj timestamptz not null default now()
);
alter table public.entre_deux enable row level security;
create policy "chacun ses idées" on public.entre_deux for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.entre_deux to authenticated;
alter publication supabase_realtime add table public.entre_deux;
