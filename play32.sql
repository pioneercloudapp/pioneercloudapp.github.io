create table pc_circle.sessions32(
 id uuid primary key default gen_random_uuid(),player uuid not null references auth.users on delete cascade,
 g int not null,l int not null check(l between 0 and 3),seed bigint not null default (1+floor(random()*2147483645)),
 started timestamptz not null default clock_timestamp(),finalized timestamptz,score integer,
 reply uuid, unique(player,id));
create index on pc_circle.sessions32(player,started);
create table pc_circle.events32(
 id uuid primary key default gen_random_uuid(),sender uuid not null references pc_circle.members on delete cascade,
 recipient uuid not null references pc_circle.members on delete cascade,kind text not null check(kind in('gift','share','meet','challenge')),
 ref uuid unique,day date,slots int[],matchslots int[],sent timestamptz default clock_timestamp(),expiry timestamptz,
 status text default 'pending',item integer,note text,replyscore int,check(recipient<>sender));
create index on pc_circle.events32(sender,sent);
create index on pc_circle.events32(recipient,sent);
create table pc_circle.bonus32(player uuid references auth.users on delete cascade, day date,amount integer not null check(amount between 0 and 200),primary key(player,day));
create table pc_circle.active32(player uuid primary key references auth.users on delete cascade);
alter table pc_circle.active32 enable row level security;
alter table pc_circle.sessions32 enable row level security;
alter table pc_circle.events32 enable row level security;
alter table pc_circle.bonus32 enable row level security;
revoke all on all tables in schema pc_circle from public,anon,authenticated;
create function pc_circle.end_link32() returns trigger language plpgsql security definer set search_path='' as $$
begin
 delete from pc_circle.events32 where (sender,recipient) in ((old.a,old.b),(old.b,old.a)) and kind in ('share','meet','challenge');
 return old;
end;$$;
create trigger pc_removed32 after delete on pc_circle.links for each row execute function pc_circle.end_link32();
create function pc_circle.stock32(w int,pack boolean) returns int[] language plpgsql immutable set search_path='' as $$
declare ids int[];j int;z int;
begin
 if w=2973 then return case when pack then array[31,33,25,28] else array[21,24,25,26,27,28,29,30,31,32,33,34] end;end if;
 ids:=array[16+(w+1)%4,12-w%2,2+5*(w%2),(array[0,1,4,10])[1+w%4]];
 if pack then return ids;end if;
 if w=2972 then return array[0,8,13,1,4,2,5,9,12,17,21,22];end if;
 ids:=ids||22;
 if w>2972 and w%2=1 then ids:=ids||23;end if;
 for j in 0..7 loop z:=4*(j/2)+(w*2+j%2)%4;if z not in(11,12) and not z=any(ids) then ids:=ids||z;end if;end loop;
 foreach z in array array[3,5,9,14,15,8,10,1,2,6,7,12,13,0,4] loop if not z=any(ids) then ids:=ids||z;end if;end loop;
 return ids[1:12];
end;$$;
create function pc_circle.price32(i int,w int) returns int language sql immutable set search_path='' as $$
 select (array[325,425,650,825,475,800,400,750,375,850,350,1100,1100,400,900,1050,1800,1650,1550,1700,0,1500,1200,875,1500,750,700,375,400,425,475,800,850,1100,1200])[i+1]*case when w=2973 and i=21 then 2 else 1 end
$$;
create function pc_circle.post32(k jsonb,amount int,items int[],reason text) returns jsonb language plpgsql set search_path='' as $$
declare hist jsonb;bal int:=coalesce((k->>'coins')::int,0)+amount;
begin
 if bal<0 then raise exception 'insufficient funds';end if;
 hist:=coalesce(k->'tx253','[]')||jsonb_build_array(jsonb_build_object('id',reason||'-'||gen_random_uuid(),'ids',to_jsonb(items),'amount',amount,'at',floor(extract(epoch from clock_timestamp())*1000)));
 if jsonb_array_length(hist)>128 then hist:=hist-0;end if;
 return k||jsonb_build_object('coins',bal,'owned',coalesce(k->'owned','[]')||to_jsonb(items),'tx253',hist);
end;$$;
create function pc_circle.store32(u uuid,k jsonb) returns jsonb language plpgsql set search_path='' as $$
declare rev bigint;
begin
 update public.pioneer_data set data=jsonb_set(data,'{arcade24}',k),revision=revision+1,updated_at=clock_timestamp() where user_id=u returning revision into rev;
 if not found then raise exception 'account missing';end if;
 return jsonb_build_object('kit',k,'revision',rev);
end;$$;
create function pc_circle.win32(u uuid,k jsonb,qty int) returns jsonb language plpgsql set search_path='' as $$
declare d date:=(now() at time zone 'America/New_York')::date;paid int;
begin
 insert into pc_circle.bonus32 values(u,d,0) on conflict do nothing;
 select least(qty,200-amount) into paid from pc_circle.bonus32 where player=u and day=d for update;
 update pc_circle.bonus32 set amount=amount+paid where player=u and day=d;
 if paid>0 then k:=pc_circle.post32(k,paid,'{}','rival');end if;
 return jsonb_build_object('wallet',k,'bonus',paid);
end;$$;
create function pc_circle.replay32(g int,seed bigint,moves text,elapsed numeric,l int) returns int language plpgsql immutable set search_path='' as $$
declare body1 int[]:=array[88,87,86,85];food int:=92;dir int:=1;q int;score int:=0;t int;i int;d int;free int[];pattern text:='';cnt int:=0;required numeric:=0;
begin
 if moves is null or length(moves)>8192 or moves !~ '^[0123]* then raise exception 'replay';end if;
 if g=18 then
 for i in 1..length(moves) loop
 d:=substr(moves,i,1)::int;
 if (dir+2)%4=d then raise exception 'direction';end if;
 if i>1 then required:=required+greatest(85,(array[234,192,155,122])[l+1]-score*5);end if;
 dir:=d;q:=body1[1]+(array[-14,1,14,-1])[d+1];
 if q<0 or q>=196 or abs(q%14-body1[1]%14)>1 or q=any(body1[1:cardinality(body1)-1]) then exit;end if;
 if q=food then
 score:=score+1;body1:=q||body1;seed:=(seed*48271)%2147483647;
 select array_agg(j order by j) into free from generate_series(0,195) j where not j=any(body1);
 food:=free[1+seed%cardinality(free)];
 else body1:=q||body1[1:cardinality(body1)-1];end if;
 end loop;
 elsif g=17 then
 while cnt<length(moves) loop
 seed:=(seed*48271)%2147483647;pattern:=pattern||(seed%4)::text;
 required:=required+length(pattern)*(array[735,590,455,362])[l+1]+245;
 if substr(moves,cnt+1,length(pattern))<>pattern then exit;end if;
 cnt:=cnt+length(pattern);score:=score+1;required:=required+680;
 end loop;
 end if;
 if required>elapsed*1000+275 then raise exception 'invalid timing';end if;
 return score;
end;$$;
create function pc_circle.guard32() returns trigger language plpgsql security definer set search_path='' as $$
declare k jsonb:=coalesce(new.data->'arcade24','{}');prev jsonb;key text;
begin
 if tg_op='INSERT' then prev:='{}';else prev:=coalesce(old.data->'arcade24','{}');end if;
 if exists(select 1 from pc_circle.active32 where player=new.user_id) or tg_op='INSERT' then
 if coalesce((prev->>'coins')::int,0)<>coalesce((k->>'coins')::int,0) or not (coalesce(prev->'owned','[]') @> coalesce(k->'owned','[]') and coalesce(k->'owned','[]') @> coalesce(prev->'owned','[]')) then raise exception 'use wallet';end if;
 foreach key in array array['wins','passes','spent','today'] loop
 if not (coalesce(prev->'extra30'->key,'[]') @> coalesce(k->'extra30'->key,'[]') and coalesce(k->'extra30'->key,'[]') @> coalesce(prev->'extra30'->key,'[]')) then raise exception 'use wallet';end if;
 end loop;
 if coalesce(prev#>>'{extra30,day}','')<>coalesce(k#>>'{extra30,day}','') or coalesce(prev#>>'{extra30,gold}','false')<>coalesce(k#>>'{extra30,gold}','false') or coalesce(prev#>>'{extra30,season}','false')<>coalesce(k#>>'{extra30,season}','false') then raise exception 'use wallet';end if;
 end if;
 return new;
end;$$;
create trigger protect_coins32 before insert or update on public.pioneer_data for each row when(current_user in ('authenticated','anon')) execute function pc_circle.guard32();
 then raise exception 'replay';end if;
 if g=18 then
 for i in 1..length(moves) loop
 d:=substr(moves,i,1)::int;
 if (dir+2)%4=d then raise exception 'direction';end if;
 if i>1 then required:=required+greatest(85,(array[234,192,155,122])[l+1]-score*5);end if;
 dir:=d;q:=body1[1]+(array[-14,1,14,-1])[d+1];
 if q<0 or q>=196 or abs(q%14-body1[1]%14)>1 or q=any(body1[1:cardinality(body1)-1]) then exit;end if;
 if q=food then
 score:=score+1;body1:=q||body1;seed:=(seed*48271)%2147483647;
 select array_agg(j order by j) into free from generate_series(0,195) j where not j=any(body1);
 food:=free[1+seed%cardinality(free)];
 else body1:=q||body1[1:cardinality(body1)-1];end if;
 end loop;
 elsif g=17 then
 while cnt<length(moves) loop
 seed:=(seed*48271)%2147483647;pattern:=pattern||(seed%4)::text;
 required:=required+length(pattern)*(array[735,590,455,362])[l+1]+245;
 if substr(moves,cnt+1,length(pattern))<>pattern then exit;end if;
 cnt:=cnt+length(pattern);score:=score+1;required:=required+680;
 end loop;
 end if;
 if required>elapsed*1000+275 then raise exception 'invalid timing';end if;
 return score;
end;$$;
create function pc_circle.guard32() returns trigger language plpgsql security definer set search_path='' as $$
declare k jsonb:=coalesce(new.data->'arcade24','{}');prev jsonb;key text;
begin
 if tg_op='INSERT' then prev:='{}';else prev:=coalesce(old.data->'arcade24','{}');end if;
 if exists(select 1 from pc_circle.active32 where player=new.user_id) or tg_op='INSERT' then
 if coalesce((prev->>'coins')::int,0)<>coalesce((k->>'coins')::int,0) or not (coalesce(prev->'owned','[]') @> coalesce(k->'owned','[]') and coalesce(k->'owned','[]') @> coalesce(prev->'owned','[]')) then raise exception 'use wallet';end if;
 foreach key in array array['wins','passes','spent','today'] loop
 if not (coalesce(prev->'extra30'->key,'[]') @> coalesce(k->'extra30'->key,'[]') and coalesce(k->'extra30'->key,'[]') @> coalesce(prev->'extra30'->key,'[]')) then raise exception 'use wallet';end if;
 end loop;
 if coalesce(prev#>>'{extra30,day}','')<>coalesce(k#>>'{extra30,day}','') or coalesce(prev#>>'{extra30,gold}','false')<>coalesce(k#>>'{extra30,gold}','false') or coalesce(prev#>>'{extra30,season}','false')<>coalesce(k#>>'{extra30,season}','false') then raise exception 'use wallet';end if;
 end if;
 return new;
end;$$;
create trigger protect_coins32 before insert or update on public.pioneer_data for each row when(current_user in ('authenticated','anon')) execute function pc_circle.guard32();
create function public.pc_play32(op text,args jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();v uuid;k jsonb;peer jsonb;extra jsonb;rev bigint;res jsonb:='{}';ids int[]:='{}';t int;id1 int;total int:=0;discount numeric:=1;
 r pc_circle.sessions32;source1 pc_circle.sessions32;e pc_circle.events32;
 wall timestamp:=clock_timestamp() at time zone 'America/New_York';d date:=wall::date;w int:=floor(extract(epoch from (wall-timestamp '1970-01-05 18:00'))/604800);
 slots1 int[];day1 date;g int;l int;points int;ratio numeric;target int;elapsed numeric;bonus int:=0;award int:=0;speed int:=0;idx int;best jsonb;arr jsonb;otherbonus int:=0;before1 jsonb;
begin
 if u is null or op is null then raise exception 'login required';end if;
 if op='inbox' then
 delete from pc_circle.events32 where u in(sender,recipient) and expiry<=now() and kind in('share','meet');
 return jsonb_build_object('items',coalesce((select jsonb_agg(j order by stamp desc) from (
 select z.sent stamp,jsonb_build_object('id',z.id,'kind',z.kind,'incoming',z.recipient=u,'code',m.code,'name',m.label,'status',z.status,'day',z.day,'sent',z.sent,'expires',z.expiry,'item',z.item,'note',z.note,'game',s.g,'level',s.l,'score',s.score,'result',z.replyscore,
 'slots',case when z.kind='share' then z.slots when z.kind='meet' and z.status='accepted' then z.matchslots end) j
 from pc_circle.events32 z join pc_circle.members m on m.id=case when z.sender=u then z.recipient else z.sender end left join pc_circle.sessions32 s on s.id=z.ref
 where u in(z.sender,z.recipient) and pc_circle.friends(u,m.id) and (z.expiry is null or z.expiry>now() or z.status='done') order by z.sent desc limit 60) q),'[]'),
 'kindness',exists(select 1 from pc_circle.events32 where sender=u and kind='gift'),
 'rival',exists(select 1 from pc_circle.sessions32 where player=u and finalized is not null and reply is not null) or exists(select 1 from pc_circle.events32 where sender=u and kind='challenge' and status='done'));
 end if;
 if op in ('accept','decline','revoke','joinGame') then
 select * into e from pc_circle.events32 where id=(args->>'event')::uuid and u in(sender,recipient) and expiry>now() for update;
 if not found then raise exception 'expired';end if;
 v:=case when e.sender=u then e.recipient else e.sender end;
 elsif op in ('share','meet','challenge','gift') then
 select id into v from pc_circle.members where code=args->>'code' and enabled;
 if v is null or v=u then raise exception 'invalid recipient';end if;
 if (select count(*) from pc_circle.events32 where sender=u and sent>now()-interval '24 hours')>=100 then raise exception 'daily limit';end if;
 elsif op='finish' then
 select * into r from pc_circle.sessions32 where id=(args->>'token')::uuid and player=u and finalized is null and started>now()-interval '3 hours' for update;
 if not found then raise exception 'invalid session';end if;
 if r.reply is not null then
 select * into e from pc_circle.events32 where id=r.reply and recipient=u and status='playing' and expiry>now() for update;
 if found then v:=e.sender;end if;end if;
 elsif op not in ('buy','bundle','start','enable') then raise exception 'unknown operation';
 end if;
 if v is not null then
 perform 1 from pc_circle.links where a=least(u,v) and b=greatest(u,v) for key share;
 if not pc_circle.friends(u,v) then raise exception 'friends only';end if;
 end if;
 if op in ('accept','meet','share') then
 select array_agg(distinct value::int order by value::int) into slots1 from jsonb_array_elements_text(args->'slots');
 if slots1 is null or slots1[1]<0 or slots1[cardinality(slots1)]>47 then raise exception 'slots';end if;
 if op='accept' then
 if e.kind<>'meet' or e.recipient<>u or e.status<>'pending' then raise exception 'invite only';end if;
 update pc_circle.events32 set status='accepted',matchslots=array(select unnest(e.slots) intersect select unnest(slots1) order by 1),slots=null where id=e.id;return '{"ok":true}';
 end if;
 day1:=(args->>'day')::date;
 if day1 is null or day1<d or day1>d+730 then raise exception 'date';end if;
 insert into pc_circle.events32(sender,recipient,kind,day,slots,expiry) values(u,v,op,day1,slots1,(day1+1)::timestamp at time zone 'America/New_York');
 return '{"ok":true}';
 elsif op='revoke' and e.sender=u and e.kind in ('meet','share') or op='decline' and e.recipient=u and e.status='pending' then
 delete from pc_circle.events32 where id=e.id;return '{"ok":true}';
 elsif op='challenge' then
 select * into source1 from pc_circle.sessions32 where id=(args->>'token')::uuid and player=u and g in(17,18) and finalized>now()-interval '24 hours' and reply is null and score is not null;
 if not found then raise exception 'no verified result';end if;
 insert into pc_circle.events32(sender,recipient,ref,kind,expiry) values(u,v,source1.id,op,now()+interval '48 hours');return '{"ok":true}';
 end if;
 perform 1 from public.pioneer_data where user_id in (u,v) order by user_id for update;
 select coalesce(data->'arcade24','{}'),revision into k,rev from public.pioneer_data where user_id=u;
 if not found then raise exception 'sync first';end if;
 if op='enable' then insert into pc_circle.active32 values(u) on conflict do nothing;return '{"ok":true}';end if;
 if op in ('buy','bundle','gift','start','joinGame') and rev is distinct from (args->>'rev')::bigint then raise exception 'sync required';end if;
 if v is not null then
 select coalesce(data->'arcade24','{}') into peer from public.pioneer_data where user_id=v;
 if not found then raise exception 'recipient account unavailable';end if;end if;
 insert into pc_circle.active32 values(u) on conflict do nothing;
 extra:=coalesce(k->'extra30','{}');
 if op in ('start','joinGame') then
 if op='joinGame' then
 if e.kind<>'challenge' or e.status<>'pending' or e.recipient<>u then raise exception 'challenge only';end if;
 select * into source1 from pc_circle.sessions32 where id=e.ref;
 g:=source1.g;l:=source1.l;
 update pc_circle.events32 set status='playing' where id=e.id;
 else g:=(args->>'game')::int;l:=(args->>'level')::int;end if;
 if g is null or g not in(0,1,2,3,5,6,7,8,10,11,12,13,15,16,17,18,19,21,22) or l not between 0 and 3 then raise exception 'unknown game';end if;
 if exists(select 1 from pc_circle.sessions32 where player=u and started>clock_timestamp()-interval '750 milliseconds') then raise exception 'too soon';end if;
 update pc_circle.sessions32 set finalized=clock_timestamp(),score=null where player=u and finalized is null;
 insert into pc_circle.sessions32(player,g,l,seed,reply) values(u,g,l,coalesce(source1.seed,1+floor(random()*2147483645)::bigint),e.id) returning * into r;
 return jsonb_build_object('token',r.id,'seed',r.seed,'game',g,'level',l);
 elsif op in ('gift','buy','bundle') then
 if op='bundle' then
 select array_agg(j) into ids from unnest(pc_circle.stock32(w,true)) j where not coalesce(k->'owned','[]') @> jsonb_build_array(j);
 if coalesce(cardinality(ids),0)<2 then raise exception 'already owned';end if;
 else
 id1:=(args->>'item')::int;
 if id1 is null or not id1=any(pc_circle.stock32(w,false)) or coalesce(case when op='gift' then peer else k end->'owned','[]') @> jsonb_build_array(id1) then raise exception 'not available';end if;
 ids:=array[id1];end if;
 if op<>'gift' then
 if op='buy' and args->>'coupon' is not null then
 if not coalesce(extra->'passes','[]') ? (args->>'coupon') or coalesce(extra->'spent','[]') ? (args->>'coupon') then raise exception 'no discount';end if;
 extra:=extra||jsonb_build_object('spent',coalesce(extra->'spent','[]')||jsonb_build_array(args->>'coupon'));
 k:=k||jsonb_build_object('extra30',extra);discount:=0.5;
 elsif (select coalesce(sum((ev->>'h')::numeric),0) from public.pioneer_data p cross join lateral jsonb_array_elements(p.data->'events') ev where p.user_id=u and ev->>'date'=d::text and ev->>'status'='completed')>=5 then discount:=0.75;
 end if;end if;
 foreach t in array ids loop total:=total+round(pc_circle.price32(t,w)*discount);end loop;
 if op='bundle' then total:=round(total*0.85);end if;
 if total is distinct from (args->>'price')::int or total<=0 then raise exception 'price changed';end if;
 if 15=any(ids) then ids:=ids||20;end if;
 if op='gift' then
 insert into pc_circle.events32(sender,recipient,kind,item,note) values(u,v,'gift',id1,left(trim(args->>'note'),80));
 perform pc_circle.store32(v,pc_circle.post32(peer,0,ids,'received'));ids:='{}';
 end if;
 k:=pc_circle.post32(k,-total,ids,op||'-'||coalesce(id1,0));return pc_circle.store32(u,k);
 elsif op='finish' then
 g:=r.g;l:=r.l;points:=(args->>'score')::int;elapsed:=extract(epoch from clock_timestamp()-r.started);
 if points is null or points<0 or points>least(100000,elapsed*140+100) or (points>0 and elapsed<0.5) then raise exception 'score';end if;
 if g in(17,18) and points<>pc_circle.replay32(g,r.seed,args->>'moves',elapsed,l) then raise exception 'mismatch';end if;
 if g=10 and points not in (0,100) or g=19 and points>1 or g=12 and points>5 or g=22 and points>elapsed or g=21 and points>elapsed*5+1 or g=13 and points>elapsed*20+1 or g=6 and points>200 or g=15 and points>(l+2)^2 then raise exception 'invalid score';end if;
 target:=('[[16,22,30,42],[45,65,82,95],[48,72,90,100],[30,45,60,80],null,[55,75,95,110],[85,120,155,185],[40,60,80,100],[75,86,95,100],null,null,[30,45,60,75],[2,3,4,5],[10,16,24,32],null,[2,4,7,10],[3,4,5,6],[3,4,5,6],[4,6,8,11],[1,1,1,1],null,[5,7,10,13],[1,2,3,4]][j]'::jsonb->g->>l)::int;
 ratio:=points::numeric/coalesce(target,100);
 total:=case when g=10 then points else round((array[25,40,60,80])[l+1]*case when ratio<0.5 then 0 when ratio<0.75 then 0.25 when ratio<1 then 0.5 when ratio<1.5 then 1 when ratio<2 then 1.25 else 1.5 end) end;
 if g=19 and l>=2 and points=1 and elapsed<=(case when l=3 then 110 else 90 end) and args->>'speed'='20' then speed:=20;end if;
 if g<>10 and ratio>=1 then
 arr:=case when extra->>'day'=d::text then coalesce(extra->'today','[]') else '[]' end;
 if not arr @> jsonb_build_array(g) then
 arr:=arr||jsonb_build_array(g);bonus:=case jsonb_array_length(arr) when 3 then 50 when 5 then 50 when 10 then 100 else 0 end;
 extra:=extra||jsonb_build_object('today',arr,'day',d,'season',coalesce((extra->>'season')::boolean,false) or d between '2026-12-28' and '2027-01-31');
 if not coalesce(extra->'wins','[]') @> jsonb_build_array(g) then extra:=extra||jsonb_build_object('wins',coalesce(extra->'wins','[]')||jsonb_build_array(g));end if;
 end if;end if;
 idx:=case when l=3 then 105+g else (array[0,21,6,9,63,18,24,87,30,33,66,69,72,75,78,51,81,84,90,93,96,99,102])[1+g]+l end;
 best:=coalesce(k->'scores','[]');while jsonb_array_length(best)<=idx loop best:=best||'[0]'::jsonb;end loop;
 best:=jsonb_set(best,array[idx::text],to_jsonb(greatest(points,(best->>idx)::int)));
 k:=k||jsonb_build_object('extra30',extra,'scores',best,'rounds',coalesce((k->>'rounds')::int,0)+1);
 k:=pc_circle.post32(k,total+speed,'{}','game-'||g);
 if bonus>0 then k:=pc_circle.post32(k,bonus,'{}','milestone');end if;
 update pc_circle.sessions32 set finalized=clock_timestamp(),score=points where id=r.id;
 if v is not null then
 select * into source1 from pc_circle.sessions32 where id=e.ref;
 if source1.score>=points then
 res:=pc_circle.win32(v,peer,case when source1.score=points then 25 else 50 end);perform pc_circle.store32(v,res->'wallet');end if;
 if points>=source1.score then res:=pc_circle.win32(u,k,case when source1.score=points then 25 else 50 end);k:=res->'wallet';award:=(res->>'bonus')::int;end if;
 update pc_circle.events32 set replyscore=points,status='done' where id=e.id;
 end if;
 return pc_circle.store32(u,k)||jsonb_build_object('award',award,'pay',total,'speed',speed,'milestone',bonus);
 end if;
 raise exception 'unknown action';
end;$$;
revoke execute on all functions in schema pc_circle from public,authenticated,anon;
revoke all on function public.pc_play32(text,jsonb) from public,anon;
grant execute on function public.pc_play32(text,jsonb) to authenticated;