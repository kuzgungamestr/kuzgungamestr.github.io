-- Empty-pilot migration: anonymous guest credentials are random 256-bit tokens.
-- Only the trusted service can issue/verify. Store only token hashes.
do $$ begin
 if exists(select 1 from kuzgun_rank_internal.profiles) or exists(select 1 from kuzgun_rank_internal.runs) then
   raise exception 'pilot already contains records';
 end if;
end $$;
create table kuzgun_rank_internal.guest_sessions(
 user_id uuid primary key default gen_random_uuid(),
 token_hash text not null unique check(token_hash ~ '^[a-f0-9]{64}$'),
 expires_at timestamptz not null default now()+interval '90 days'
);
create table kuzgun_rank_internal.quota(
 quota_key text not null, window_start date not null,
 count integer not null check(count>=0),
 primary key(quota_key,window_start)
);
alter table kuzgun_rank_internal.guest_sessions enable row level security;
alter table kuzgun_rank_internal.quota enable row level security;
revoke all on kuzgun_rank_internal.guest_sessions,kuzgun_rank_internal.quota from public,anon,authenticated;
grant select,insert,update,delete on kuzgun_rank_internal.guest_sessions,kuzgun_rank_internal.quota to service_role;
alter table kuzgun_rank_internal.profiles drop constraint profiles_user_id_fkey;
alter table kuzgun_rank_internal.profiles add foreign key(user_id) references kuzgun_rank_internal.guest_sessions(user_id) on delete cascade;
create function public.kuzgun_rank_v1_quota(p_key text,p_max integer) returns boolean
language plpgsql security invoker set search_path='' as $$
declare n integer; d date:=(statement_timestamp() at time zone 'Europe/Istanbul')::date;
begin
 if p_key is null or length(p_key)>100 or p_max is null or p_max<1 or p_max>10000 then raise exception 'invalid quota'; end if;
 insert into kuzgun_rank_internal.quota(quota_key,window_start,count) values(p_key,d,1)
 on conflict(quota_key,window_start) do update set count=kuzgun_rank_internal.quota.count+1
 where kuzgun_rank_internal.quota.count<p_max returning count into n;
 return n is not null;
end $$;
create function public.kuzgun_rank_v1_guest_issue(p_hash text,p_bucket text,p_policy text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare u uuid;
begin
 if p_hash is null or p_hash !~ '^[a-f0-9]{64}$' or p_bucket is null or p_bucket !~ '^[a-f0-9]{64}$' or p_policy is distinct from 'rank-v1' then raise exception 'invalid consent'; end if;
 if not public.kuzgun_rank_v1_quota('issue-'||p_bucket,6) or not public.kuzgun_rank_v1_quota('issue-global',250) then raise exception 'guest quota'; end if;
 insert into kuzgun_rank_internal.guest_sessions(token_hash) values(p_hash) returning user_id into u;
 return public.kuzgun_rank_v1_consent(u,p_policy);
end $$;
create function public.kuzgun_rank_v1_guest_verify(p_hash text) returns uuid
language sql security invoker set search_path='' as $$
 select user_id from kuzgun_rank_internal.guest_sessions
 where token_hash=p_hash and expires_at>statement_timestamp()
$$;
create or replace function public.kuzgun_rank_v1_remove(p_user uuid) returns boolean
language plpgsql security invoker set search_path='' as $$
begin
 if p_user is null then raise exception 'unauthenticated'; end if;
 delete from kuzgun_rank_internal.guest_sessions where user_id=p_user;
 return found;
end $$;
revoke all on function public.kuzgun_rank_v1_quota(text,integer),public.kuzgun_rank_v1_guest_issue(text,text,text),public.kuzgun_rank_v1_guest_verify(text) from public,anon,authenticated;
grant execute on function public.kuzgun_rank_v1_quota(text,integer),public.kuzgun_rank_v1_guest_issue(text,text,text),public.kuzgun_rank_v1_guest_verify(text) to service_role;
