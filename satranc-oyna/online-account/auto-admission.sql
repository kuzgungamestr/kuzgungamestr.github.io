-- Additive candidate only. Automatic admission starts OFF, never changes current QA or public game data.
begin;
create table kuzgun_chess_account_internal.auto_policy(
 id smallint primary key check(id=1), window_id bigint not null default 0,
 enabled boolean not null default false, started_at timestamptz not null default now(),
 expires_at timestamptz not null default now(), max_accounts smallint not null default 0 check(max_accounts between 0 and 20),
 check(expires_at between started_at and started_at+interval '2 hours'),
 check(not enabled or (window_id>0 and max_accounts>0 and expires_at>started_at))
);
insert into kuzgun_chess_account_internal.auto_policy(id) values(1);
create table kuzgun_chess_account_internal.auto_admissions(
 window_id bigint not null, user_id uuid not null references auth.users(id) on delete cascade,
 admitted_at timestamptz not null default now(), primary key(window_id,user_id)
);
alter table kuzgun_chess_account_internal.auto_policy enable row level security;
alter table kuzgun_chess_account_internal.auto_admissions enable row level security;
revoke all on kuzgun_chess_account_internal.auto_policy,kuzgun_chess_account_internal.auto_admissions from public,anon,authenticated;
grant select,update on kuzgun_chess_account_internal.auto_policy to service_role;
grant select,insert on kuzgun_chess_account_internal.auto_admissions to service_role;
-- Verified provider flag comes ONLY from the GoTrue /user response in Edge, which uses the service key for this RPC.
create function public.kuzgun_chess_account_admit_v2(p_user_id uuid,p_google_verified boolean)
returns boolean language plpgsql security invoker set search_path=pg_catalog,kuzgun_chess_account_internal
as $$
declare gate kuzgun_chess_account_internal.auto_policy%rowtype;
begin
 if not exists(select 1 from kuzgun_chess_account_internal.state where id=1 and enabled) then return false; end if;
 if public.kuzgun_chess_account_allowed_v1(p_user_id) then return true; end if;
 if p_google_verified is distinct from true then return false; end if;
 select * into gate from kuzgun_chess_account_internal.auto_policy where id=1 for update;
 if not found or not gate.enabled or now()<gate.started_at or now()>=gate.expires_at then return false; end if;
 if exists(select 1 from kuzgun_chess_account_internal.auto_admissions where window_id=gate.window_id and user_id=p_user_id) then return true; end if;
 if (select count(*) from kuzgun_chess_account_internal.auto_admissions where window_id=gate.window_id)>=gate.max_accounts then return false; end if;
 insert into kuzgun_chess_account_internal.auto_admissions(window_id,user_id) values(gate.window_id,p_user_id);
 return true;
end;
$$;
revoke all on function public.kuzgun_chess_account_admit_v2(uuid,boolean) from public,anon,authenticated;
grant execute on function public.kuzgun_chess_account_admit_v2(uuid,boolean) to service_role;
commit;
