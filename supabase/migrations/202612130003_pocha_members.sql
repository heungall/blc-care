alter table public.pocha_draws add column member_id uuid references public.members(member_id) on delete set null;
create unique index pocha_draws_year_member_unique on public.pocha_draws(year, member_id) where member_id is not null;

create function public.pocha_match_member() returns trigger
language plpgsql security definer set search_path = '' as $$
declare candidate uuid; matches integer;
begin
  perform pg_catalog.pg_advisory_xact_lock(new.year);
  select count(*), min(member_id::text)::uuid into matches, candidate
    from public.members where btrim(full_name) = new.name;
  if matches = 1 and not exists (select 1 from public.pocha_draws where year = new.year and member_id = candidate) then
    new.member_id := candidate;
  end if;
  return new;
end; $$;
revoke all on function public.pocha_match_member() from public, anon, authenticated;
create trigger pocha_match_member_before_insert before insert on public.pocha_draws
for each row execute function public.pocha_match_member();

with candidates as (
  select d.id, d.year, min(m.member_id::text)::uuid as member_id
  from public.pocha_draws d join public.members m on btrim(m.full_name) = d.name
  where d.member_id is null group by d.id, d.year having count(*) = 1
), unambiguous as (
  select *, count(*) over (partition by year, member_id) as draw_count from candidates
)
update public.pocha_draws d set member_id = c.member_id
from unambiguous c where d.id = c.id and c.draw_count = 1;
