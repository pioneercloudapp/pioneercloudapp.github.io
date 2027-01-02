alter table pc_circle.sessions32 add column verified40 boolean not null default false;
create function pc_circle.replay40(g int,l int,seed bigint,moves text,elapsed numeric) returns int language plpgsql set search_path='' as $$
declare
 v jsonb; steps jsonb; n int:=0; score int:=0; prior int:=0; points int; t float8; u float8; b float8; q float8; r float8; nexttime float8:=0;
 wx float8:=20; width float8:=60; x float8; w float8; delta float8; overlap1 float8; cut float8;
begin
 if moves is null or length(moves)>80000 then raise exception 'moves';end if;
 steps:=coalesce(nullif(moves,'')::jsonb,'[]');
 if jsonb_typeof(steps)<>'array' or jsonb_array_length(steps)>4000 then raise exception 'replay';end if;
 for v in select value from jsonb_array_elements(steps) loop
 if g=6 then
 if n>=18 or score=200 or jsonb_array_length(v)<>2 then raise exception 'throws';end if;
 x:=(v->>0)::float8;u:=(v->>1)::float8;
 if x is null or u is null then raise exception 'aim';end if;
 r:=sqrt(x*x+u*u);
 points:=(array[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5])[1+floor((atan2(u,x)+pi()*2.55)*10/pi())::int%20];
 points:=case when r<=6 then 50 when r<15 then 25 when r>120 then 0 when r>=111 then 2*points when r between 65 and 75 then 3*points else points end;
 if n%3=0 then prior:=score;end if;
 n:=n+1;score:=score+points;
 if score>200 then score:=prior;n:=n+(3-n%3)%3;end if;
 if elapsed<n*.4 then raise exception 'timing';end if;
 elsif g=11 then
 t:=(v->>0)::float8;u:=(v->>1)::float8;b:=(v->>2)::float8;
 if t is null or u is null or b is null or t<nexttime or t>30 or abs(u)>152.26 or b not between -707 and -563.49 then raise exception 'trajectory';end if;
 nexttime:=t+1.25;
 if b*b>=336600 then
 q:=(-b+sqrt(b*b-336600))/850;
 if t+q<=30 and abs(u*q-sin((t+q)*(array[0,.8,.98,1.12])[l+1])*(array[0,43,60,72])[l+1])<31-l*3 then score:=score+15;end if;
 end if;
 elsif g=21 then
 x:=(v#>>'{}')::float8;
 w:=least(66,greatest(15,(40+width*.23)*(array[.82,.96,1.08,.7,.91,1.1,.63,.88,1.15,.54,.82,1.18])[l*3+1+((seed*48271+(score::bigint+1)*69623)%2147483647%3)::int]));
 if x is null or x<-.0001 or x+w>100.0001 then raise exception 'floor';end if;
 delta:=x+w/2-wx-width/2;overlap1:=least(x+w,wx+width)-greatest(x,wx);
 if overlap1<=0 then raise exception 'miss';end if;
 if abs(delta)<5-l then x:=greatest(0,least(100-w,wx+(width-w)/2));cut:=0;
 else cut:=greatest(0,w-overlap1-13+2*l)*.45;end if;
 wx:=x+case when delta<0 then cut else 0 end;width:=w-cut;score:=score+1;
 if score*.21>elapsed+.21 then raise exception 'timing';end if;
 else raise exception 'game';end if;
 end loop;
 return score;
end;$$;
revoke all on function pc_circle.replay40(int,int,bigint,text,numeric) from public,anon,authenticated;
create table pc_game_private.calendar40(day date primary key, answer text not null);
create table pc_game_private.guests40(day date, token uuid, guesses text[] not null default '{}',primary key(day,token));
revoke all on pc_game_private.calendar40,pc_game_private.guests40 from public,anon,authenticated;
alter table pc_game_private.calendar40 enable row level security;
alter table pc_game_private.guests40 enable row level security;
create function pc_game_private.answer40(d date) returns text language plpgsql set search_path='' as $$
declare a text;
begin
 select answer into a from pc_game_private.calendar40 where day=d;
 if found then return a;end if;
 insert into pc_game_private.calendar40(day,answer)
 select d,c from unnest(string_to_array('TAPIR AURAS NINJA SALSA LUMEN SONAR HUMOR AROMA RUGBY LEGAL CABLE PUMAS BOXER TACOS PIZZA OASIS ULTRA FICUS VAPOR FINAL VILLA MICRO VALOR RADAR CONGA RUMOR PIXEL TENOR RURAL METAL IDEAS IDEAL FAVOR CORAL HONOR VITAL PASTA BONUS',' ')) c
 where not exists(select 1 from (select answer from pc_game_private.calendar40 where day<d order by day desc limit 24) h where h.answer=c)
 order by random() limit 1 on conflict(day) do nothing;
 select answer into strict a from pc_game_private.calendar40 where day=d;
 return a;
end;$$;
revoke all on function pc_game_private.answer40(date) from public,anon,authenticated;
create function public.pc_guest40(token40 uuid,day40 date,word40 text,attempt40 int) returns jsonb language plpgsql security definer set search_path='' as $$
declare a text; r text[]; marks int[]:=array[1,1,1,1,1]; letters text; i int; j int; done boolean;
begin
 if token40 is null or day40 is distinct from (now() at time zone 'America/New_York')::date or attempt40 is null or attempt40 not between 0 and 5 or word40 is null or (word40<>'-----' and not exists(select from pc_game_private.words29 where word40=any(allowed))) then raise exception 'invalid';end if;
 insert into pc_game_private.guests40(day,token) values(day40,token40) on conflict do nothing;
 select guesses into r from pc_game_private.guests40 where token=token40 and day=day40 for update;
 a:=pc_game_private.answer40(day40);
 if cardinality(r)=attempt40 and not a=any(r) then
 update pc_game_private.guests40 set guesses=array_append(r,word40) where token=token40 and day=day40;
 elsif cardinality(r)<>attempt40+1 or r[attempt40+1]<>word40 then raise exception 'attempt';end if;
 letters:=a;
 for i in 1..5 loop if substr(word40,i,1)=substr(a,i,1) then marks[i]:=3;letters:=overlay(letters placing '_' from i for 1);end if;end loop;
 for i in 1..5 loop j:=strpos(letters,substr(word40,i,1));if marks[i]=1 and j>0 then marks[i]:=2;letters:=overlay(letters placing '_' from j for 1);end if;end loop;
 return jsonb_build_object('marks',marks,'answer',case when word40=a or attempt40=5 then a end);
end;$$;
revoke all on function public.pc_guest40(uuid,date,text,int) from public;
grant execute on function public.pc_guest40(uuid,date,text,int) to anon,authenticated;
CREATE OR REPLACE FUNCTION public.pc_guess29(p_guess text, p_lang integer, p_day date, p_try integer, p_rev bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 uid uuid:=auth.uid(); today date:=(now() at time zone 'America/New_York')::date;
 r pc_game_private.rounds29; k jsonb; daystate jsonb; rev bigint; old jsonb; answerbank text[]; secret text; word text;
 i int; j int; grade int[]; lefts text; paid int:=0; wallet jsonb; hist jsonb; results jsonb; initial_count int; pos int;
begin
 if uid is null or p_day is distinct from today or coalesce(p_lang,-1) not in (0,1) or p_try is null or p_guess is null or length(p_guess)<>5 then raise exception 'invalid attempt'; end if;
 select revision,coalesce(data->'arcade24','{}'::jsonb) into rev,k from public.pioneer_data where user_id=uid for update;
 if not found or rev is distinct from p_rev then raise exception 'sync required';end if;
 old:=k->'daily249';
 if k->'wordDays248' ? today::text or (old->>'date'=today::text and old->>'done'='true') then raise exception 'finished';end if;
 if p_guess<>'-----' and not exists(select 1 from pc_game_private.words29 where lang=p_lang and p_guess=any(allowed)) then raise exception 'invalid word';end if;
 select * into r from pc_game_private.rounds29 where player=uid and played=today for update;
 if not found then
  select bank into answerbank from pc_game_private.words29 where lang=p_lang;
  secret:=pc_game_private.answer40(today);
  if old->>'date'=today::text and jsonb_array_length(old->'rows')>0 then
    secret:=answerbank[1+((today-date '1970-01-01')%cardinality(answerbank))];
  end if;
  insert into pc_game_private.rounds29(player,played,lang,answer,guesses) values(uid,today,p_lang,secret,case when old->>'date'=today::text then coalesce(old->'rows','[]') else '[]' end) returning * into r;
 end if;
 initial_count:=jsonb_array_length(r.guesses);
 if r.finished or r.lang<>p_lang or p_try<>initial_count or initial_count>=6 then raise exception 'already played';end if;
 r.guesses:=r.guesses||jsonb_build_array(p_guess);
 for pos in jsonb_array_length(r.marks)..initial_count loop
  word:=r.guesses->>pos; grade:=array[1,1,1,1,1];lefts:=r.answer;
  for i in 1..5 loop if substr(word,i,1)=substr(r.answer,i,1) then grade[i]:=3;lefts:=overlay(lefts placing '_' from i for 1);end if;end loop;
  for i in 1..5 loop j:=strpos(lefts,substr(word,i,1));if grade[i]=1 and j>0 then grade[i]:=2;lefts:=overlay(lefts placing '_' from j for 1);end if;end loop;
  r.marks:=r.marks||jsonb_build_array(grade);
 end loop;
 r.finished:=p_guess=r.answer or initial_count=5;
 if p_guess=r.answer then paid:=case when initial_count=0 then 800 when initial_count<=2 then 300 else 200 end;end if;
 update pc_game_private.rounds29 set guesses=r.guesses,marks=r.marks,finished=r.finished where player=uid and played=today;
 daystate:=jsonb_build_object('lang',p_lang,'date',today,'rows',r.guesses,'marks',r.marks,'done',r.finished,'paid',paid,'answer',case when r.finished then r.answer end);
 k:=k||jsonb_build_object('daily249',daystate);
 if r.finished then
  wallet:=coalesce(k->'extra30','{}');
  if paid=800 then wallet:=wallet||jsonb_build_object('gold',true,'passes',coalesce(wallet->'passes','[]')||jsonb_build_array(today));end if;
  hist:=coalesce(k->'tx253','[]')||jsonb_build_array(jsonb_build_object('id','word-'||today,'ids','[]'::jsonb,'amount',paid,'at',floor(extract(epoch from now())*1000)));
  if jsonb_array_length(hist)>128 then hist:=hist-0;end if;
  results:=coalesce(k->'scores','[]');
  while jsonb_array_length(results)<68 loop results:=results||'0'::jsonb;end loop;
  results:=jsonb_set(results,'{67}',to_jsonb(greatest(coalesce((results->>67)::int,0),paid)));
  k:=k||jsonb_build_object('extra30',wallet,'coins',coalesce((k->>'coins')::int,0)+paid,'tx253',hist,'rounds',coalesce((k->>'rounds')::int,0)+1,'scores',results,'wordDays248',jsonb_build_array(today,today));
 end if;
 update public.pioneer_data set data=jsonb_set(data,'{arcade24}',k),revision=rev+1,updated_at=now() where user_id=uid;
 return jsonb_build_object('revision',rev+1,'kit',k);
end;$function$
;
CREATE OR REPLACE FUNCTION pc_circle.stock32(w integer, pack boolean)
 RETURNS integer[]
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare ids int[];j int;z int;
begin
 if w=2973 then return case when pack then array[35,33,25,28,36] else array[21,24,25,26,27,28,29,30,32,33,34,35,36,37,40,41,42,43,44,45] end;end if;
 ids:=array[16+(w+1)%4,12-w%2,2+5*(w%2),(array[0,1,4,10])[1+w%4]];
 if pack then return case when w>2973 then ids||array[36+mod(w-2973,4)] else ids end;end if;
 if w=2972 then return array[0,8,13,1,4,2,5,9,12,17,21,22];end if;
 ids:=ids||22;
 if w>2972 and w%2=1 then ids:=ids||23;end if;
 for j in 0..7 loop z:=4*(j/2)+(w*2+j%2)%4;if z not in(11,12) and not z=any(ids) then ids:=ids||z;end if;end loop;
 foreach z in array array[3,5,9,14,15,8,10,1,2,6,7,12,13,0,4] loop if not z=any(ids) then ids:=ids||z;end if;end loop;
 return ids[1:12]||array[36+mod(w-2973,4),36+mod(w-2972,4),40,41,44,45];
end;$function$
;
CREATE OR REPLACE FUNCTION pc_circle.price32(i integer, w integer)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select (array[325,425,650,825,475,800,400,750,375,850,350,1100,1100,400,900,1050,1800,1650,1550,1700,0,1500,1200,875,1500,750,700,375,400,425,475,800,850,1100,1200,1750,550,650,500,600,875,450,525,575,925,625])[i+1]*case when w=2973 and i=21 then 2 else 1 end
$function$
;

alter table pc_circle.events32 add column claimed40 timestamptz;
CREATE OR REPLACE FUNCTION public.pc_play32(op text, args jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 u uuid:=auth.uid();v uuid;k jsonb;peer jsonb;extra jsonb;rev bigint;res jsonb:='{}';ids int[]:='{}';t int;id1 int;total int:=0;discount numeric:=1;
 r pc_circle.sessions32;source1 pc_circle.sessions32;e pc_circle.events32;
 wall timestamp:=clock_timestamp() at time zone 'America/New_York';d date:=wall::date;w int:=floor(extract(epoch from (wall-timestamp '1970-01-05 18:00'))/604800);
 slots1 int[];day1 date;g int;l int;points int;ratio numeric;target int;elapsed numeric;bonus int:=0;award int:=0;speed int:=0;idx int;best jsonb;arr jsonb;otherbonus int:=0;before1 jsonb;
begin
 if u is null or op is null then raise exception 'login required';end if;
 if op='claim' then
 update pc_circle.events32 set claimed40=clock_timestamp()
 where id=(args->>'event')::uuid and recipient=u and kind='gift' and claimed40 is null and pc_circle.friends(u,sender)
 returning * into e;
 if not found then raise exception 'not claimable';end if;
 return jsonb_build_object('item',e.item,'ok',true);
 end if;
 if op='inbox' then
 delete from pc_circle.events32 where u in(sender,recipient) and expiry<=now() and kind in('share','meet');
 return jsonb_build_object('items',coalesce((select jsonb_agg(j order by stamp desc) from (
 select z.sent stamp,jsonb_build_object('id',z.id,'kind',z.kind,'incoming',z.recipient=u,'code',m.code,'name',m.label,'status',z.status,'day',z.day,'sent',z.sent,'expires',z.expiry,'claimed',z.claimed40 is not null,'item',z.item,'note',z.note,'game',s.g,'level',s.l,'score',s.score,'result',z.replyscore,
 'slots',case when z.kind='share' then z.slots when z.kind='meet' and z.status='accepted' then z.matchslots end) j
 from pc_circle.events32 z join pc_circle.members m on m.id=case when z.sender=u then z.recipient else z.sender end left join pc_circle.sessions32 s on s.id=z.ref
 where u in(z.sender,z.recipient) and pc_circle.friends(u,m.id) and (z.expiry is null or z.expiry>now() or z.status='done') order by (z.kind='gift' and z.recipient=u and z.claimed40 is null) desc,z.sent desc limit 100) q),'[]'),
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
 elsif op='revoke' and e.sender=u and e.kind in ('meet','share') or op='decline' and e.kind in ('meet','challenge') and e.recipient=u and e.status='pending' then
 delete from pc_circle.events32 where id=e.id;return '{"ok":true}';
 elsif op='challenge' then
 select * into source1 from pc_circle.sessions32 where id=(args->>'token')::uuid and player=u and (sessions32.g in(17,18) or (sessions32.g in(6,11,21) and verified40)) and finalized>now()-interval '24 hours' and reply is null and score>0;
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
 if g in(6,11,21) and coalesce(args->>'version','')<>'40' then raise exception 'update required';end if;
 update pc_circle.events32 set status='playing' where id=e.id;
 else g:=(args->>'game')::int;l:=(args->>'level')::int;end if;
 if g is null or g not in(0,1,2,3,5,6,7,8,10,11,12,13,15,16,17,18,19,21,22) or l is null or l not between 0 and 3 then raise exception 'unknown game';end if;
 if exists(select 1 from pc_circle.sessions32 where player=u and started>clock_timestamp()-interval '750 milliseconds') then raise exception 'too soon';end if;
 update pc_circle.sessions32 set finalized=clock_timestamp(),score=null where player=u and finalized is null;
 insert into pc_circle.sessions32(player,g,l,verified40,seed,reply,grid36) values(u,g,l,coalesce(args->>'version','')='40',coalesce(source1.seed,1+floor(random()*2147483645)::bigint),e.id,case when g=18 then coalesce(source1.grid36,case when args->>'edition'='36' then 11 else 14 end) else 14 end) returning * into r;
 return jsonb_build_object('token',r.id,'seed',r.seed,'grid36',r.grid36,'game',g,'level',l);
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
 if r.verified40 and g in(6,11,21) then
 if points is distinct from pc_circle.replay40(g,l,r.seed,args->>'moves',elapsed) then raise exception 'mismatch';end if;
 elsif g=18 and r.grid36=11 then
 if points<>pc_circle.snake36(g,r.seed,args->>'moves',elapsed,l) then raise exception 'mismatch';end if;
 elsif g in(17,18) and points<>pc_circle.replay32(g,r.seed,args->>'moves',elapsed,l) then raise exception 'mismatch';end if;
 if g=10 and points not in (0,100) or g=19 and points>1 or g=12 and points>5 or g=22 and points>elapsed or g=21 and points>elapsed*5+1 or g=13 and points>elapsed*20+1 or g=6 and points>200 or g=15 and points>(l+2)^2 then raise exception 'invalid score';end if;
 target:=('[[16,22,30,42],[45,65,82,95],[48,72,90,100],[30,45,60,80],null,[55,75,95,110],[85,120,155,185],[40,60,80,100],[75,86,95,100],null,null,[30,45,60,75],[2,3,4,5],[10,16,24,32],null,[2,4,7,10],[3,4,5,6],[3,4,5,6],[4,6,8,11],[1,1,1,1],null,[5,7,10,13],[1,2,3,4]]'::jsonb->g->>l)::int;
 ratio:=points::numeric/coalesce(target,100);
 total:=case when g=10 then points else round((array[25,40,60,80])[l+1]*case when ratio<0.5 then 0 when ratio<0.75 then 0.25 when ratio<1 then 0.5 when ratio<1.5 then 1 when ratio<2 then 1.25 else 1.5 end) end;
 if g<>10 and (points>0 or (args->>'attempt'='true' and elapsed>=2 and (g<>18 or length(args->>'moves')>=2))) then total:=greatest(total,20);end if;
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
 k:=pc_circle.post32(k,total+speed,'{}',case when g=10 then 'random' else 'game-'||g end);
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
end;$function$
;