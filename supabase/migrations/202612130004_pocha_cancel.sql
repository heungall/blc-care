-- Cancellation shares the same year lock used by the public draw function.
create function public.pocha_cancel_draw(p_year integer, p_draw_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare deleted_id uuid;
begin
  if p_year is null or p_year not between 2027 and 2099 or p_draw_id is null then
    raise exception 'invalid input';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(p_year);
  delete from public.pocha_draws where id = p_draw_id and year = p_year returning id into deleted_id;
  return deleted_id is not null;
end; $$;
revoke all on function public.pocha_cancel_draw(integer,uuid) from public, anon, authenticated;
grant execute on function public.pocha_cancel_draw(integer,uuid) to service_role;
revoke execute on function public.pocha_redraw(integer,text,uuid) from service_role;
