-- Fery's: datos en la nube. Se pega completo en Supabase → SQL Editor → Run. Se puede correr más de una vez.
create table if not exists public.cosas (
  user_id  uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  tipo     text        not null check (tipo in ('items', 'looks', 'wears', 'extra', 'ajustes')),
  id       text        not null check (length(id) <= 80),
  datos    jsonb       check (pg_column_size(datos) < 200000),
  cambiado bigint      not null,               -- hora del celular en que se hizo el cambio
  borrado  boolean     not null default false,
  subido   timestamptz not null default now(), -- hora del servidor
  primary key (user_id, tipo, id)
);
create index if not exists cosas_subido on public.cosas (user_id, subido);

-- Con dos teléfonos gana el último cambio, aunque el más viejo llegue después.
create or replace function public.cosas_gana_el_ultimo() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.cambiado < old.cambiado then return null; end if;
  new.subido := clock_timestamp();
  return new;
end $$;
drop trigger if exists cosas_ultimo on public.cosas;
create trigger cosas_ultimo before insert or update on public.cosas for each row execute function public.cosas_gana_el_ultimo();

-- Cada persona solo ve y cambia lo suyo.
alter table public.cosas enable row level security;
revoke all on public.cosas from anon;
grant select, insert, update, delete on public.cosas to authenticated;
drop policy if exists "cada quien lo suyo" on public.cosas;
create policy "cada quien lo suyo" on public.cosas for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Fotos: espacio privado, una carpeta por persona.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 5242880, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "fotos de cada quien" on storage.objects;
create policy "fotos de cada quien" on storage.objects for all to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
