-- Additive, isolated Kelime daily-ranked candidate. No previous tables changed.
-- Secret boards are inserted with operator authorization, never from browser.
create table kuzgun_rank_internal.word_challenges(
 day date not null, mode text not null check(mode in ('normal','hard')),
 board jsonb not null check(jsonb_typeof(board)='object' and octet_length(board::text)<=32768),
 seed text not null check(seed ~ '^[0-9a-f]{32}$'),
 enabled boolean not null default false,
 primary key(day,mode)
);
create table kuzgun_rank_internal.word_runs(
 id uuid primary key default gen_random_uuid(),
 player uuid not null references kuzgun_rank_internal.guest_sessions(user_id) on delete cascade,
 day date not null, mode text not null,
 policy text not null check(policy='word-public-score-v1'),
 state jsonb not null check(jsonb_typeof(state)='object' and octet_length(state::text)<=32768),
 revision integer not null default 0 check(revision between 0 and 600),
 started_at timestamptz not null default statement_timestamp(),
 expires_at timestamptz not null,
 status text not null default 'playing' check(status in ('playing','won','lost')),
 score integer not null default 0 check(score between 0 and 900),
 mistakes integer not null default 0 check(mistakes between 0 and 600),
 finished_at timestamptz,
 unique(player,day,mode), foreign key(day,mode) references kuzgun_rank_internal.word_challenges(day,mode),
 check((status='playing')=(finished_at is null)),check(expires_at>started_at)
);
create index word_rank_public_order on kuzgun_rank_internal.word_runs(day,mode,score desc,mistakes) where finished_at is not null;
alter table kuzgun_rank_internal.word_challenges enable row level security;
alter table kuzgun_rank_internal.word_runs enable row level security;
revoke all on kuzgun_rank_internal.word_challenges,kuzgun_rank_internal.word_runs from public,anon,authenticated;
grant select,insert,update,delete on kuzgun_rank_internal.word_challenges,kuzgun_rank_internal.word_runs to service_role;
create function public.kuzgun_word_v1_challenge(p_mode text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare c kuzgun_rank_internal.word_challenges%rowtype;
begin
 select * into c from kuzgun_rank_internal.word_challenges where day=(statement_timestamp() at time zone 'Europe/Istanbul')::date and mode=p_mode and enabled;
 if not found then raise exception 'challenge unavailable'; end if;
 return jsonb_build_object('day',c.day,'mode',c.mode,'board',c.board,'seed',c.seed);
end $$;
create function public.kuzgun_word_v1_read(p_user uuid,p_mode text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare r kuzgun_rank_internal.word_runs%rowtype;c kuzgun_rank_internal.word_challenges%rowtype;
begin
 select * into r from kuzgun_rank_internal.word_runs where player=p_user and mode=p_mode and day=(statement_timestamp() at time zone 'Europe/Istanbul')::date;
 if not found then return null; end if;
 select * into c from kuzgun_rank_internal.word_challenges where day=r.day and mode=r.mode and enabled;
 if not found or (r.status='playing' and r.expires_at<=statement_timestamp()) then raise exception 'challenge unavailable'; end if;
 return jsonb_build_object('id',r.id,'day',r.day,'mode',r.mode,'revision',r.revision,'state',r.state,'board',c.board,'expiresAt',r.expires_at,'status',r.status);
end $$;
create function public.kuzgun_word_v1_start(p_user uuid,p_mode text,p_policy text,p_day date,p_state jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare c kuzgun_rank_internal.word_challenges%rowtype;
begin
 if p_user is null or p_policy is distinct from 'word-public-score-v1' or p_day is distinct from (statement_timestamp() at time zone 'Europe/Istanbul')::date then raise exception 'invalid consent'; end if;
 if not exists(select 1 from kuzgun_rank_internal.guest_sessions where user_id=p_user and expires_at>statement_timestamp()) then raise exception 'challenge unavailable'; end if;
 select * into c from kuzgun_rank_internal.word_challenges where day=p_day and mode=p_mode and enabled;
 if not found then raise exception 'challenge unavailable'; end if;
 insert into kuzgun_rank_internal.word_runs(player,day,mode,policy,state,expires_at)
 values(p_user,p_day,p_mode,p_policy,p_state,least(statement_timestamp()+interval '2 hours',((p_day+1)::timestamp at time zone 'Europe/Istanbul')))
 on conflict (player,day,mode) do nothing;
 return public.kuzgun_word_v1_read(p_user,p_mode);
end $$;
create function public.kuzgun_word_v1_commit(p_user uuid,p_mode text,p_run uuid,p_revision integer,p_state jsonb,p_score integer,p_mistakes integer,p_status text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare r kuzgun_rank_internal.word_runs%rowtype;
begin
 select * into r from kuzgun_rank_internal.word_runs where id=p_run and player=p_user and mode=p_mode and day=(statement_timestamp() at time zone 'Europe/Istanbul')::date for update;
 if not found or r.expires_at<=statement_timestamp() or not exists(select 1 from kuzgun_rank_internal.guest_sessions where user_id=p_user and expires_at>statement_timestamp()) or not exists(select 1 from kuzgun_rank_internal.word_challenges where day=r.day and mode=r.mode and enabled) then raise exception 'challenge unavailable';end if;
 if r.status<>'playing' or r.revision is distinct from p_revision or r.revision>=600 then raise exception 'stale revision'; end if;
 if p_score is null or p_score not between 0 and 900 or p_mistakes is null or p_mistakes not between r.mistakes and r.mistakes+1 or p_status is null or p_status not in ('playing','won','lost') then raise exception 'invalid state'; end if;
 if p_status<>'playing' and statement_timestamp()-r.started_at<interval '5 seconds' then raise exception 'too fast'; end if;
 update kuzgun_rank_internal.word_runs set revision=revision+1,state=p_state,score=p_score,mistakes=p_mistakes,status=p_status,
 finished_at=case when p_status='playing' then null else statement_timestamp() end where id=r.id;
 return public.kuzgun_word_v1_read(p_user,p_mode);
end $$;
create function public.kuzgun_word_v1_list(p_user uuid,p_mode text,p_period text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare d date:=(statement_timestamp() at time zone 'Europe/Istanbul')::date; start_day date; n integer; rows jsonb; mine jsonb;
begin
 if p_mode not in ('normal','hard') or p_period not in ('day','week','all') or p_mode is null or p_period is null then raise exception 'invalid list';end if;
 start_day:=case p_period when 'day' then d when 'week' then date_trunc('week',d::timestamp)::date else date '2026-01-01' end;
 with totals as (
  select r.player,g.alias,sum(r.score) score,sum(r.mistakes) mistakes,count(*) games
  from kuzgun_rank_internal.word_runs r join kuzgun_rank_internal.guest_sessions g on g.user_id=r.player
  where r.mode=p_mode and r.day between start_day and d and r.finished_at is not null and g.expires_at>statement_timestamp()
  group by r.player,g.alias
 ), ranked as (select *,rank() over(order by score desc,mistakes asc) place from totals),
 top_rows as (select jsonb_build_object('alias',alias,'score',score,'mistakes',mistakes,'games',games,'rank',place,'own',coalesce(player=p_user,false)) item,place,alias from ranked order by place,alias limit 30)
 select (select count(*) from ranked),(select coalesce(jsonb_agg(item order by place,alias),'[]'::jsonb) from top_rows),
 (select jsonb_build_object('alias',alias,'score',score,'mistakes',mistakes,'games',games,'rank',place,'own',true) from ranked where player=p_user)
 into n,rows,mine;
 return jsonb_build_object('day',d,'mode',p_mode,'period',p_period,'count',n,'rows',rows,'mine',mine);
end $$;
revoke all on function public.kuzgun_word_v1_challenge(text), public.kuzgun_word_v1_read(uuid,text),public.kuzgun_word_v1_start(uuid,text,text,date,jsonb),public.kuzgun_word_v1_commit(uuid,text,uuid,integer,jsonb,integer,integer,text),public.kuzgun_word_v1_list(uuid,text,text) from public,anon,authenticated;
grant execute on function public.kuzgun_word_v1_challenge(text), public.kuzgun_word_v1_read(uuid,text),public.kuzgun_word_v1_start(uuid,text,text,date,jsonb),public.kuzgun_word_v1_commit(uuid,text,uuid,integer,jsonb,integer,integer,text),public.kuzgun_word_v1_list(uuid,text,text) to service_role;
