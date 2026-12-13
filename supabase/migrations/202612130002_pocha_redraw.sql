alter table public.pocha_draws add column last_redraw_request_id uuid;

create function public.pocha_redraw(p_year integer, p_name text, p_request_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v public.pocha_verses%rowtype;
  d public.pocha_draws%rowtype;
  n text := pg_catalog.btrim(p_name);
begin
  if p_year is null or p_year not between 2027 and 2099 or n is null or length(n) not between 1 and 60 or p_request_id is null then
    raise exception 'invalid input';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(p_year);
  select * into d from public.pocha_draws where year = p_year and name = n;
  if not found then return null; end if;
  if d.last_redraw_request_id = p_request_id then
    select * into v from public.pocha_verses where id = d.verse_id;
    return jsonb_build_object('name', n, 'verse', v.verse, 'reference', v.reference, 'reused', false);
  end if;
  select * into v from public.pocha_verses pv
    where pv.year = p_year and not exists (select 1 from public.pocha_draws pd where pd.verse_id = pv.id)
    order by pg_catalog.random() limit 1;
  if not found then return null; end if;
  update public.pocha_draws set verse_id = v.id, created_at = pg_catalog.now(), last_redraw_request_id = p_request_id where id = d.id;
  return jsonb_build_object('name', n, 'verse', v.verse, 'reference', v.reference, 'reused', false);
end; $$;
revoke all on function public.pocha_redraw(integer,text,uuid) from public, anon, authenticated;
grant execute on function public.pocha_redraw(integer,text,uuid) to service_role;
