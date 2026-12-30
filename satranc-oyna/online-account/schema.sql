-- Account beta candidate; never apply to shared database before acceptance.
-- Enables no account signup or grants; isolated service-only state. Default closed.
begin;
create schema kuzgun_chess_account_internal;
revoke all on schema kuzgun_chess_account_internal from public, anon, authenticated;
grant usage on schema kuzgun_chess_account_internal to service_role;
create table kuzgun_chess_account_internal.state(
 id smallint primary key check(id=1), revision bigint not null default 0,
 payload jsonb not null default '{"players":{},"rooms":{},"queue":{},"rate":{}}'::jsonb,
 enabled boolean not null default false,
 request_day date not null default (timezone('UTC',now())::date),
 remaining integer not null default 0 check(remaining between 0 and 12000),
 constraint bounded_payload check(octet_length(payload::text)<2097152)
);
alter table kuzgun_chess_account_internal.state enable row level security;
revoke all on kuzgun_chess_account_internal.state from public,anon,authenticated;
grant select,update on kuzgun_chess_account_internal.state to service_role;
insert into kuzgun_chess_account_internal.state(id) values(1);
create table kuzgun_chess_account_internal.qa_allowlist(
 user_id uuid primary key references auth.users(id) on delete cascade,
 expires_at timestamptz not null
);
alter table kuzgun_chess_account_internal.qa_allowlist enable row level security;
revoke all on kuzgun_chess_account_internal.qa_allowlist from public,anon,authenticated;
grant select on kuzgun_chess_account_internal.qa_allowlist to service_role;
create function public.kuzgun_chess_account_allowed_v1(p_user_id uuid)
returns boolean language sql security invoker set search_path=pg_catalog,kuzgun_chess_account_internal
as $$ select exists(select 1 from kuzgun_chess_account_internal.qa_allowlist where user_id=p_user_id and expires_at>now()); $$;
revoke all on function public.kuzgun_chess_account_allowed_v1(uuid) from public,anon,authenticated;
grant execute on function public.kuzgun_chess_account_allowed_v1(uuid) to service_role;
create function public.kuzgun_chess_account_read_v1()
returns table(revision bigint,payload jsonb)
language sql security invoker set search_path=pg_catalog,kuzgun_chess_account_internal
as $$
 update kuzgun_chess_account_internal.state s
    set remaining=case when s.request_day=timezone('UTC',now())::date then s.remaining-1 else 11999 end,
        request_day=timezone('UTC',now())::date
 where s.id=1 and s.enabled and (s.request_day<timezone('UTC',now())::date or s.remaining>0)
 returning s.revision,s.payload;
$$;
create function public.kuzgun_chess_account_cas_v1(p_revision bigint,p_payload jsonb)
returns boolean language sql security invoker set search_path=pg_catalog,kuzgun_chess_account_internal
as $$
 with updated as (
  update kuzgun_chess_account_internal.state s
     set revision=s.revision+1,payload=p_payload
   where s.id=1 and s.enabled and s.revision=p_revision returning s.id
 ) select exists(select 1 from updated);
$$;
revoke all on function public.kuzgun_chess_account_read_v1() from public,anon,authenticated;
revoke all on function public.kuzgun_chess_account_cas_v1(bigint,jsonb) from public,anon,authenticated;
grant execute on function public.kuzgun_chess_account_read_v1() to service_role;
grant execute on function public.kuzgun_chess_account_cas_v1(bigint,jsonb) to service_role;
commit;
