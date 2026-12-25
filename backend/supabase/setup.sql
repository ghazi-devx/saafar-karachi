create extension if not exists pgcrypto;

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_url text not null,
  latitude double precision,
  longitude double precision,
  area_name text not null,
  status text not null default 'open' check (status in ('open', 'claimed', 'cleaned')),
  claimed_by text,
  recyclable_items text,
  created_at timestamptz not null default now()
);

create table if not exists public.cooling_points (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in ('water', 'shade')),
  latitude double precision not null,
  longitude double precision not null,
  address text
);

create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  area text not null,
  category text not null,
  responsible text not null,
  reporter text not null default 'Anonymous neighbor',
  details text not null,
  rating integer not null check (rating between 1 and 5),
  image_url text,
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using (auth.uid() = id);

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.email, '')
  )
  on conflict (id) do update set
    name = excluded.name,
    email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();

create index if not exists reports_created_at_idx on public.reports(created_at desc);
create index if not exists complaints_created_at_idx on public.complaints(created_at desc);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('garbage-photos', 'garbage-photos', true, 10485760, array['image/jpeg','image/png','image/webp']),
  ('complaint-photos', 'complaint-photos', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

insert into public.cooling_points (name, type, latitude, longitude, address)
values
  ('Naya Nazimabad Community Water Stop', 'water', 24.9648, 67.0520, 'Naya Nazimabad, Karachi'),
  ('Naya Nazimabad Park Shade', 'shade', 24.9670, 67.0491, 'Community park, Naya Nazimabad'),
  ('North Nazimabad Water Point', 'water', 24.9360, 67.0450, 'North Nazimabad, Karachi'),
  ('Hyderi Market Shaded Rest', 'shade', 24.9430, 67.0390, 'Hyderi, North Nazimabad'),
  ('Federal B Area Water Stop', 'water', 24.9168, 67.0655, 'Federal B Area, Karachi'),
  ('Karachi Central Park Shade', 'shade', 24.8925, 67.0630, 'Karachi Central, Karachi')
on conflict do nothing;
