-- Staged SQL: DO NOT APPLY without explicit private-test approval and free quota verification.
begin;
create schema kuzgun_chess_test_internal;
revoke all on schema kuzgun_chess_test_internal from public, anon, authenticated;
grant usage on schema kuzgun_chess_test_internal to service_role;
create table kuzgun_chess_test_internal.state (
  id smallint primary key check(id = 1),
  revision bigint not null default 0,
  payload jsonb not null default '{"players":{},"rooms":{},"queue":{},"rate":{}}'::jsonb,
  gate_hash text not null default '' check(gate_hash='' or gate_hash ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null default '1970-01-01T00:00:00Z',
  remaining integer not null default 0 check(remaining between 0 and 1800),
  constraint payload_size check(octet_length(payload::text) < 524288)
);
alter table kuzgun_chess_test_internal.state enable row level security;
revoke all on kuzgun_chess_test_internal.state from public, anon, authenticated;
grant select, update on kuzgun_chess_test_internal.state to service_role;
insert into kuzgun_chess_test_internal.state(id) values(1);
create function public.kuzgun_chess_test_read_v1(p_gate text)
returns table(revision bigint,payload jsonb)
language sql security invoker set search_path = pg_catalog, kuzgun_chess_test_internal
as $$
  update kuzgun_chess_test_internal.state s
     set remaining=s.remaining-1
   where s.id=1 and s.gate_hash=p_gate and s.gate_hash<>'' and s.expires_at>now() and s.remaining>0
   returning s.revision,s.payload;
$$;
create function public.kuzgun_chess_test_cas_v1(p_gate text,p_revision bigint,p_payload jsonb)
returns boolean
language sql security invoker set search_path = pg_catalog, kuzgun_chess_test_internal
as $$
  with updated as (
    update kuzgun_chess_test_internal.state s
       set revision=s.revision+1,payload=p_payload
     where s.id=1 and s.gate_hash=p_gate and s.gate_hash<>'' and s.expires_at>now() and s.revision=p_revision
     returning s.id
  ) select exists(select 1 from updated);
$$;
revoke all on function public.kuzgun_chess_test_read_v1(text) from public,anon,authenticated;
revoke all on function public.kuzgun_chess_test_cas_v1(text,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.kuzgun_chess_test_read_v1(text) to service_role;
grant execute on function public.kuzgun_chess_test_cas_v1(text,bigint,jsonb) to service_role;
commit;
