-- Private friends-only room, no chat or personal information.
create table kuzgun_rank_internal.mangala_rooms(
 id uuid primary key default gen_random_uuid(),
 invite_hash text not null unique check(invite_hash ~ '^[a-f0-9]{64}$'),
 seat0 uuid not null references kuzgun_rank_internal.guest_sessions(user_id) on delete cascade,
 seat1 uuid references kuzgun_rank_internal.guest_sessions(user_id) on delete cascade,
 rev integer not null default 0 check(rev>=0 and rev<=1000000),
 board jsonb not null check(jsonb_typeof(board)='object' and octet_length(board::text)<=8192),
 expires_at timestamptz not null default now()+interval '24 hours',
 check(seat0<>seat1)
);
alter table kuzgun_rank_internal.mangala_rooms enable row level security;
revoke all on kuzgun_rank_internal.mangala_rooms from public,anon,authenticated;
grant select,insert,update,delete on kuzgun_rank_internal.mangala_rooms to service_role;
create function public.kuzgun_room_v1_create(p_user uuid,p_hash text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare r kuzgun_rank_internal.mangala_rooms%rowtype;
begin
 if p_user is null or p_hash is null or p_hash !~ '^[a-f0-9]{64}$' then raise exception 'invalid room'; end if;
 if not public.kuzgun_rank_v1_quota('room-create-'||p_user::text,10) then raise exception 'room quota'; end if;
 insert into kuzgun_rank_internal.mangala_rooms(seat0,invite_hash,board)
 values(p_user,p_hash,'{"b":[4,4,4,4,4,4,0,4,4,4,4,4,4,0],"turn":0,"moves":0,"done":false,"winner":null,"last":null}'::jsonb)
 returning * into r;
 return jsonb_build_object('room',r.id,'seat',0,'revision',r.rev,'state',r.board,'ready',false);
end $$;
create function public.kuzgun_room_v1_join(p_user uuid,p_hash text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare r kuzgun_rank_internal.mangala_rooms%rowtype;
begin
 if p_user is null or p_hash is null or p_hash !~ '^[a-f0-9]{64}$' then raise exception 'invalid room'; end if;
 select * into r from kuzgun_rank_internal.mangala_rooms where invite_hash=p_hash and expires_at>statement_timestamp() for update;
 if not found then raise exception 'room unavailable'; end if;
 if r.seat0=p_user then
  return jsonb_build_object('room',r.id,'seat',0,'revision',r.rev,'state',r.board,'ready',r.seat1 is not null);
 end if;
 if r.seat1 is not null and r.seat1<>p_user then raise exception 'room unavailable'; end if;
 if r.seat1 is null then update kuzgun_rank_internal.mangala_rooms set seat1=p_user where id=r.id returning * into r; end if;
 return jsonb_build_object('room',r.id,'seat',1,'revision',r.rev,'state',r.board,'ready',true);
end $$;
create function public.kuzgun_room_v1_read(p_user uuid,p_room uuid) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare r kuzgun_rank_internal.mangala_rooms%rowtype;
begin
 select * into r from kuzgun_rank_internal.mangala_rooms where id=p_room and expires_at>statement_timestamp() and (seat0=p_user or seat1=p_user);
 if not found then raise exception 'room unavailable'; end if;
 return jsonb_build_object('room',r.id,'seat',case when r.seat0=p_user then 0 else 1 end,'ready',r.seat1 is not null,'revision',r.rev,'state',r.board);
end $$;
-- Only the service calls this function AFTER running the trusted Mangala engine.
-- Row lock and revision CAS ensure concurrent moves cannot double-apply.
create function public.kuzgun_room_v1_commit(p_user uuid,p_room uuid,p_rev integer,p_board jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare r kuzgun_rank_internal.mangala_rooms%rowtype; s integer;
begin
 select * into r from kuzgun_rank_internal.mangala_rooms where id=p_room and expires_at>statement_timestamp() and (seat0=p_user or seat1=p_user) for update;
 if not found or r.seat1 is null then raise exception 'room unavailable'; end if;
 s:=case when r.seat0=p_user then 0 else 1 end;
 if r.rev is distinct from p_rev then raise exception 'stale revision'; end if;
 if (r.board->>'done')::boolean or (r.board->>'turn')::integer<>s then raise exception 'not your turn'; end if;
 if p_board is null or jsonb_typeof(p_board)<>'object' or (p_board->>'moves')::integer is distinct from r.rev+1 then raise exception 'invalid state'; end if;
 update kuzgun_rank_internal.mangala_rooms set rev=rev+1,board=p_board where id=r.id returning * into r;
 return jsonb_build_object('room',r.id,'seat',s,'ready',true,'revision',r.rev,'state',r.board);
end $$;
revoke all on function public.kuzgun_room_v1_create(uuid,text),public.kuzgun_room_v1_join(uuid,text),public.kuzgun_room_v1_read(uuid,uuid),public.kuzgun_room_v1_commit(uuid,uuid,integer,jsonb) from public,anon,authenticated;
grant execute on function public.kuzgun_room_v1_create(uuid,text),public.kuzgun_room_v1_join(uuid,text),public.kuzgun_room_v1_read(uuid,uuid),public.kuzgun_room_v1_commit(uuid,uuid,integer,jsonb) to service_role;
