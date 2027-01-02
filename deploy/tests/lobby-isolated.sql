-- Run the full file in a single transaction with a test connection.
-- Only empty temporary copies of the production table structure are used.
create temp table people (like ko_live.people including all) on commit drop;
create temp table pairs (like ko_live.pairs including all) on commit drop;
create temp table rooms (like ko_live.rooms including all) on commit drop;
create temp table throttle (like ko_live.throttle including all) on commit drop;
-- prepend the candidate via lobby-isolated.mjs
do $t$
declare
  j jsonb; h text; listing text:=repeat('a',32); g text; test_id text; seats int; res jsonb;
begin
  foreach g in array array['okey','kutu','mangala','tavla','plaka','satranc','mac','fener'] loop
   j:=jsonb_build_object('game',g,'name','QA','icon',0,'rate',g,'tables',true,'directory',g,'initial',jsonb_build_object('phase','wait','listing',listing));
   foreach test_id in array array['a','b','c','d','e','f'] loop
     perform pg_temp.ko_live_v3(test_id,test_id,'hello',j);
   end loop;
   h:=pg_temp.ko_live_v3('a','a','create',j)->'room'->>'code';
   perform pg_temp.ko_live_v3('a','a','bye',j);
   update pg_temp.people set seen=now()-interval '25 minutes' where people.id='a';
   if pg_temp.ko_live_v3('b','b','poll',j)->'openRooms' is distinct from '[]'::jsonb then raise exception 'private visibility';end if;
   res:=pg_temp.ko_live_v3('b','b','join',j||jsonb_build_object('code',h));
   if res->'room'->>'seat' is distinct from '1' or res->'room'->>'random' is distinct from 'false' then raise exception 'invite';end if;
   if not exists(select 1 from pg_temp.rooms where code=h and expires=now()+interval '30 minutes') then raise exception 'ttl';end if;
   perform pg_temp.ko_live_v3('b','b','leave',jsonb_build_object('code',h));
   perform pg_temp.ko_live_v3('a','a','hello',j);
   h:=pg_temp.ko_live_v3('a','a','match',j)->'room'->>'code';
   if pg_temp.ko_live_v3('b','b','poll',j)->'openRooms' is distinct from jsonb_build_array(jsonb_build_object('id',listing,'used',1)) then raise exception 'directory';end if;
   seats:=case when g='okey' then 4 else 2 end;
   for i in 2..seats loop
    res:=pg_temp.ko_live_v3(chr(96+i),chr(96+i),'match',j||jsonb_build_object('target',listing));
    if res->'room'->>'code' is distinct from h or res->'room'->>'random' is distinct from 'true' then raise exception 'target';end if;
   end loop;
   if pg_temp.ko_live_v3('f','f','match',j||jsonb_build_object('target',listing))->'room' is distinct from 'null'::jsonb then raise exception 'capacity';end if;
   perform pg_temp.ko_live_v3('a','a','leave',jsonb_build_object('code',h));
  end loop;
end;$t$;
drop function pg_temp.ko_live_v3(text,text,text,jsonb);
select '8 games, private invite TTL, public directory, targeted entry and capacity passed' as test;
