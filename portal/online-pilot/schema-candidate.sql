-- Kuzgun Games ranking pilot, candidate only. No public client access.
-- Apply only after isolated tests and a security review. Auth JWT is validated
-- by a server (Edge Function), which calls the service_role-only invoker RPCs.
create schema kuzgun_rank_internal;
revoke all on schema kuzgun_rank_internal from public, anon, authenticated;
grant usage on schema kuzgun_rank_internal to service_role;

create table kuzgun_rank_internal.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  alias text not null unique check (alias ~ '^Gezgin-[A-F0-9]{12}$'),
  policy_version text not null check (policy_version = 'rank-v1'),
  consented_at timestamptz not null default now(),
  visible boolean not null default true
);
create table kuzgun_rank_internal.modes (
  game text not null check (game ~ '^[a-z0-9-]{1,50}$'),
  mode text not null check (mode ~ '^[a-z0-9-]{1,50}$'),
  rules_version text not null check (length(rules_version) between 1 and 40),
  max_score integer not null check (max_score between 1 and 1000000000),
  max_errors integer not null check (max_errors between 0 and 10000),
  min_duration_ms integer not null check (min_duration_ms between 0 and 3600000),
  enabled boolean not null default false,
  primary key(game,mode,rules_version)
);
create unique index rank_modes_one_enabled on kuzgun_rank_internal.modes(game,mode) where enabled;
create table kuzgun_rank_internal.challenges (
  id uuid primary key default gen_random_uuid(),
  game text not null,
  mode text not null,
  rules_version text not null,
  day date not null,
  seed text not null check (length(seed) between 1 and 80),
  -- Public prompt projection contains NO answers, puzzle IDs pointing at public answers,
  -- solution board, hidden opponent data or source seed disclosing private puzzle input.
  public_prompt jsonb not null check (jsonb_typeof(public_prompt)='object' and octet_length(public_prompt::text)<=32768),
  private_board jsonb not null check (jsonb_typeof(private_board)='object' and octet_length(private_board::text)<=131072),
  foreign key(game,mode,rules_version) references kuzgun_rank_internal.modes(game,mode,rules_version),
  unique(game,mode,day,rules_version)
);
create table kuzgun_rank_internal.runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references kuzgun_rank_internal.profiles(user_id) on delete cascade,
  challenge_id uuid not null references kuzgun_rank_internal.challenges(id),
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  status text not null default 'open' check (status in ('open','finished','expired')),
  check (expires_at>started_at),
  -- One competitive attempt per player per challenge; offline practice remains unlimited.
  unique(user_id,challenge_id),
  unique(id,user_id,challenge_id)
);
create index rank_runs_challenge_idx on kuzgun_rank_internal.runs(challenge_id);
create table kuzgun_rank_internal.results (
  run_id uuid primary key,
  user_id uuid not null,
  challenge_id uuid not null,
  score integer not null check (score between 0 and 1000000000),
  errors integer not null check (errors between 0 and 10000),
  elapsed_ms integer not null check (elapsed_ms between 0 and 10800000),
  finish_kind text not null check (finish_kind in ('won','lost')),
  action_hash text not null check (action_hash ~ '^[a-f0-9]{64}$'),
  completed_at timestamptz not null default now(),
  foreign key (run_id,user_id,challenge_id) references kuzgun_rank_internal.runs(id,user_id,challenge_id) on delete cascade,
  unique(user_id,challenge_id)
);
create index rank_results_challenge_idx on kuzgun_rank_internal.results(challenge_id,score desc,errors,elapsed_ms);
create index rank_results_user_idx on kuzgun_rank_internal.results(user_id,completed_at desc);

-- Every table remains inaccessible to end-user roles even if a schema were accidentally exposed.
alter table kuzgun_rank_internal.profiles enable row level security;
alter table kuzgun_rank_internal.modes enable row level security;
alter table kuzgun_rank_internal.challenges enable row level security;
alter table kuzgun_rank_internal.runs enable row level security;
alter table kuzgun_rank_internal.results enable row level security;
revoke all on all tables in schema kuzgun_rank_internal from public, anon, authenticated;
grant select,insert,update,delete on all tables in schema kuzgun_rank_internal to service_role;
alter default privileges in schema kuzgun_rank_internal revoke all on tables from public, anon, authenticated;
alter default privileges in schema kuzgun_rank_internal grant select,insert,update,delete on tables to service_role;

-- Mode disabled until a server-only puzzle pack and full validation are ready.
insert into kuzgun_rank_internal.modes(game,mode,rules_version,max_score,max_errors,min_duration_ms,enabled)
values ('kelime-bulmaca','gunluk-normal','rota-ranked-v1',900,600,5000,false),
       ('kelime-bulmaca','gunluk-zor','rota-ranked-v1',900,3,5000,false);

create function public.kuzgun_rank_v1_consent(p_user uuid,p_policy text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r kuzgun_rank_internal.profiles%rowtype;
begin
 if p_user is null or p_policy is distinct from 'rank-v1' then raise exception 'invalid consent'; end if;
 insert into kuzgun_rank_internal.profiles(user_id,alias,policy_version)
 values(p_user,'Gezgin-'||upper(left(replace(gen_random_uuid()::text,'-',''),12)),p_policy)
 on conflict(user_id) do update set visible=true,consented_at=statement_timestamp()
 returning * into r;
 return jsonb_build_object('alias',r.alias,'consent',r.policy_version);
end $$;

create function public.kuzgun_rank_v1_start(p_user uuid,p_game text,p_mode text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare c kuzgun_rank_internal.challenges%rowtype; r kuzgun_rank_internal.runs%rowtype;
begin
 if p_user is null then raise exception 'unauthenticated'; end if;
 perform 1 from kuzgun_rank_internal.profiles where user_id=p_user and visible for update;
 if not found then raise exception 'consent required'; end if;
 select c1.* into c from kuzgun_rank_internal.challenges c1 join kuzgun_rank_internal.modes m
 using(game,mode,rules_version)
 where c1.game=p_game and c1.mode=p_mode and m.enabled
 and c1.day=(statement_timestamp() at time zone 'Europe/Istanbul')::date
 order by c1.rules_version desc limit 1;
 if not found then raise exception 'challenge unavailable'; end if;
 select * into r from kuzgun_rank_internal.runs where user_id=p_user and challenge_id=c.id for update;
 if not found then
   insert into kuzgun_rank_internal.runs(user_id,challenge_id,expires_at)
   values(p_user,c.id,statement_timestamp()+interval '90 minutes') returning * into r;
 end if;
 if r.status='finished' then raise exception 'daily attempt finished'; end if;
 if r.expires_at<=statement_timestamp() or r.status='expired' then raise exception 'daily attempt expired'; end if;
 return jsonb_build_object('run_id',r.id,'day',c.day,'rules_version',c.rules_version,'prompt',c.public_prompt,'expires_at',r.expires_at);
end $$;

-- This function returns private board to the trusted service ONLY for replay, never forward to client.
create function public.kuzgun_rank_v1_load_for_verifier(p_user uuid,p_run uuid)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r kuzgun_rank_internal.runs%rowtype; c kuzgun_rank_internal.challenges%rowtype;
begin
 select * into r from kuzgun_rank_internal.runs where id=p_run and user_id=p_user;
 if not found then raise exception 'run not found'; end if;
 select * into c from kuzgun_rank_internal.challenges where id=r.challenge_id;
 return jsonb_build_object('run_id',r.id,'state',r.status,'expires_at',r.expires_at,'rules_version',c.rules_version,'mode',c.mode,'seed',c.seed,'board',c.private_board);
end $$;

-- p_score/p_errors/p_hash are the server's verified outputs, NOT client-supplied claims.
-- Run and membership are locked before finalizing; retries are idempotent.
create function public.kuzgun_rank_v1_finish(p_user uuid,p_run uuid,p_score integer,p_errors integer,p_kind text,p_hash text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r kuzgun_rank_internal.runs%rowtype; m kuzgun_rank_internal.modes%rowtype; b kuzgun_rank_internal.results%rowtype; e integer;
begin
 if p_user is null or p_run is null or p_score is null or p_errors is null or p_kind is null or p_hash is null or p_hash !~ '^[a-f0-9]{64}$' then raise exception 'invalid verified result'; end if;
 perform 1 from kuzgun_rank_internal.profiles where user_id=p_user and visible for update;
 if not found then raise exception 'consent required'; end if;
 select * into r from kuzgun_rank_internal.runs where id=p_run and user_id=p_user for update;
 if not found then raise exception 'run not found'; end if;
 if r.status='finished' then
   select * into b from kuzgun_rank_internal.results where run_id=r.id;
   if not found or (b.score,b.errors,b.finish_kind,b.action_hash) is distinct from (p_score,p_errors,p_kind,p_hash) then raise exception 'result already finalized'; end if;
   return jsonb_build_object('score',b.score,'errors',b.errors,'kind',b.finish_kind,'elapsed_ms',b.elapsed_ms);
 end if;
 if r.status<>'open' or statement_timestamp()>=r.expires_at then raise exception 'run unavailable'; end if;
 select m1.* into m from kuzgun_rank_internal.modes m1 join kuzgun_rank_internal.challenges c using(game,mode,rules_version) where c.id=r.challenge_id;
 if not found or not m.enabled or p_score<0 or p_score>m.max_score or p_errors<0 or p_errors>m.max_errors or p_kind not in ('won','lost') then raise exception 'invalid verified result'; end if;
 e:=floor(extract(epoch from (statement_timestamp()-r.started_at))*1000)::integer;
 if e<m.min_duration_ms or e>10800000 then raise exception 'invalid timing'; end if;
 insert into kuzgun_rank_internal.results(run_id,user_id,challenge_id,score,errors,elapsed_ms,finish_kind,action_hash)
 values(r.id,r.user_id,r.challenge_id,p_score,p_errors,e,p_kind,p_hash) returning * into b;
 update kuzgun_rank_internal.runs set status='finished' where id=r.id;
 return jsonb_build_object('score',b.score,'errors',b.errors,'kind',b.finish_kind,'elapsed_ms',b.elapsed_ms);
end $$;

-- Scores comparable only within same explicit game/mode/rules version.
-- A single best entry/player; rank tied scores/errors by elapsed server time.
-- No identity, raw user ID, board, log or action hash returned.
create function public.kuzgun_rank_v1_list(p_game text,p_mode text,p_rules text,p_period text,p_viewer uuid default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare d date:=(statement_timestamp() at time zone 'Europe/Istanbul')::date; since date; answer jsonb;
begin
 if p_period not in ('today','week','all') or p_period is null then raise exception 'invalid period'; end if;
 since:=case p_period when 'today' then d when 'week' then d-(extract(isodow from d)::integer-1) else date '2000-01-01' end;
 with one as (
   select distinct on (r.user_id) r.user_id,p.alias,r.score,r.errors,r.elapsed_ms,r.completed_at
   from kuzgun_rank_internal.results r join kuzgun_rank_internal.challenges c on c.id=r.challenge_id
   join kuzgun_rank_internal.profiles p on p.user_id=r.user_id
   join kuzgun_rank_internal.modes m using(game,mode,rules_version)
   where c.game=p_game and c.mode=p_mode and c.rules_version=p_rules and m.enabled and p.visible and c.day between since and d
   order by r.user_id,r.score desc,r.errors,r.elapsed_ms,r.completed_at
 ), ranked as (
   select *,rank() over(order by score desc,errors,elapsed_ms) pos,row_number() over(order by score desc,errors,elapsed_ms,alias) ordinal from one
 ), shown as (
   select * from ranked where ordinal<=10 or user_id=p_viewer order by pos,alias limit 11
 )
 select coalesce(jsonb_agg(jsonb_build_object('rank',pos,'alias',alias,'score',score,'errors',errors,'elapsed_ms',elapsed_ms,'mine',coalesce(user_id=p_viewer,false)) order by pos,alias),'[]'::jsonb) into answer from shown;
 return answer;
end $$;

create function public.kuzgun_rank_v1_remove(p_user uuid)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if p_user is null then raise exception 'unauthenticated'; end if;
 delete from kuzgun_rank_internal.profiles where user_id=p_user;
 return found;
end $$;

-- Grant only trusted Edge Function role. No browser can mint or modify scores.
revoke all on function public.kuzgun_rank_v1_consent(uuid,text) from public,anon,authenticated;
revoke all on function public.kuzgun_rank_v1_start(uuid,text,text) from public,anon,authenticated;
revoke all on function public.kuzgun_rank_v1_load_for_verifier(uuid,uuid) from public,anon,authenticated;
revoke all on function public.kuzgun_rank_v1_finish(uuid,uuid,integer,integer,text,text) from public,anon,authenticated;
revoke all on function public.kuzgun_rank_v1_list(text,text,text,text,uuid) from public,anon,authenticated;
revoke all on function public.kuzgun_rank_v1_remove(uuid) from public,anon,authenticated;
grant execute on function public.kuzgun_rank_v1_consent(uuid,text),public.kuzgun_rank_v1_start(uuid,text,text),public.kuzgun_rank_v1_load_for_verifier(uuid,uuid),public.kuzgun_rank_v1_finish(uuid,uuid,integer,integer,text,text),public.kuzgun_rank_v1_list(text,text,text,text,uuid),public.kuzgun_rank_v1_remove(uuid) to service_role;
