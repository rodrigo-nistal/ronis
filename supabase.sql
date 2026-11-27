-- Ejecutar una vez en Supabase → SQL Editor.
-- Una fila por usuario con todos sus datos de Ronis. Solo el propio usuario puede leerla o cambiarla.

create table if not exists public.datos (
  user_id uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  estado jsonb not null,
  actualizado timestamptz not null default now()
);

alter table public.datos enable row level security;

-- Acceso de la API solo a esta tabla y solo para usuarios con sesión iniciada (las reglas de abajo limitan a sus propios datos).
grant select, insert, update, delete on table public.datos to authenticated;
revoke all on table public.datos from anon;

create policy "leer mis datos" on public.datos
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "crear mis datos" on public.datos
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "cambiar mis datos" on public.datos
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "borrar mis datos" on public.datos
  for delete to authenticated using ((select auth.uid()) = user_id);
