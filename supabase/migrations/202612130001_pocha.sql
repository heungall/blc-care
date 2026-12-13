create table public.pocha_verses (
 id uuid primary key default extensions.gen_random_uuid(),
 year integer not null check (year between 2027 and 2099),
 reference text not null check (length(trim(reference)) between 1 and 500),
 verse text not null check (length(trim(verse)) between 1 and 10000),
 unique (year, verse), unique (year, id)
);
create table public.pocha_draws (
 id uuid primary key default extensions.gen_random_uuid(),
 year integer not null,
 name text not null check (length(name) between 1 and 60),
 verse_id uuid not null,
 created_at timestamptz not null default now(),
 unique (year, name), unique (year, verse_id),
 foreign key (year, verse_id) references public.pocha_verses(year, id)
);
alter table public.pocha_verses enable row level security;
alter table public.pocha_draws enable row level security;
revoke all on public.pocha_verses, public.pocha_draws from anon, authenticated;
create function public.pocha_draw(p_year integer, p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.pocha_verses%rowtype; d public.pocha_draws%rowtype; n text := trim(p_name);
begin
 if p_year not between 2027 and 2099 or length(n) not between 1 and 60 then raise exception 'invalid input'; end if;
 perform pg_catalog.pg_advisory_xact_lock(p_year);
 select * into d from public.pocha_draws where year = p_year and name = n;
 if found then
  select * into v from public.pocha_verses where id = d.verse_id;
  return jsonb_build_object('name', n, 'verse', v.verse, 'reference', v.reference, 'reused', true);
 end if;
 select * into v from public.pocha_verses pv where pv.year = p_year and not exists (select 1 from public.pocha_draws pd where pd.verse_id = pv.id) order by random() limit 1;
 if not found then return null; end if;
 insert into public.pocha_draws(year,name,verse_id) values(p_year,n,v.id);
 return jsonb_build_object('name', n, 'verse', v.verse, 'reference', v.reference, 'reused', false);
end; $$;
revoke all on function public.pocha_draw(integer,text) from public, anon, authenticated;
grant execute on function public.pocha_draw(integer,text) to service_role;
