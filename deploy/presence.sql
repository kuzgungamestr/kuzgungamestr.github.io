create function public.ko_presence_v1() returns integer
language sql stable security definer set search_path='' as $$
 select count(*)::int from ko_live.people where session is not null and seen>now()-interval '14 seconds'
$$;
revoke all on function public.ko_presence_v1() from public,anon,authenticated;
grant execute on function public.ko_presence_v1() to service_role;