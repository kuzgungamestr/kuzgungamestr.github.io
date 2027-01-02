create function public.ko_live_v3(uid text,sid text,op text,args jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 p ko_live.people; q ko_live.people; r ko_live.rooms; invite jsonb; friends jsonb; i int; otherid text; msg text; bucket_key text; hits int;
begin
 if op='hello' or op in ('join','match','create','invite') then
  bucket_key:=(args->>'rate')||case when op='hello' then 'h' else 'j' end;
  insert into ko_live.throttle as t values(bucket_key,1,now()+interval '1 minute')
    on conflict(bucket) do update set n=case when t.expires<now() then 1 else t.n+1 end,
      expires=case when t.expires<now() then now()+interval '1 minute' else t.expires end returning n into hits;
  if hits>60 then return '{"limited":true}'::jsonb; end if;
 end if;
 if op='hello' then
  delete from ko_live.rooms where expires<now();
  delete from ko_live.people where seen<now()-interval '30 days';
  delete from ko_live.throttle where expires<now();
  insert into ko_live.people(id,nick,icon,seen,session) values(uid,args->>'name',(args->>'icon')::int,now(),sid)
    on conflict(id) do update set nick=excluded.nick,icon=excluded.icon,seen=now(),session=sid;
 end if;
 select * into p from ko_live.people where id=uid and session=sid;
 if not found then return '{"stale":true}'::jsonb; end if;
 if op='bye' then
  update ko_live.people set session=null where id=uid and session=sid;
  return '{}'::jsonb;
 end if;
 if p.seen<now()-interval '2 seconds' or p.invite is not null then
  update ko_live.people set seen=now(),invite=null where id=uid and session=sid;
 end if;
 if op in ('create','join','match') then perform pg_advisory_xact_lock(431982071);end if;
 select * into r from ko_live.rooms where uid in(a,b,seat3,seat4) for update;
 if found and (r.expires<now() or ((r.random_match or r.body->>'phase'<>'wait') and exists(select 1 from ko_live.people where id in(r.a,r.b,r.seat3,r.seat4) and seen<now()-interval '60 seconds'))) then
  delete from ko_live.rooms where code=r.code;r:=null;
 end if;
 if op='forget' then
  delete from ko_live.pairs where (a=uid and b=args->>'id') or (a=args->>'id' and b=uid);
 end if;
 if r.code is null and op in ('join','match','create') then
  if op='join' then
   select x.* into r from ko_live.rooms x
    where x.code=args->>'code' and (x.game not in ('okey','mangala','satranc','tavla') or args->>'tables'='true') and not x.random_match and (x.b is null or (x.game='okey' and x.seat4 is null)) and x.expires>now()
    and x.body->>'phase'='wait' for update of x;
   if not found then msg:='Oda bulunamadı veya dolu.'; end if;
  elsif op='match' then
   select x.* into r from ko_live.rooms x join ko_live.people y on x.a=y.id
    where x.game=args->>'game' and x.random_match and x.body->>'phase'='wait'
    and (args->>'target' is null or x.body->>'listing'=args->>'target')
    and not exists(select 1 from ko_live.people z where z.id in(x.a,x.b,x.seat3) and (z.session is null or z.seen<now()-interval '10 seconds')) and (x.b is null or (x.game='okey' and x.seat4 is null)) and x.expires>now()
    and y.session is not null and y.seen>now()-interval '10 seconds' order by num_nonnulls(x.a,x.b,x.seat3) desc,x.expires limit 1 for update of x;
  end if;
  if r.code is not null then
   update ko_live.rooms set b=coalesce(b,uid),seat3=case when b is not null then coalesce(seat3,uid) end,seat4=case when seat3 is not null then uid end,expires=case when random_match then now()+interval '2 minutes' else now()+interval '30 minutes' end,ver=ver+1 where code=r.code returning * into r;
  elsif op='match' and args->>'target' is not null then
   msg:='Oda artık müsait değil. Başka bir oda seç.';
  elsif op<>'join' then
   loop
    insert into ko_live.rooms(code,a,game,random_match,expires,body) values
      ((100000+floor(random()*900000))::int::text,uid,args->>'game',op='match',now()+case when op='match' then interval '2 minutes' else interval '30 minutes' end,args->'initial')
      on conflict(code) do nothing returning * into r;
    exit when found;
   end loop;
  end if;
 elsif r.code is not null and args->>'code'=r.code then
  if op='leave' then
   delete from ko_live.rooms where code=r.code;r:=null;
  elsif op='invite' and (r.b is null or (r.game='okey' and r.seat4 is null)) and not r.random_match then
   update ko_live.people set invite=jsonb_build_object('t','invite','from',p.nick,'game',r.game,'code',r.code)
   where id=args->>'id' and session is not null and seen>now()-interval '14 seconds'
   and exists(select 1 from ko_live.pairs where a=uid and b=args->>'id')
   and not exists(select 1 from ko_live.rooms where (args->>'id') in(a,b,seat3,seat4));
   msg:=case when found then 'Davet gönderildi.' else 'Arkadaşın müsait değil.' end;
  elsif op='save' and r.ver=(args->>'ver')::int and r.b is not null then
   if args->>'friends'='yes' and not exists(select 1 from ko_live.pairs where a in(r.a,r.b) group by a having count(*)>=50) then
    insert into ko_live.pairs values(r.a,r.b),(r.b,r.a) on conflict do nothing;
   end if;
   update ko_live.rooms set body=args->'body',ver=ver+1,
    expires=case when r.game in ('mangala','tavla','satranc','okey') and args->'body'->>'phase'='play' then now()+interval '30 minutes' when args->>'start'='yes' then now()+interval '30 minutes' else expires end,
    snapshot=case when args->>'start'='yes' then null else snapshot end where code=r.code returning * into r;
  end if;
 end if;
 if r.code is not null then
  i:=array_position(array[r.a,r.b,r.seat3,r.seat4],uid)-1;
  otherid:=case when i=0 then r.b else r.a end;
  select * into q from ko_live.people where id=otherid;
  if i=0 and args->>'stream'=r.body->>'stream' and args->'snapshot' is not null then
   update ko_live.rooms set snapshot=args->'snapshot' where code=r.code;
  end if;
 end if;
 if p.invite is not null and exists(select 1 from ko_live.rooms where code=p.invite->>'code' and (b is null or (game='okey' and seat4 is null)) and expires>now()) then invite:=p.invite;end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',y.id,'name',y.nick,'icon',y.icon,'online',y.session is not null and y.seen>now()-interval '14 seconds')),'[]'::jsonb)
 into friends from ko_live.pairs f join ko_live.people y on f.b=y.id where f.a=uid;
 return jsonb_build_object('openRooms',case when r.code is null and args->>'directory' is not null then
 (select coalesce(jsonb_agg(j.item order by j.used desc,j.exp),'[]'::jsonb) from (
  select jsonb_build_object('id',x.body->>'listing','used',num_nonnulls(x.a,x.b,x.seat3)) item,
    num_nonnulls(x.a,x.b,x.seat3) used,x.expires exp
  from ko_live.rooms x where x.random_match and x.game=args->>'directory' and x.body->>'phase'='wait'
   and x.body->>'listing' is not null and x.expires>now()
   and (x.b is null or (x.game='okey' and x.seat4 is null))
   and not exists(select 1 from ko_live.people z where z.id in(x.a,x.b,x.seat3) and (z.session is null or z.seen<now()-interval '10 seconds'))
  order by used desc,exp limit 12) j) end,'me',jsonb_build_object('t','profile','name',p.nick,'icon',p.icon,'friends',friends),
 'other',case when q.id is not null then jsonb_build_object('name',q.nick,'icon',q.icon,'away',q.session is null or q.seen<now()-interval '11 seconds') end,
 'friend',exists(select 1 from ko_live.pairs where a=uid and b=otherid),'invite',invite,'msg',msg,
 'room',case when r.code is not null then jsonb_build_object('code',r.code,'seat',i,'game',r.game,'random',r.random_match,'ver',r.ver,'body',r.body,
 'seats',case when r.game='okey' then (select jsonb_agg(jsonb_build_object('name',y.nick,'icon',y.icon,'away',y.session is null or y.seen<now()-interval '11 seconds') order by z.n) from unnest(array[r.a,r.b,r.seat3,r.seat4]) with ordinality z(id,n) join ko_live.people y on y.id=z.id) end,
 'snapshot',case when i=0 and op in ('hello','poll') then r.snapshot end) end);
end;$$;
revoke all on function public.ko_live_v3(text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.ko_live_v3(text,text,text,jsonb) to service_role;
