const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
require('child_process').execFileSync('npm',['install','--ignore-scripts','--no-save','playwright@1.56.1','@electric-sql/pglite@0.3.14'])
 const {PGlite}=require('@electric-sql/pglite')
 const db=new PGlite()
 const auth=i=>'aaaabbbb-0000-4000-8000-00000000000'+i
 const as=async i=>db.exec("set app.uid='"+auth(i)+"'")
 const exec=async(sql)=>{try{await db.exec(sql)}catch(e){throw Error(e.message+' at '+e.position+' '+(e.where||'')+' '+sql.slice(+e.position-60,+e.position+60))}}
 await exec("create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$ select current_setting('app.uid')::uuid $$;create table public.pioneer_data(user_id uuid primary key,data jsonb,revision bigint,updated_at timestamptz);")
 for(let i of [1,2,3])await exec("insert into auth.users values('"+auth(i)+"');insert into public.pioneer_data values('"+auth(i)+"','"+JSON.stringify({events:[{secret:'private'}],prefs:{avatar:{skin:'#eec099',nickname248:'private',reward244:4,hair:'Long'}},arcade24:{coins:9000,owned:[21],wear:[21],extra30:{wins:[13]}}})+"',1,now());")
 await exec(fs.readFileSync('circle32.sql','utf8'))
 await exec("CREATE OR REPLACE FUNCTION pc_circle.discoveries38(v uuid)\nreturns jsonb language sql stable security invoker set search_path='' as $$\nselect jsonb_build_object(\n 'mysteries',array(select i from generate_series(0,11) as n(i)\n where (data->'drops212') @> jsonb_build_array(i) or\n (data->'discovery23') @> jsonb_build_array(jsonb_build_object('id',i)) order by i),\n 'games',array(select i from unnest(array[13,18,19,20,21,22,23,24,25]) as n(i)\n where case i when 20 then (e->'parkLegacy'='true'::jsonb or e->'wins' @> '[20]'::jsonb)\n when 23 then e->'gold'='true'::jsonb when 24 then e->'wins' @> '[18,15,12,5,2,7,8,11,17,22,1,6,19,16,0,3,21,13]'::jsonb\n when 25 then e->'season'='true'::jsonb else e->'wins' @> jsonb_build_array(i) end order by i))\nfrom (select data,data#>'{arcade24,extra30}' e from public.pioneer_data where user_id=v and pc_circle.friends(auth.uid(),v)) t\n$$;\nrevoke all on function pc_circle.discoveries38(uuid) from public,anon,authenticated;\nCREATE OR REPLACE FUNCTION public.pc_circle32(op text, args jsonb DEFAULT '{}'::jsonb)\n RETURNS jsonb\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\ndeclare u uuid:=auth.uid();v uuid;me pc_circle.members;other pc_circle.members;link pc_circle.links;nm text:=trim(args->>'name');a1 uuid;b1 uuid;lim int;reply jsonb;day1 date:=(now() at time zone 'America/New_York')::date;\nbegin\n if u is null then raise exception 'sign in';end if;\n if op='join' then\n if nm is null or char_length(nm) not between 1 and 30 or nm ~ '[[:cntrl:]]' then raise exception 'name required';end if;\n insert into pc_circle.members(id,label) values(u,nm) on conflict(id) do update set enabled=true,label=excluded.label;\n end if;\n select * into me from pc_circle.members where id=u;\n if not found or not me.enabled then return jsonb_build_object('enabled',false);end if;\n if op='leave' then\n update pc_circle.members set enabled=false,requests=false,profile='{}',badge=null,flag=null where id=u;\n delete from pc_circle.links where u in(a,b);\n return jsonb_build_object('enabled',false);\n elsif op='update' then\n if nm is null or char_length(nm) not between 1 and 30 or nm ~ '[[:cntrl:]]' then raise exception 'name required';end if;\n update pc_circle.members set label=nm,requests=coalesce((args->>'requests')::boolean,false),flag=case when args->>'flag' in ('sun','moon','strawberry','cherry','heart') then args->>'flag' end,\n badge=case when (args->>'badge')::int in (13,18,19,21,22) and exists(select 1 from public.pioneer_data where user_id=u and (data#>'{arcade24,extra30,wins}') @> jsonb_build_array((args->>'badge')::int)) then (args->>'badge')::int end where id=u returning * into me;\n elsif op not in ('join','list') then\n if op='request' then\n insert into pc_circle.throttle values(u,day1,1) on conflict(uid,day) do update set cnt=pc_circle.throttle.cnt+1 returning cnt into lim;\n if lim>30 then return '{\"limited\":true}';end if;end if;\n select * into other from pc_circle.members where code=upper(trim(args->>'code'));\n v:=other.id;\n if v is null or u=v then return '{\"unavailable\":true}';end if;\n a1:=least(u,v);b1:=greatest(u,v);\n perform 1 from pc_circle.members where id in(a1,b1) order by id for update;\n if op='block' then\n insert into pc_circle.blocks values(u,v) on conflict do nothing;delete from pc_circle.links where a=a1 and b=b1;\n elsif op='unblock' then delete from pc_circle.blocks where owner_id=u and peer=v;\n else\n if not other.enabled or exists(select 1 from pc_circle.blocks where (owner_id,peer) in ((u,v),(v,u))) then return '{\"unavailable\":true}';end if;\n select * into link from pc_circle.links where a=a1 and b=b1;\n case op\n when 'request' then\n if not other.requests or link.a is not null then return '{\"unavailable\":true}';end if;\n insert into pc_circle.links(a,b,sender,status) values(a1,b1,u,'pending');\n when 'accept' then update pc_circle.links set status='friends' where a=a1 and b=b1 and sender=v and status='pending';\n when 'cancel' then delete from pc_circle.links where a=a1 and b=b1 and sender=u and status='pending';\n when 'decline' then delete from pc_circle.links where a=a1 and b=b1 and sender=v and status='pending';\n when 'remove' then delete from pc_circle.links where a=a1 and b=b1 and status='friends';\n when 'profile' then\n if not pc_circle.friends(u,v) then return '{\"unavailable\":true}';end if;\n return jsonb_build_object('code',other.code,'name',other.label,'badge',other.badge,'flag',other.flag,'look',pc_circle.look32(v),'collection',pc_circle.discoveries38(v));\n else raise exception 'unknown';end case;\n end if;end if;\n return jsonb_build_object('enabled',true,'code',me.code,'name',me.label,'flag',me.flag,'badge',me.badge,'requests',me.requests,\n 'links',coalesce((select jsonb_agg(jsonb_build_object('name',m.label,'code',m.code,'status',case when l.status='friends' then 'friends' when l.sender=u then 'sent' else 'received' end,'at',l.created) order by l.created desc) from pc_circle.links l join pc_circle.members m on m.id=case when l.a=u then l.b else l.a end where u in(l.a,l.b) and m.enabled),'[]'),\n 'blocked',coalesce((select jsonb_agg(m.code) from pc_circle.blocks b join pc_circle.members m on m.id=b.peer where b.owner_id=u),'[]'));\nend;$function$\n;\nrevoke execute on function public.pc_circle32(text,jsonb) from public,anon;\ngrant execute on function public.pc_circle32(text,jsonb) to authenticated;\nCREATE OR REPLACE FUNCTION pc_circle.look32(u uuid)\n RETURNS jsonb\n LANGUAGE sql\n STABLE\n SET search_path TO ''\nAS $function$\n select jsonb_build_object('avatar',coalesce((select jsonb_object_agg(key,value) from jsonb_each(coalesce(data#>'{prefs,avatar}','{}')) where key=any(array['skin','hairColor','hair','look','eyes','brows','hat','glasses','bow','earrings','headphones','facial','clothing','shirt','bg','shape30','mark30','blush30','lights30','mood30','chain30','pin','freckles','scarf','dotTint31','hatTint','pinTint','bowTint','framesTint','tieTint','scarfTint','phonesTint','shade37','tone37','ears38']) and jsonb_typeof(value) in ('string','boolean') and (value#>>'{}') ~ '^[a-zA-Z#0-9 -]{1,40}$'),'{}')||coalesce((select jsonb_object_agg(key,value) from jsonb_each(coalesce(data#>'{prefs,avatar}','{}')) where key in ('mask37','crown37','cape37') and jsonb_typeof(value)='number' and (value='0'::jsonb or ((data#>'{arcade24,owned}') @> jsonb_build_array(value) and (value#>>'{}') in ('16','17','18','19','35')))),'{}'),\n 'wear',coalesce((select jsonb_agg(x) from jsonb_array_elements(coalesce(data#>'{arcade24,wear}','[]')) x where jsonb_typeof(x)='number' and ((x#>>'{}') not in ('36','37','38','39') or data#>>'{prefs,socialBanner37}'='true') and (data#>'{arcade24,owned}') @> jsonb_build_array(x)),'[]')) from public.pioneer_data where user_id=u\n$function$\n;\nrevoke execute on function pc_circle.look32(uuid) from public,anon,authenticated;")
 await exec("alter table public.pioneer_data enable row level security;create policy own on public.pioneer_data for all to authenticated using (user_id=auth.uid()) with check(user_id=auth.uid());grant usage on schema public,auth to authenticated;grant select,update on public.pioneer_data to authenticated;update public.pioneer_data set data=data||'{\"discovery23\":[{\"id\":2,\"act\":4,\"date\":\"2026-12-29\",\"story\":\"private\"}],\"drops212\":[7],\"city\":\"private\",\"calendar\":\"private\"}';set role authenticated")
 await as(1)
 assert.equal((await db.query("select count(*)::int n from public.pioneer_data")).rows[0].n,1)
 assert.equal((await db.query("update public.pioneer_data set revision=77 where user_id='"+auth(2)+"' returning user_id")).rows.length,0)
 await assert.rejects(db.query("select pc_circle.discoveries38('"+auth(2)+"')"))
 await exec("reset role;set role anon");await assert.rejects(db.query('select * from public.pioneer_data'));await assert.rejects(db.query("select public.pc_circle32('list','{}')"));await exec('reset role')
 
 const rpc=async(i,op,args={},name='pc_circle32')=>{await as(i);try{return (await db.query('select public.'+name+'($1,$2::jsonb) as answer',[op,args])).rows[0].answer}catch(e){throw Error(op+': '+e.message+' '+e.where)}}
 await exec('set role authenticated')
 let a=await rpc(1,'join',{name:'A'}),z=await rpc(2,'join',{name:'A'}),third=await rpc(3,'join',{name:'C'})
 assert.ok(a.code!==z.code)
 let to={code:z.code},from={code:a.code}
 await rpc(1,'request',to);await rpc(1,'accept',to)
 assert.ok((await rpc(1,'profile',to)).unavailable)
 await rpc(2,'accept',from)
 assert.ok((await rpc(1,'profile',to)).look.wear.includes(21))
 for(let [u,who] of [[1,to],[2,from]]){
 let view=await rpc(u,'profile',who)
 assert.deepEqual(view.collection,{mysteries:[2,7],games:[13]})
 assert.ok(!/private|calendar|events|location|story|discovery23|date|city|coins|points/.test(JSON.stringify(view)))}
 console.log('Owner-only reads, bilateral catalog IDs and pending/anonymous restrictions passed')
 assert.ok(!/private|reward244|coins|events/.test(JSON.stringify(await rpc(1,'profile',to))))
 assert.ok((await rpc(3,'profile',to)).unavailable)
 await rpc(2,'block',from);assert.ok((await rpc(1,'profile',to)).unavailable)
 await rpc(2,'unblock',from);await rpc(2,'update',{requests:false,name:'D'})
 assert.ok((await rpc(1,'request',to)).unavailable)
 await rpc(2,'update',{requests:true,name:'Alicia'})
 assert.equal((await rpc(2,'list')).code,z.code)
 await rpc(1,'request',to);await rpc(2,'accept',from)
 await assert.rejects(db.query('select * from pc_circle.members'))
 console.log('Circle permissions passed')
 await exec("reset role;grant usage on schema public,auth to authenticated;grant select,update on public.pioneer_data to authenticated;")
 await exec(fs.readFileSync('play32.sql','utf8'))
 await exec("begin;alter table pc_circle.sessions32 drop column grid36;drop function pc_circle.snake36(int,bigint,text,numeric,int);"+fs.readFileSync('circle32.sql','utf8').split('create function public.pc_circle32')[1].split('revoke all on function public.pc_circle32')[0].replace(/^/,'create or replace function public.pc_circle32').replace("'strawberry','cherry'","'rainbow'"))
 await exec("alter table pc_circle.sessions32 add column grid36 smallint not null default 14 check(grid36 in (11,14));\ncreate function pc_circle.snake36(g int,seed bigint,moves text,elapsed numeric,l int) returns int language plpgsql immutable set search_path='' as $$\ndeclare body1 int[]:=array[58,57,56,55];food int:=62;dir int:=1;q int;score int:=0;t int;i int;d int;free int[];pattern text:='';cnt int:=0;required numeric:=0;\nbegin\n if moves is null or length(moves)>8192 or moves ~ '[^0123]' then raise exception 'replay';end if;\n if g=18 then\n for i in 1..length(moves) loop\n d:=substr(moves,i,1)::int;\n if (dir+2)%4=d then raise exception 'direction';end if;\n if i>1 then required:=required+greatest(85,(array[275,225,185,150])[l+1]-score*5);end if;\n dir:=d;q:=body1[1]+(array[-11,1,11,-1])[d+1];\n if q<0 or q>=121 or abs(q%11-body1[1]%11)>1 or q=any(body1[1:cardinality(body1)-1]) then exit;end if;\n if q=food then\n score:=score+1;body1:=q||body1;seed:=(seed*48271)%2147483647;\n select array_agg(j order by j) into free from generate_series(0,120) j where not j=any(body1);\n food:=free[1+seed%cardinality(free)];\n else body1:=q||body1[1:cardinality(body1)-1];end if;\n end loop;\n end if;\n if required>elapsed*1000+275 then raise exception 'invalid timing';end if;\n return score;\nend;$$;\nrevoke all on function pc_circle.snake36(int,bigint,text,numeric,int) from public,anon,authenticated;\ncreate or replace function public.pc_play32(op text,args jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$\ndeclare\n u uuid:=auth.uid();v uuid;k jsonb;peer jsonb;extra jsonb;rev bigint;res jsonb:='{}';ids int[]:='{}';t int;id1 int;total int:=0;discount numeric:=1;\n r pc_circle.sessions32;source1 pc_circle.sessions32;e pc_circle.events32;\n wall timestamp:=clock_timestamp() at time zone 'America/New_York';d date:=wall::date;w int:=floor(extract(epoch from (wall-timestamp '1970-01-05 18:00'))/604800);\n slots1 int[];day1 date;g int;l int;points int;ratio numeric;target int;elapsed numeric;bonus int:=0;award int:=0;speed int:=0;idx int;best jsonb;arr jsonb;otherbonus int:=0;before1 jsonb;\nbegin\n if u is null or op is null then raise exception 'login required';end if;\n if op='inbox' then\n delete from pc_circle.events32 where u in(sender,recipient) and expiry<=now() and kind in('share','meet');\n return jsonb_build_object('items',coalesce((select jsonb_agg(j order by stamp desc) from (\n select z.sent stamp,jsonb_build_object('id',z.id,'kind',z.kind,'incoming',z.recipient=u,'code',m.code,'name',m.label,'status',z.status,'day',z.day,'sent',z.sent,'expires',z.expiry,'item',z.item,'note',z.note,'game',s.g,'level',s.l,'score',s.score,'result',z.replyscore,\n 'slots',case when z.kind='share' then z.slots when z.kind='meet' and z.status='accepted' then z.matchslots end) j\n from pc_circle.events32 z join pc_circle.members m on m.id=case when z.sender=u then z.recipient else z.sender end left join pc_circle.sessions32 s on s.id=z.ref\n where u in(z.sender,z.recipient) and pc_circle.friends(u,m.id) and (z.expiry is null or z.expiry>now() or z.status='done') order by z.sent desc limit 60) q),'[]'),\n 'kindness',exists(select 1 from pc_circle.events32 where sender=u and kind='gift'),\n 'rival',exists(select 1 from pc_circle.sessions32 where player=u and finalized is not null and reply is not null) or exists(select 1 from pc_circle.events32 where sender=u and kind='challenge' and status='done'));\n end if;\n if op in ('accept','decline','revoke','joinGame') then\n select * into e from pc_circle.events32 where id=(args->>'event')::uuid and u in(sender,recipient) and expiry>now() for update;\n if not found then raise exception 'expired';end if;\n v:=case when e.sender=u then e.recipient else e.sender end;\n elsif op in ('share','meet','challenge','gift') then\n select id into v from pc_circle.members where code=args->>'code' and enabled;\n if v is null or v=u then raise exception 'invalid recipient';end if;\n if (select count(*) from pc_circle.events32 where sender=u and sent>now()-interval '24 hours')>=100 then raise exception 'daily limit';end if;\n elsif op='finish' then\n select * into r from pc_circle.sessions32 where id=(args->>'token')::uuid and player=u and finalized is null and started>now()-interval '3 hours' for update;\n if not found then raise exception 'invalid session';end if;\n if r.reply is not null then\n select * into e from pc_circle.events32 where id=r.reply and recipient=u and status='playing' and expiry>now() for update;\n if found then v:=e.sender;end if;end if;\n elsif op not in ('buy','bundle','start','enable') then raise exception 'unknown operation';\n end if;\n if v is not null then\n perform 1 from pc_circle.links where a=least(u,v) and b=greatest(u,v) for key share;\n if not pc_circle.friends(u,v) then raise exception 'friends only';end if;\n end if;\n if op in ('accept','meet','share') then\n select array_agg(distinct value::int order by value::int) into slots1 from jsonb_array_elements_text(args->'slots');\n if slots1 is null or slots1[1]<0 or slots1[cardinality(slots1)]>47 then raise exception 'slots';end if;\n if op='accept' then\n if e.kind<>'meet' or e.recipient<>u or e.status<>'pending' then raise exception 'invite only';end if;\n update pc_circle.events32 set status='accepted',matchslots=array(select unnest(e.slots) intersect select unnest(slots1) order by 1),slots=null where id=e.id;return '{\"ok\":true}';\n end if;\n day1:=(args->>'day')::date;\n if day1 is null or day1<d or day1>d+730 then raise exception 'date';end if;\n insert into pc_circle.events32(sender,recipient,kind,day,slots,expiry) values(u,v,op,day1,slots1,(day1+1)::timestamp at time zone 'America/New_York');\n return '{\"ok\":true}';\n elsif op='revoke' and e.sender=u and e.kind in ('meet','share') or op='decline' and e.recipient=u and e.status='pending' then\n delete from pc_circle.events32 where id=e.id;return '{\"ok\":true}';\n elsif op='challenge' then\n select * into source1 from pc_circle.sessions32 where id=(args->>'token')::uuid and player=u and sessions32.g in(17,18) and finalized>now()-interval '24 hours' and reply is null and score>0;\n if not found then raise exception 'no verified result';end if;\n insert into pc_circle.events32(sender,recipient,ref,kind,expiry) values(u,v,source1.id,op,now()+interval '48 hours');return '{\"ok\":true}';\n end if;\n perform 1 from public.pioneer_data where user_id in (u,v) order by user_id for update;\n select coalesce(data->'arcade24','{}'),revision into k,rev from public.pioneer_data where user_id=u;\n if not found then raise exception 'sync first';end if;\n if op='enable' then insert into pc_circle.active32 values(u) on conflict do nothing;return '{\"ok\":true}';end if;\n if op in ('buy','bundle','gift','start','joinGame') and rev is distinct from (args->>'rev')::bigint then raise exception 'sync required';end if;\n if v is not null then\n select coalesce(data->'arcade24','{}') into peer from public.pioneer_data where user_id=v;\n if not found then raise exception 'recipient account unavailable';end if;end if;\n insert into pc_circle.active32 values(u) on conflict do nothing;\n extra:=coalesce(k->'extra30','{}');\n if op in ('start','joinGame') then\n if op='joinGame' then\n if e.kind<>'challenge' or e.status<>'pending' or e.recipient<>u then raise exception 'challenge only';end if;\n select * into source1 from pc_circle.sessions32 where id=e.ref;\n g:=source1.g;l:=source1.l;\n update pc_circle.events32 set status='playing' where id=e.id;\n else g:=(args->>'game')::int;l:=(args->>'level')::int;end if;\n if g is null or g not in(0,1,2,3,5,6,7,8,10,11,12,13,15,16,17,18,19,21,22) or l is null or l not between 0 and 3 then raise exception 'unknown game';end if;\n if exists(select 1 from pc_circle.sessions32 where player=u and started>clock_timestamp()-interval '750 milliseconds') then raise exception 'too soon';end if;\n update pc_circle.sessions32 set finalized=clock_timestamp(),score=null where player=u and finalized is null;\n insert into pc_circle.sessions32(player,g,l,seed,reply,grid36) values(u,g,l,coalesce(source1.seed,1+floor(random()*2147483645)::bigint),e.id,case when g=18 then coalesce(source1.grid36,case when args->>'edition'='36' then 11 else 14 end) else 14 end) returning * into r;\n return jsonb_build_object('token',r.id,'seed',r.seed,'grid36',r.grid36,'game',g,'level',l);\n elsif op in ('gift','buy','bundle') then\n if op='bundle' then\n select array_agg(j) into ids from unnest(pc_circle.stock32(w,true)) j where not coalesce(k->'owned','[]') @> jsonb_build_array(j);\n if coalesce(cardinality(ids),0)<2 then raise exception 'already owned';end if;\n else\n id1:=(args->>'item')::int;\n if id1 is null or not id1=any(pc_circle.stock32(w,false)) or coalesce(case when op='gift' then peer else k end->'owned','[]') @> jsonb_build_array(id1) then raise exception 'not available';end if;\n ids:=array[id1];end if;\n if op<>'gift' then\n if op='buy' and args->>'coupon' is not null then\n if not coalesce(extra->'passes','[]') ? (args->>'coupon') or coalesce(extra->'spent','[]') ? (args->>'coupon') then raise exception 'no discount';end if;\n extra:=extra||jsonb_build_object('spent',coalesce(extra->'spent','[]')||jsonb_build_array(args->>'coupon'));\n k:=k||jsonb_build_object('extra30',extra);discount:=0.5;\n elsif (select coalesce(sum((ev->>'h')::numeric),0) from public.pioneer_data p cross join lateral jsonb_array_elements(p.data->'events') ev where p.user_id=u and ev->>'date'=d::text and ev->>'status'='completed')>=5 then discount:=0.75;\n end if;end if;\n foreach t in array ids loop total:=total+round(pc_circle.price32(t,w)*discount);end loop;\n if op='bundle' then total:=round(total*0.85);end if;\n if total is distinct from (args->>'price')::int or total<=0 then raise exception 'price changed';end if;\n if 15=any(ids) then ids:=ids||20;end if;\n if op='gift' then\n insert into pc_circle.events32(sender,recipient,kind,item,note) values(u,v,'gift',id1,left(trim(args->>'note'),80));\n perform pc_circle.store32(v,pc_circle.post32(peer,0,ids,'received'));ids:='{}';\n end if;\n k:=pc_circle.post32(k,-total,ids,op||'-'||coalesce(id1,0));return pc_circle.store32(u,k);\n elsif op='finish' then\n g:=r.g;l:=r.l;points:=(args->>'score')::int;elapsed:=extract(epoch from clock_timestamp()-r.started);\n if points is null or points<0 or points>least(100000,elapsed*140+100) or (points>0 and elapsed<0.5) then raise exception 'score';end if;\n if g=18 and r.grid36=11 then\n if points<>pc_circle.snake36(g,r.seed,args->>'moves',elapsed,l) then raise exception 'mismatch';end if;\n elsif g in(17,18) and points<>pc_circle.replay32(g,r.seed,args->>'moves',elapsed,l) then raise exception 'mismatch';end if;\n if g=10 and points not in (0,100) or g=19 and points>1 or g=12 and points>5 or g=22 and points>elapsed or g=21 and points>elapsed*5+1 or g=13 and points>elapsed*20+1 or g=6 and points>200 or g=15 and points>(l+2)^2 then raise exception 'invalid score';end if;\n target:=('[[16,22,30,42],[45,65,82,95],[48,72,90,100],[30,45,60,80],null,[55,75,95,110],[85,120,155,185],[40,60,80,100],[75,86,95,100],null,null,[30,45,60,75],[2,3,4,5],[10,16,24,32],null,[2,4,7,10],[3,4,5,6],[3,4,5,6],[4,6,8,11],[1,1,1,1],null,[5,7,10,13],[1,2,3,4]]'::jsonb->g->>l)::int;\n ratio:=points::numeric/coalesce(target,100);\n total:=case when g=10 then points else round((array[25,40,60,80])[l+1]*case when ratio<0.5 then 0 when ratio<0.75 then 0.25 when ratio<1 then 0.5 when ratio<1.5 then 1 when ratio<2 then 1.25 else 1.5 end) end;\n if g<>10 and (points>0 or (args->>'attempt'='true' and elapsed>=2 and (g<>18 or length(args->>'moves')>=2))) then total:=greatest(total,20);end if;\n if g=19 and l>=2 and points=1 and elapsed<=(case when l=3 then 110 else 90 end) and args->>'speed'='20' then speed:=20;end if;\n if g<>10 and ratio>=1 then\n arr:=case when extra->>'day'=d::text then coalesce(extra->'today','[]') else '[]' end;\n if not arr @> jsonb_build_array(g) then\n arr:=arr||jsonb_build_array(g);bonus:=case jsonb_array_length(arr) when 3 then 50 when 5 then 50 when 10 then 100 else 0 end;\n extra:=extra||jsonb_build_object('today',arr,'day',d,'season',coalesce((extra->>'season')::boolean,false) or d between '2026-12-28' and '2027-01-31');\n if not coalesce(extra->'wins','[]') @> jsonb_build_array(g) then extra:=extra||jsonb_build_object('wins',coalesce(extra->'wins','[]')||jsonb_build_array(g));end if;\n end if;end if;\n idx:=case when l=3 then 105+g else (array[0,21,6,9,63,18,24,87,30,33,66,69,72,75,78,51,81,84,90,93,96,99,102])[1+g]+l end;\n best:=coalesce(k->'scores','[]');while jsonb_array_length(best)<=idx loop best:=best||'[0]'::jsonb;end loop;\n best:=jsonb_set(best,array[idx::text],to_jsonb(greatest(points,(best->>idx)::int)));\n k:=k||jsonb_build_object('extra30',extra,'scores',best,'rounds',coalesce((k->>'rounds')::int,0)+1);\n k:=pc_circle.post32(k,total+speed,'{}',case when g=10 then 'random' else 'game-'||g end);\n if bonus>0 then k:=pc_circle.post32(k,bonus,'{}','milestone');end if;\n update pc_circle.sessions32 set finalized=clock_timestamp(),score=points where id=r.id;\n if v is not null then\n select * into source1 from pc_circle.sessions32 where id=e.ref;\n if source1.score>=points then\n res:=pc_circle.win32(v,peer,case when source1.score=points then 25 else 50 end);perform pc_circle.store32(v,res->'wallet');end if;\n if points>=source1.score then res:=pc_circle.win32(u,k,case when source1.score=points then 25 else 50 end);k:=res->'wallet';award:=(res->>'bonus')::int;end if;\n update pc_circle.events32 set replyscore=points,status='done' where id=e.id;\n end if;\n return pc_circle.store32(u,k)||jsonb_build_object('award',award,'pay',total,'speed',speed,'milestone',bonus);\n end if;\n raise exception 'unknown action';\nend;$$;\n\ndo $swap$\ndeclare src text:=pg_get_functiondef('public.pc_circle32(text,jsonb)'::regprocedure);\nbegin\nif position('''rainbow'',''heart''' in src)=0 then raise exception 'unexpected profile definition'; end if;\nexecute replace(src,'''rainbow'',''heart''','''strawberry'',''cherry'',''heart''');\nend $swap$;")
 await exec('commit')
 await exec("CREATE OR REPLACE FUNCTION pc_circle.stock32(w integer, pack boolean)\n RETURNS integer[]\n LANGUAGE plpgsql\n IMMUTABLE\n SET search_path TO ''\nAS $function$\ndeclare ids int[];j int;z int;\nbegin\n if w=2973 then return case when pack then array[35,33,25,28] else array[21,24,25,26,27,28,29,30,32,33,34,35,36,37,40,41] end;end if;\n ids:=array[16+(w+1)%4,12-w%2,2+5*(w%2),(array[0,1,4,10])[1+w%4]];\n if pack then return ids;end if;\n if w=2972 then return array[0,8,13,1,4,2,5,9,12,17,21,22];end if;\n ids:=ids||22;\n if w>2972 and w%2=1 then ids:=ids||23;end if;\n for j in 0..7 loop z:=4*(j/2)+(w*2+j%2)%4;if z not in(11,12) and not z=any(ids) then ids:=ids||z;end if;end loop;\n foreach z in array array[3,5,9,14,15,8,10,1,2,6,7,12,13,0,4] loop if not z=any(ids) then ids:=ids||z;end if;end loop;\n return ids[1:12]||array[36+mod(w-2973,4),36+mod(w-2972,4),40,41];\nend;$function$\n;\nCREATE OR REPLACE FUNCTION pc_circle.price32(i integer, w integer)\n RETURNS integer\n LANGUAGE sql\n IMMUTABLE\n SET search_path TO ''\nAS $function$\n select (array[325,425,650,825,475,800,400,750,375,850,350,1100,1100,400,900,1050,1800,1650,1550,1700,0,1500,1200,875,1500,750,700,375,400,425,475,800,850,1100,1200,1750,550,650,500,600,875,450])[i+1]*case when w=2973 and i=21 then 2 else 1 end\n$function$\n;\nCREATE OR REPLACE FUNCTION pc_circle.look32(u uuid)\n RETURNS jsonb\n LANGUAGE sql\n STABLE\n SET search_path TO ''\nAS $function$\n select jsonb_build_object('avatar',coalesce((select jsonb_object_agg(key,value) from jsonb_each(coalesce(data#>'{prefs,avatar}','{}')) where key=any(array['skin','hairColor','hair','look','eyes','brows','hat','glasses','bow','earrings','headphones','facial','clothing','shirt','bg','shape30','mark30','blush30','lights30','mood30','chain30','pin','freckles','scarf','dotTint31','hatTint','pinTint','bowTint','framesTint','tieTint','scarfTint','phonesTint','shade37','tone37']) and jsonb_typeof(value) in ('string','boolean') and (value#>>'{}') ~ '^[a-zA-Z#0-9 -]{1,40}$'),'{}')||coalesce((select jsonb_object_agg(key,value) from jsonb_each(coalesce(data#>'{prefs,avatar}','{}')) where key in ('mask37','crown37','cape37') and jsonb_typeof(value)='number' and (value='0'::jsonb or ((data#>'{arcade24,owned}') @> jsonb_build_array(value) and (value#>>'{}') in ('16','17','18','19','35')))),'{}'),\n 'wear',coalesce((select jsonb_agg(x) from jsonb_array_elements(coalesce(data#>'{arcade24,wear}','[]')) x where jsonb_typeof(x)='number' and ((x#>>'{}') not in ('36','37','38','39') or data#>>'{prefs,socialBanner37}'='true') and (data#>'{arcade24,owned}') @> jsonb_build_array(x)),'[]')) from public.pioneer_data where user_id=u\n$function$\n;")
 await exec("CREATE OR REPLACE FUNCTION pc_circle.discoveries38(v uuid)\nreturns jsonb language sql stable security invoker set search_path='' as $$\nselect jsonb_build_object(\n 'mysteries',array(select i from generate_series(0,11) as n(i)\n where (data->'drops212') @> jsonb_build_array(i) or\n (data->'discovery23') @> jsonb_build_array(jsonb_build_object('id',i)) order by i),\n 'games',array(select i from unnest(array[13,18,19,20,21,22,23,24,25]) as n(i)\n where case i when 20 then (e->'parkLegacy'='true'::jsonb or e->'wins' @> '[20]'::jsonb)\n when 23 then e->'gold'='true'::jsonb when 24 then e->'wins' @> '[18,15,12,5,2,7,8,11,17,22,1,6,19,16,0,3,21,13]'::jsonb\n when 25 then e->'season'='true'::jsonb else e->'wins' @> jsonb_build_array(i) end order by i))\nfrom (select data,data#>'{arcade24,extra30}' e from public.pioneer_data where user_id=v and pc_circle.friends(auth.uid(),v)) t\n$$;\nrevoke all on function pc_circle.discoveries38(uuid) from public,anon,authenticated;\nCREATE OR REPLACE FUNCTION public.pc_circle32(op text, args jsonb DEFAULT '{}'::jsonb)\n RETURNS jsonb\n LANGUAGE plpgsql\n SECURITY DEFINER\n SET search_path TO ''\nAS $function$\ndeclare u uuid:=auth.uid();v uuid;me pc_circle.members;other pc_circle.members;link pc_circle.links;nm text:=trim(args->>'name');a1 uuid;b1 uuid;lim int;reply jsonb;day1 date:=(now() at time zone 'America/New_York')::date;\nbegin\n if u is null then raise exception 'sign in';end if;\n if op='join' then\n if nm is null or char_length(nm) not between 1 and 30 or nm ~ '[[:cntrl:]]' then raise exception 'name required';end if;\n insert into pc_circle.members(id,label) values(u,nm) on conflict(id) do update set enabled=true,label=excluded.label;\n end if;\n select * into me from pc_circle.members where id=u;\n if not found or not me.enabled then return jsonb_build_object('enabled',false);end if;\n if op='leave' then\n update pc_circle.members set enabled=false,requests=false,profile='{}',badge=null,flag=null where id=u;\n delete from pc_circle.links where u in(a,b);\n return jsonb_build_object('enabled',false);\n elsif op='update' then\n if nm is null or char_length(nm) not between 1 and 30 or nm ~ '[[:cntrl:]]' then raise exception 'name required';end if;\n update pc_circle.members set label=nm,requests=coalesce((args->>'requests')::boolean,false),flag=case when args->>'flag' in ('sun','moon','strawberry','cherry','heart') then args->>'flag' end,\n badge=case when (args->>'badge')::int in (13,18,19,21,22) and exists(select 1 from public.pioneer_data where user_id=u and (data#>'{arcade24,extra30,wins}') @> jsonb_build_array((args->>'badge')::int)) then (args->>'badge')::int end where id=u returning * into me;\n elsif op not in ('join','list') then\n if op='request' then\n insert into pc_circle.throttle values(u,day1,1) on conflict(uid,day) do update set cnt=pc_circle.throttle.cnt+1 returning cnt into lim;\n if lim>30 then return '{\"limited\":true}';end if;end if;\n select * into other from pc_circle.members where code=upper(trim(args->>'code'));\n v:=other.id;\n if v is null or u=v then return '{\"unavailable\":true}';end if;\n a1:=least(u,v);b1:=greatest(u,v);\n perform 1 from pc_circle.members where id in(a1,b1) order by id for update;\n if op='block' then\n insert into pc_circle.blocks values(u,v) on conflict do nothing;delete from pc_circle.links where a=a1 and b=b1;\n elsif op='unblock' then delete from pc_circle.blocks where owner_id=u and peer=v;\n else\n if not other.enabled or exists(select 1 from pc_circle.blocks where (owner_id,peer) in ((u,v),(v,u))) then return '{\"unavailable\":true}';end if;\n select * into link from pc_circle.links where a=a1 and b=b1;\n case op\n when 'request' then\n if not other.requests or link.a is not null then return '{\"unavailable\":true}';end if;\n insert into pc_circle.links(a,b,sender,status) values(a1,b1,u,'pending');\n when 'accept' then update pc_circle.links set status='friends' where a=a1 and b=b1 and sender=v and status='pending';\n when 'cancel' then delete from pc_circle.links where a=a1 and b=b1 and sender=u and status='pending';\n when 'decline' then delete from pc_circle.links where a=a1 and b=b1 and sender=v and status='pending';\n when 'remove' then delete from pc_circle.links where a=a1 and b=b1 and status='friends';\n when 'profile' then\n if not pc_circle.friends(u,v) then return '{\"unavailable\":true}';end if;\n return jsonb_build_object('code',other.code,'name',other.label,'badge',other.badge,'flag',other.flag,'look',pc_circle.look32(v),'collection',pc_circle.discoveries38(v));\n else raise exception 'unknown';end case;\n end if;end if;\n return jsonb_build_object('enabled',true,'code',me.code,'name',me.label,'flag',me.flag,'badge',me.badge,'requests',me.requests,\n 'links',coalesce((select jsonb_agg(jsonb_build_object('name',m.label,'code',m.code,'status',case when l.status='friends' then 'friends' when l.sender=u then 'sent' else 'received' end,'at',l.created) order by l.created desc) from pc_circle.links l join pc_circle.members m on m.id=case when l.a=u then l.b else l.a end where u in(l.a,l.b) and m.enabled),'[]'),\n 'blocked',coalesce((select jsonb_agg(m.code) from pc_circle.blocks b join pc_circle.members m on m.id=b.peer where b.owner_id=u),'[]'));\nend;$function$\n;\nrevoke execute on function public.pc_circle32(text,jsonb) from public,anon;\ngrant execute on function public.pc_circle32(text,jsonb) to authenticated;\nCREATE OR REPLACE FUNCTION pc_circle.look32(u uuid)\n RETURNS jsonb\n LANGUAGE sql\n STABLE\n SET search_path TO ''\nAS $function$\n select jsonb_build_object('avatar',coalesce((select jsonb_object_agg(key,value) from jsonb_each(coalesce(data#>'{prefs,avatar}','{}')) where key=any(array['skin','hairColor','hair','look','eyes','brows','hat','glasses','bow','earrings','headphones','facial','clothing','shirt','bg','shape30','mark30','blush30','lights30','mood30','chain30','pin','freckles','scarf','dotTint31','hatTint','pinTint','bowTint','framesTint','tieTint','scarfTint','phonesTint','shade37','tone37','ears38']) and jsonb_typeof(value) in ('string','boolean') and (value#>>'{}') ~ '^[a-zA-Z#0-9 -]{1,40}$'),'{}')||coalesce((select jsonb_object_agg(key,value) from jsonb_each(coalesce(data#>'{prefs,avatar}','{}')) where key in ('mask37','crown37','cape37') and jsonb_typeof(value)='number' and (value='0'::jsonb or ((data#>'{arcade24,owned}') @> jsonb_build_array(value) and (value#>>'{}') in ('16','17','18','19','35')))),'{}'),\n 'wear',coalesce((select jsonb_agg(x) from jsonb_array_elements(coalesce(data#>'{arcade24,wear}','[]')) x where jsonb_typeof(x)='number' and ((x#>>'{}') not in ('36','37','38','39') or data#>>'{prefs,socialBanner37}'='true') and (data#>'{arcade24,owned}') @> jsonb_build_array(x)),'[]')) from public.pioneer_data where user_id=u\n$function$\n;\nrevoke execute on function pc_circle.look32(uuid) from public,anon,authenticated;")
 await exec("CREATE OR REPLACE FUNCTION pc_circle.stock32(w integer, pack boolean)\n RETURNS integer[]\n LANGUAGE plpgsql\n IMMUTABLE\n SET search_path TO ''\nAS $function$\ndeclare ids int[];j int;z int;\nbegin\n if w=2973 then return case when pack then array[35,33,25,28,36] else array[21,24,25,26,27,28,29,30,32,33,34,35,36,37,40,41] end;end if;\n ids:=array[16+(w+1)%4,12-w%2,2+5*(w%2),(array[0,1,4,10])[1+w%4]];\n if pack then return case when w>2973 then ids||array[36+mod(w-2973,4)] else ids end;end if;\n if w=2972 then return array[0,8,13,1,4,2,5,9,12,17,21,22];end if;\n ids:=ids||22;\n if w>2972 and w%2=1 then ids:=ids||23;end if;\n for j in 0..7 loop z:=4*(j/2)+(w*2+j%2)%4;if z not in(11,12) and not z=any(ids) then ids:=ids||z;end if;end loop;\n foreach z in array array[3,5,9,14,15,8,10,1,2,6,7,12,13,0,4] loop if not z=any(ids) then ids:=ids||z;end if;end loop;\n return ids[1:12]||array[36+mod(w-2973,4),36+mod(w-2972,4),40,41];\nend;$function$\n")
 assert.deepEqual((await db.query('select pc_circle.stock32(2973,true) as ids')).rows[0].ids,[35,33,25,28,36])
 await exec("create schema pc_game_private;\ncreate table pc_game_private.words29(lang int,bank text[],allowed text[]);\ninsert into pc_game_private.words29 values(0,array['TESTS'],array['TESTS','CLOUD']),(1,array['NUBES'],array['NUBES','CIELO']);\ncreate table pc_game_private.rounds29(player uuid,played date,lang integer,answer text,guesses jsonb,marks jsonb default '[]',finished boolean default false,primary key(player,played));")
 await exec(fs.readFileSync('boutique40.sql','utf8'));await exec("CREATE OR REPLACE FUNCTION pc_circle.look32(u uuid)\n RETURNS jsonb\n LANGUAGE sql\n STABLE\n SET search_path TO ''\nAS $function$\n select jsonb_build_object('avatar',coalesce((select jsonb_object_agg(key,value) from jsonb_each(coalesce(data#>'{prefs,avatar}','{}')) where key=any(array['skin','hairColor','hair','look','eyes','brows','hat','glasses','bow','earrings','headphones','facial','clothing','shirt','bg','shape30','mark30','blush30','lights30','mood30','chain30','pin','freckles','scarf','dotTint31','hatTint','pinTint','bowTint','framesTint','tieTint','scarfTint','phonesTint','shade37','tone37','ears38','body41','lower41','shoes41','sets41','pant41','shoe41']) and jsonb_typeof(value) in ('string','boolean') and (value#>>'{}') ~ '^[a-zA-Z#0-9 -]{1,40}$'),'{}')||coalesce((select jsonb_object_agg(key,value) from jsonb_each(coalesce(data#>'{prefs,avatar}','{}')) where key in ('mask37','crown37','cape37') and jsonb_typeof(value)='number' and (value='0'::jsonb or ((data#>'{arcade24,owned}') @> jsonb_build_array(value) and (value#>>'{}') in ('16','17','18','19','35')))),'{}'),\n 'wear',coalesce((select jsonb_agg(x) from jsonb_array_elements(coalesce(data#>'{arcade24,wear}','[]')) x where jsonb_typeof(x)='number' and ((x#>>'{}') not in ('36','37','38','39') or data#>>'{prefs,socialBanner37}'='true') and (data#>'{arcade24,owned}') @> jsonb_build_array(x)),'[]')) from public.pioneer_data where user_id=u\n$function$\n;\nCREATE OR REPLACE FUNCTION pc_circle.price32(i integer, w integer)\n RETURNS integer\n LANGUAGE sql\n IMMUTABLE\n SET search_path TO ''\nAS $function$\n select (array[325,425,650,825,475,800,400,750,375,850,350,1100,1100,400,900,1050,1800,1650,1550,1700,0,1500,1200,875,1500,750,700,375,400,425,475,800,850,1100,1200,1750,550,650,500,600,875,450,525,575,925,625,825,775,575,1075,1150])[i+1]*case when w=2973 and i=21 then 2 else 1 end\n$function$\n;\nCREATE OR REPLACE FUNCTION pc_circle.stock32(w integer, pack boolean)\n RETURNS integer[]\n LANGUAGE plpgsql\n IMMUTABLE\n SET search_path TO ''\nAS $function$\ndeclare ids int[];j int;z int;\nbegin\n if w=2973 then return case when pack then array[35,33,25,28,36] else array[21,24,25,26,27,28,29,30,32,33,34,35,36,37,40,41,42,43,44,45] end;end if;\n ids:=array[16+(w+1)%4,12-w%2,2+5*(w%2),(array[0,1,4,10])[1+w%4]];\n if pack then return case when w>2973 then ids||array[36+mod(w-2973,4)] else ids end;end if;\n if w=2972 then return array[0,8,13,1,4,2,5,9,12,17,21,22];end if;\n ids:=ids||22;\n if w>2972 and w%2=1 then ids:=ids||23;end if;\n for j in 0..7 loop z:=4*(j/2)+(w*2+j%2)%4;if z not in(11,12) and not z=any(ids) then ids:=ids||z;end if;end loop;\n foreach z in array array[3,5,9,14,15,8,10,1,2,6,7,12,13,0,4] loop if not z=any(ids) then ids:=ids||z;end if;end loop;\n return ids[1:12]||array[36+mod(w-2973,4),36+mod(w-2972,4),(array[40,44,49,50])[1+w%4],(array[41,45,42,43])[1+w%4],case when w%2=0 then 46 else 47 end,48];\nend;$function$\n;")
 await exec("begin; update public.pioneer_data set data=jsonb_set(jsonb_set(data,'{arcade24,owned}','[21,35,36]'),'{arcade24,wear}','[21,36]') where user_id='"+auth(1)+"'")
 assert.deepEqual((await rpc(2,'profile',from)).look.wear,[21])
 await exec("update public.pioneer_data set data=jsonb_set(jsonb_set(data,'{prefs,socialBanner37}','true'),'{prefs,avatar,crown37}','35') where user_id='"+auth(1)+"'")
 await exec("update public.pioneer_data set data=jsonb_set(data,'{prefs,avatar}',(data#>'{prefs,avatar}')||'{\"body41\":\"Full\",\"lower41\":\"Wide jeans\",\"location\":\"private\"}'::jsonb) where user_id='"+auth(1)+"'")
 const pub37=await rpc(2,'profile',from);assert.deepEqual(pub37.look.wear,[21,36]);assert.equal(pub37.look.avatar.crown37,35);assert.ok(!/reward244|coins|events|private|pinBadge/.test(JSON.stringify(pub37)));assert.equal(pub37.look.avatar.body41,'Full');assert.equal(pub37.look.avatar.lower41,'Wide jeans')
 await rpc(2,'remove',from);assert.ok((await rpc(2,'profile',from)).unavailable)
 await rpc(2,'request',from);await rpc(1,'decline',to);assert.equal((await rpc(1,'list')).links.length,0)
 await exec('rollback')
 for(let i=2973;i<3030;i++){let r=(await db.query("select pc_circle.stock32("+i+",false) as ids")).rows[0].ids;assert.equal(new Set(r).size,i===2973?20:18);assert.equal(r.filter(x=>x>=36&&x<=39).length,2)}
 for(let id=46;id<=50;id++)assert.equal((await db.query('select pc_circle.price32('+id+',2974) as cost')).rows[0].cost,[825,775,575,1075,1150][id-46])
 console.log('Shop rotation and private social display passed')
 await rpc(1,'update',{name:'A',flag:'cherry',badge:13})
 assert.equal((await rpc(2,'profile',from)).flag,'cherry')
 
 assert.ok((await db.query("select pc_circle.price32(35,2973)=1750 and pc_circle.price32(21,2973)=3000 and 35=any(pc_circle.stock32(2973,false)) and not 31=any(pc_circle.stock32(2973,false)) hero")).rows[0].hero)
 await exec('set role authenticated')
 const game=(i,op,args={})=>rpc(i,op,args,'pc_play32')
 const day=(await db.query("select ((now() at time zone 'America/New_York')::date+1)::text d")).rows[0].d
 const inbox=async i=>(await game(i,'inbox')).items
 await assert.rejects(game(3,'share',{...to,day,slots:[1]}))
 await game(1,'meet',{...to,day,slots:[1,2,3]})
 let e=(await inbox(2))[0];assert.equal(e.slots,null)
 await assert.rejects(game(1,'accept',{event:e.id,slots:[1]}))
 await game(2,'accept',{event:e.id,slots:[2,3,4]})
 assert.deepEqual((await inbox(1))[0].slots,[2,3])
 await game(1,'revoke',{event:e.id});assert.equal((await inbox(2)).length,0)
 await game(1,'share',{...to,day,slots:[5]});e=(await inbox(2))[0];assert.deepEqual(e.slots,[5]);assert.equal((await inbox(3)).length,0)
 await game(1,'revoke',{event:e.id})
 await exec('reset role')
 const item=(await db.query("with a as (select floor(extract(epoch from ((now() at time zone 'America/New_York')-timestamp '1970-01-05 18:00'))/604800)::int w) select i,pc_circle.price32(i,w) price from a cross join lateral unnest(pc_circle.stock32(w,false)) i where i<>21 limit 1")).rows[0]
 const rev=async i=>{await as(i);return (await db.query("select revision from public.pioneer_data where user_id='"+auth(i)+"'")).rows[0].revision}
 await exec('set role authenticated')
 await exec('reset role')
 await exec("update public.pioneer_data set data=jsonb_set(data,'{events}',jsonb_build_array(jsonb_build_object('date',(now() at time zone 'America/New_York')::date,'h',5,'status','completed'))) where user_id='"+auth(3)+"'")
 const pack=(await db.query("with stock as (select floor(extract(epoch from ((now() at time zone 'America/New_York')-timestamp '1970-01-05 18:00'))/604800)::int w) select array_agg(j) ids,round(sum(round(pc_circle.price32(j,w)*.75))*.85)::int price from stock cross join lateral unnest(pc_circle.stock32(w,true)) j")).rows[0]
 await exec('set role authenticated')
 let paid=await game(3,'bundle',{rev:await rev(3),price:pack.price})
 assert.equal(paid.kit.coins,9000-pack.price)
 assert.ok(pack.ids.every(i=>paid.kit.owned.includes(i)))
 await assert.rejects(game(3,'bundle',{rev:await rev(3),price:pack.price}))
 let gift={...to,price:item.price,item:item.i,note:'Enjoy!',rev:1}
 await assert.rejects(game(1,'gift',{...gift,price:1}))
 let bought=await game(1,'gift',gift)
 assert.equal(bought.kit.coins,9000-item.price)
 const present=(await inbox(2)).find(x=>x.kind==='gift')
 assert.ok(present.incoming&&!present.claimed)
 await assert.rejects(game(1,'claim',{event:present.id}))
 await exec("reset role;begin;set role authenticated")
 assert.equal((await game(2,'claim',{event:present.id})).item,item.i)
 assert.equal((await inbox(2)).find(x=>x.kind==='gift').claimed,true)
 await exec('rollback;set role authenticated')
 assert.ok((await inbox(2)).some(x=>x.kind==='gift'&&!x.claimed))
 await assert.rejects(game(1,'gift',{...gift,rev:2}))
 await assert.rejects(db.exec("update public.pioneer_data set data=jsonb_set(data,'{arcade24,coins}','99999') where user_id='"+auth(1)+"'"))
 await game(1,'buy',{price:item.price,item:item.i,rev:2})
 const age=async()=>exec("reset role;update pc_circle.sessions32 set started=now()-interval '12 seconds' where finalized is null;set role authenticated")
 let start=await game(1,'start',{game:18,level:1,rev:await rev(1)});await age()
 let moves='1111';await assert.rejects(game(1,'finish',{token:start.token,moves,score:10}))
 await game(1,'finish',{token:start.token,moves,score:1})
 await assert.rejects(game(1,'finish',{token:start.token,moves,score:1}))
 await game(1,'challenge',{...to,token:start.token})
 let event=(await inbox(2)).find(x=>x.kind==='challenge').id
 let next=await game(2,'joinGame',{event,rev:await rev(2)})
 assert.equal(start.seed,next.seed);assert.equal(next.level,start.level)
 await age()
 let done=await game(2,'finish',{token:next.token,moves,score:1})
 assert.equal(done.award,25)
 assert.equal((await inbox(1)).find(x=>x.id===event).status,'done')
 await exec('reset role')
 for(let i=0;i<6;i++){let a1=(await db.query("select pc_circle.win32('"+auth(3)+"','{}',50) r")).rows[0].r;assert.equal(a1.bonus,i<=3?50:0)}
 await exec('set role authenticated')
 let bonus=0
 for(let gameid of [0,1,2,3,5,6,7,8,11,12,13,13]){
 let session=await game(1,'start',{game:gameid,level:0,rev:await rev(1)})
 await age();let result=await game(1,'finish',{token:session.token,score:gameid===12?2:100});bonus+=result.milestone}
 assert.equal(bonus,200)
 for(let [g,score,attempt,pay] of [[12,0,true,20],[21,0,false,0],[21,0,true,20],[10,100,false,100],[10,100,false,100]]){
 let {token}=await game(1,'start',{game:g,level:3,rev:await rev(1)});await age()
 assert.equal((await game(1,'finish',{token,score,attempt})).pay,pay)
 await assert.rejects(game(1,'finish',{token,score,attempt}))}
 
 for(let [game40,steps40,result40] of [[6,[[0,0],[0,-70]],110],[11,[[1,0,-650]],15],[21,[20,22],2]]){
  let {token}=await game(1,'start',{version:40,game:game40,level:0,rev:await rev(1)});await age()
  let moves=JSON.stringify(steps40)
  await assert.rejects(game(1,'finish',{token,moves,score:result40+1}))
  await game(1,'finish',{token,moves,score:result40})
  await game(1,'challenge',{...to,token})
 }
 
 console.log('Social interactions, private intersection, wallet, challenge and milestones passed')
 await exec("reset role;begin")
 let offer=(await db.query("with a as (select floor(extract(epoch from ((now() at time zone 'America/New_York')-timestamp '1970-01-05 18:00'))/604800)::int w) select i,pc_circle.price32(i,w) price from a cross join lateral unnest(pc_circle.stock32(w,false)) i where i between 36 and 39 limit 1")).rows[0]
 let before37=(await db.query("select data->'arcade24' k from public.pioneer_data where user_id='"+auth(1)+"'")).rows[0].k
 let banner37=await game(1,'buy',{item:offer.i,price:offer.price,rev:await rev(1)})
 assert.ok(banner37.kit.owned.includes(offer.i));assert.equal(before37.coins-banner37.kit.coins,offer.price)
 await assert.rejects(game(1,'buy',{item:offer.i,price:offer.price,rev:await rev(1)}))
 await exec('rollback')
 console.log('Server banner purchase and duplicate rejection passed')
 await exec('reset role; begin')
 await exec("update public.pioneer_data set data=jsonb_set(data,'{arcade24,extra30,passes}', '[\"2026-08-01\"]') where user_id='"+auth(1)+"'")
 let coupon='2026-08-01',ticket=await game(1,'buy',{item:offer.i,price:Math.round(offer.price*.5),coupon,rev:await rev(1)})
 assert.ok(ticket.kit.extra30.spent.includes(coupon))
 let alt=offer.i===36?37:36
 await assert.rejects(game(1,'buy',{item:alt,price:alt===37?325:275,coupon,rev:await rev(1)}))
 await exec('rollback')
 console.log('Saved discount redemption and reuse rejection passed')
  if(process.env.GITHUB_SHA && process.env.GITHUB_REF_NAME==='pioneer-v29-review' && require('node:child_process').execFileSync('git',['log','-1','--pretty=%s'],{encoding:'utf8'}).trim()==='Compare published v30.8 with the tested files and repeat regression checks'){
 for(let attempt=0;attempt<18;attempt++){
 try{
  for (let file of ["arcade36.js","qr32.js","planner32.js","circle32.js","friends32.js","index.html"]) {
 let res=await fetch('https://pioneercloudapp.github.io/'+file+'?verify=3c4cf9dfc2',{cache:'no-store'})
 assert.equal(res.status,200,file)
 assert.ok(Buffer.from(await res.arrayBuffer()).equals(fs.readFileSync(file)),file+' content mismatch')
 console.log(file,'live bytes passed')
 }

 break
 }catch(err){if(attempt===17)throw err;await new Promise(done=>setTimeout(done,6000))}
 }
 }
 await exec("reset role;begin")
 let today40=(await db.query("select (now() at time zone 'America/New_York')::date::text d")).rows[0].d
 async function guess40(i,lang,word,n=0){let rev40=await rev(i);return(await db.query("select public.pc_guess29($1,$2,$3,$4,$5) r",[word,lang,today40,n,rev40])).rows[0].r}
 await guess40(1,0,'TESTS');await guess40(2,1,'NUBES')
 let answers=(await db.query("select answer from pc_game_private.rounds29")).rows
 assert.equal(answers.length,2);assert.equal(answers[0].answer,answers[1].answer)
 assert.ok(!JSON.stringify((await db.query("select data->'arcade24'->'daily249' d from public.pioneer_data")).rows).includes(answers[0].answer))
 await exec("update pc_game_private.words29 set allowed=array_append(allowed,(select answer from pc_game_private.calendar40 limit 1))")
 assert.equal((await guess40(1,0,answers[0].answer,1)).kit.daily249.paid,300)
 let anon40=(await db.query("select public.pc_guest40(gen_random_uuid(),$1,$2,0) r",[today40,answers[0].answer])).rows[0].r
 assert.equal(anon40.answer,answers[0].answer)
 await exec("rollback")
 console.log("Shared answer across accounts, languages and guest passed")
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']})
 try{
 for(const width of [390,1366]){
 const page=await b.newPage({viewport:{width,height:840},hasTouch:width<600})
 let errors=[];page.on("console",m=>{if(m.type()==="log")console.log(m.text())})
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 await page.route('**/*',r=>/^http:\/\/localhost\/(planner32|circle32|friends32|qr32|arcade36)\.js/.test(r.request().url())?r.fulfill({contentType:'text/javascript',body:fs.readFileSync(new URL(r.request().url()).pathname.slice(1),'utf8')}):r.request().url()==='http://localhost/'?r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('\ninitCloud19();','\noverlay183("Test");guestMode191();')}):r.abort())
 page.setDefaultTimeout(6000)
 await page.goto('http://localhost/')
 await page.locator('#boot18 button').filter({hasText:'Start a new planner'}).click()
 await page.waitForSelector('.dash23')
 await page.waitForSelector('.welcome40')
 await page.locator('.welcome40 .primary').first().click()
 await page.locator('.tip30 button').first().click()
 await page.reload();await page.waitForSelector('.dash23');await page.waitForTimeout(550)
 assert.equal(await page.locator('.welcome40').count(),0)

 await page.evaluate(()=>{
  window.keepHistory40=s.discovery23;s.discovery23=[{id:10,act:1,date:'2027-01-01'}];discover40(10)
 })
 await page.locator('dialog[open] .memory38').waitFor()
 assert.match(await page.locator('dialog[open] .memory38').innerText(),/Renaissance/)
 assert.ok(await page.locator('dialog[open] .memory38 a').evaluateAll(links=>links.length===2&&links[0].getBoundingClientRect().bottom<links[1].getBoundingClientRect().top))
 if(width===390)await shot('velvet')
 await page.getByText('View collectible',{exact:true}).click()
 await page.getByText('View collection',{exact:true}).click()
 await page.locator('.book30').waitFor()
 await page.evaluate(()=>{clearDialogs32();s.discovery23=window.keepHistory40
 if(!local30('alerts',[]).some(x=>x.ref==='find:10'))throw Error('discovery missing')
 let mount=node30('div',document.body);mount.id='sample40';mount.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);width:360px;background:#2a202e'
 for(let look of ['Male','Female'])for(let hair of [...new Set([...Object.keys(mens40),...Object.keys(cuts30),...avGroups18[Object.keys(avGroups18).find(k=>avGroups18[k].hair)].hair])]){
  for(let w of [[],[25],[26],[35],[27,28,29],[45]]){
   let body={...avatarDefaults18,look,hair,headphones:true,earrings:'Hoops',bow:true,glasses:'Round glasses'}
   let svg=dress24(body,w)
   if(!svg.includes('phones40'))throw Error('headphones '+look+hair+w)
   if(!svg.includes('<svg')||svg.includes('NaN')||svg.includes('<!--hair40-->'))throw Error('layers '+hair)
  }
 }
 for(let hair of ['Low taper','Curtain part','Curl fade','Tousled fringe','Surfer layers','Coastal flow','Wolf cut','Half up','Layered','Messy waves','Long','Short']){
 let j=mount.children.length
 mount.insertAdjacentHTML('beforeend',dress24({...avatarDefaults18,look:j<6?'Male':'Female',hair,headphones:j%3===0,hat:j===7?'Cap':'None',bow:j===8,earrings:'Hoops'},j===11?[26,28]:j===10?[25,27]:j%3===1?[29]:[28]))}
 })
 await page.locator('#sample40').evaluate(x=>{x.style.position='fixed';x.style.left='0';x.style.top='0';x.style.zIndex=2147483647})
 if(width===390)await shot('samples',page.locator('#sample40'))
 await page.evaluate(()=>{document.querySelector('#sample40').innerHTML=[...fashion41.sets41,...fashion41.sets41.slice(0,4)].map((v,i)=>dress24(selectSet41({...avatarDefaults18,look:i%2?'Male':'Female',hair:['Wolf cut','Side sweep','Brush up','Long','Shoulder flow','Crew fade'][i%6],earrings:'Hoops'},v),[[],[],[21,28],[26,27],[45],[46,48],[50,46],[49],[35,33]][i])).join('')})
 if(width===390)await shot('figures',page.locator('#sample40'))
 await page.evaluate(()=>document.querySelector('#sample40').remove())

 async function shot(name,loc=page){let buf=await loc.screenshot({type:'jpeg',quality:68});let data=buf.toString('base64');for(let i=0;i<data.length;i+=3000)console.log('SHOT'+name+' '+data.slice(i,i+3000))}
 await page.evaluate(()=>{
 for(let l of [0,1]){let past=[];for(let i=0;i<130;i++){let w=randomWord26(l);assertWord(!bank26(l).includes(w)&&!past.slice(-40).includes(w));past.push(w)}}
 function assertWord(ok){if(!ok)throw Error('random overlap')}
 if(!clock37('18:30').includes('6:30 PM')||!clock37(0).includes('12:00 AM'))throw Error('clock')
 })
 await page.locator('#lang').click();assert.equal((await page.locator('#lang').innerText()).trim(),'ES')
 await page.locator('#lang').click();assert.equal((await page.locator('#lang').innerText()).trim(),'EN')
 await page.evaluate(()=>{for(let id of [2,7,25,26]){let html=dress24({...avatarDefaults18,hairColor:'#753711',tone37:true,shade37:'#995533'},[id]);if(!html.includes('url(#ombre37')||!html.includes('#995533'))throw Error('Missing ombre '+id)}})
 await page.evaluate(()=>{
 let ok=(x,msg)=>{if(!x)throw Error(msg)}
 tab('home')
 const dash=document.querySelector('.dash23')
 ok(dash.querySelector('.score23').getBoundingClientRect().top<dash.querySelector('.hub30').getBoundingClientRect().top,'home order')
 tab('planner');ok($('dt').form.hidden,'collapsed');document.querySelector('.plans30 button').click();ok(!$('dt').form.hidden,'ministry')
 document.querySelectorAll('.plans30 button')[1].click();ok($('dt').form.hidden,'other')
 tab('home');editAvatar18()
 let root=document.querySelector('.studio30'),cat=i=>root.querySelectorAll('.categories30 button')[i].click()
 ok(root.querySelectorAll('.categories30 button').length===6,'categories')
 let ears=root.querySelector('select');ears.value='ears38';ears.onchange()
 ok(root.querySelectorAll('.options30 button').length===4,'ear sizes');root.querySelectorAll('.options30 button')[3].click()
 ok(s.prefs.avatar.ears38==='Large'&&root.querySelectorAll('.portrait30 .ear38').length===2&&root.querySelector('.portrait30 .neck38'),'ears and neck')
 cat(3);let sub=root.querySelector('select')
 ok(!/snow|tint|color/i.test(sub.textContent),'compact menu')
 for(let k of ['bow','glasses','pin','hat','headphones','scarf']){
 let menu=root.querySelector('select');menu.value=k;menu.onchange()
 let b=[...root.querySelectorAll('.options30 button')].filter(b=>!b.disabled).at(-1)
 b.click();ok(root.querySelector('.swatch31 button'),'palette '+k)
 let a=root.querySelector('.portrait30').innerHTML;root.querySelectorAll('.swatch31 button')[2].click()
 ok(root.querySelector('.portrait30').innerHTML!==a,'color '+k)
 let more=root.querySelector('.swatch31 [aria-label=More]');ok(more,'expand '+k);more.click()
 for(let j of [12,14]){let item=root.querySelectorAll('.swatch31 button')[j];ok(!item.hidden,'more '+k);item.click();ok(root.querySelector('.swatch31 [aria-label=Less]'),'stays open '+k)}
 }
 cat(2);[...root.querySelectorAll('.options30 button')].find(b=>b.textContent.includes('Polka')).click()
 ok(s.prefs.avatar.clothing==='Dots','shirt')
 root.querySelector('.mode41').click()
 ok(root.querySelector('.body41'),'Full')
 for(let [key,value] of [['sets41','Tea dress'],['shoes41','Loafers'],['lower41','Chinos']]){
 let sel=root.querySelector('select');sel.value=key;sel.onchange()
 ;[...root.querySelectorAll('.options30 button')].find(b=>b.textContent.includes(value)).click()
 ok(s.prefs.avatar[key]===value&&root.querySelector('.portrait30 .body41'),'saved '+value)}
 root.querySelector('.mode41').click();cat(2);[...root.querySelectorAll('.options30 button')].find(b=>b.textContent.includes('Polka')).click()
 ok(!root.querySelector('.portrait30 .body41')&&s.prefs.avatar.lower41==='Chinos','same wardrobe')
 })
 if(width===390)await shot('style')
 await page.evaluate(()=>{document.querySelector('.full30').close();tab('home');scrollTo(0,0)})
 for(const lang of ['es','en']){
 await page.evaluate(lang=>{s.prefs.lang=lang;theme();tab('home');scrollTo(0,0)},lang)
 await page.waitForTimeout(250)
 assert.equal(await page.locator('.hero .offer30').count(),0)
 assert.ok((await page.locator('.hero').boundingBox()).height<515)
 await shot('hero'+lang+width,page.locator('.hero'))
 if(lang==='en'){
 await page.evaluate(width=>{
 let start=structuredClone(s),h=document.querySelector('header.hero'),w=h.offsetWidth
 let all=[...gradients198.map(x=>x[0]),36,37,38,39],root=document.createElement('div');root.id='contact38';let freeze=document.createElement('style');freeze.textContent='#contact38 *{animation:none!important;transition:none!important}';root.append(freeze)
 let scale=(width<600?182:310)/w
 root.style.cssText='display:grid;grid-template-columns:repeat(4,'+w*scale+'px);width:max-content;position:absolute;top:0;left:0;background:var(--paper30);gap:5px;z-index:999999'
 let j=0
 for(let id of all){
 s.prefs.pinBadge=100+(j%12);s.drops212=[j%12];s.prefs.decor=['cherry','cloud','flower'][j%3];s.prefs.ministry=Object.keys(ministryIcons)[j%Object.keys(ministryIcons).length]
 theme()
 let copy=h.cloneNode(true),cell=document.createElement('div');cell.style.cssText='width:'+w*scale+'px;height:'+h.offsetHeight*scale+'px;overflow:hidden'
 let wrapper=document.createElement('main');wrapper.style.cssText='margin:0;padding:0;max-width:none;width:'+w+'px;transform-origin:0 0;transform:scale('+scale+')'
 copy.style.setProperty('background',typeof id==='number'?paper37(id):paint198(id),'important');copy.style.margin='0'
 wrapper.append(copy);cell.append(wrapper);root.append(cell);j++
 }
 s=start;theme();document.body.append(root)
 },width)
 await shot('all'+width,page.locator('#contact38'));await page.evaluate(()=>document.getElementById('contact38').remove())
 }
 await page.evaluate(()=>{
 let old=structuredClone(s),h=document.querySelector('header.hero');s.drops212=[2,7];s.prefs.pinBadge=102
 for(let mode of ['light','dark']){
 s.prefs.mode=mode;theme()
 for(let id of [...gradients198.map(x=>x[0]),36,37,38,39]){
 let paint=typeof id==='number'?paper37(id):paint198(id)
 if(!CSS.supports('background',paint))throw Error('background '+id)
 h.style.setProperty('background',paint,'important')
 let a=$('badge198').getBoundingClientRect(),b=$('gamePin37').getBoundingClientRect()
 if(a.left!==b.left||a.bottom>b.top||h.getBoundingClientRect().right-a.right>18||$('badge198').closest('h1'))throw Error('placement '+id)
 if(h.scrollWidth>h.clientWidth+2)throw Error('overflow '+id)
 }}
 s=old;theme()
 })
 await page.evaluate(lang=>{window.back38=structuredClone(s);s.prefs.pinBadge=102;s.drops212=[2];theme();document.querySelector('.hero').style.setProperty('background',paper37(lang==='es'?37:36),'important')},lang)
 await shot('soft'+lang+width,page.locator('.hero'))
 await page.evaluate(()=>{s=back38;theme();tab('settings');document.querySelector('.privacyBtn38').click()
 let panel=document.querySelector('dialog[open] .privacy38')
 let [country,state]=panel.querySelectorAll('select');country.value='US';country.onchange();state.value='Florida';if(country.options.length<250||!state.value)throw Error('regions')
 panel.querySelector('input').value='Somewhere';panel.querySelector('button').click()
 localMemory38(2,'2026-12-29')
 if(!JSON.stringify(local30('memories38',{})).includes('Somewhere')||JSON.stringify(s).includes('Somewhere'))throw Error('local only')
 panel.querySelectorAll('button')[1].click();if(local30('memories38',{}).place)throw Error('clear place')
 let cf=window.confirm;window.confirm=()=>true;panel.querySelectorAll('button')[2].click();window.confirm=cf
 if(local30('memories38',{}).days)throw Error('clear memories')
 panel.closest('dialog').close();tab('home')})
 assert.ok(await page.locator('#face22').isVisible())
 assert.ok(await page.locator('#verse').isVisible())
 assert.ok(await page.evaluate(()=>!categories29()[4][0].includes('🏋')))
 }
 await page.evaluate(()=>{
 tab('home')
 const dash=document.querySelector('.dash23')
 if(!dash.querySelector('.score23 + .edit23'))throw Error('plan placement')
 dash.scrollIntoView()
 })
 await page.waitForTimeout(300)
 if(width===390)await shot('home')
 await page.evaluate(()=>{tab('planner');availability30()})
 const slot=page.locator('.rail30 button').first()
 await slot.click();assert.equal(await slot.getAttribute('data-mark'),'1')
 await slot.click();assert.equal(await slot.getAttribute('data-mark'),'0')
 const rail=page.locator('.rail30')
 if(width===390){
 const target=await page.locator('.rail30 button').nth(2).boundingBox()
 let cd=await page.context().newCDPSession(page)
 for(let i=0;i<10;i++){await cd.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:target.x+45-i*16,y:target.y+20}]});await page.waitForTimeout(22)}
 await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(420)
 assert.ok(await rail.evaluate(e=>e.scrollLeft>30));assert.equal(await rail.locator('button:not([data-mark="0"])').count(),0)
 }
 await page.locator('.avail30 button').filter({hasText:'Range'}).click()
 await rail.locator('button').nth(4).click();await rail.locator('button').nth(7).click()
 assert.equal(await rail.locator('button[data-mark="1"]').count(),4)
 await page.locator('.avail30 button').filter({hasText:'Range'}).click()
 await page.locator('.chips30 button').filter({hasText:/^Busy$/}).click()
 await rail.locator('button').nth(10).click();await rail.locator('button').nth(12).click()
 assert.equal(await rail.locator('button[data-mark="2"]').count(),3)
 await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>window.free39=t}})})
 await page.locator('.avail30 button.primary').click()
 assert.match(await page.evaluate(()=>free39),/2:00 AM/)
 assert.doesNotMatch(await page.evaluate(()=>free39),/5:00 AM|Busy/)
 await page.locator('dialog[open] .exit35 span').click()
 await page.evaluate(()=>{let d=modal17('Long','<p style="height:2200px">Check</p>');d.scrollTop=1600})
 await page.waitForTimeout(350)
 assert.ok(await page.evaluate(()=>{let d=document.querySelector('dialog[open]'),r=d.querySelector('.exit35 span').getBoundingClientRect();return d.scrollTop>1000&&r.top>=0&&r.bottom<innerHeight&&document.elementFromPoint(r.x+15,r.y+15)===d.querySelector('.exit35 span')}))
 await page.locator('dialog[open] .exit35 span').click()
 await page.evaluate(()=>{section24=1;tab('arcade')
 let drop=monday241(new Date('2026-12-28T23:00Z'))
 if(!drop.bundle.includes(36)||drop.items.includes(31)||drop.items.length!==20||![35,36,37,40,41].every(id=>drop.items.includes(id))||listPrice30(35,drop)!==1750)throw Error('hero')
 let h=$('body24');h.replaceChildren();shop30(h,kit24(),drop)
 let last=h.querySelector('.store30 article:last-child button')
 if(+last.dataset.fit34!==21)throw Error('last hero')
 last.click();last.scrollIntoView({block:'center'})
 })
 await page.waitForTimeout(350)
 if(width===390)await shot('hero')
 await page.evaluate(()=>{section24=0;tab('home')})
 console.log('Weekly hero, plan placement, close and availability passed')
 await page.locator('#circleLink').click()
 await page.waitForSelector('dialog.circle32[open]')
 await page.evaluate(()=>{document.querySelector('.circle32').close();section24=0;tab('arcade')})
 await page.locator('#arc24').scrollIntoViewIfNeeded()
 await page.evaluate(()=>document.querySelector('#arc24').scrollIntoView())
 await page.waitForTimeout(350)
 if(width===390)await shot('lobby')
 await page.locator('.pair34').click()
 await page.evaluate(()=>{document.querySelector('dialog[open]').close();news211();if(document.querySelector('.news211').innerText.includes('December 9'))throw Error('news');document.querySelector('.news211').close()})
 await page.evaluate(()=>{tab('home');let bell=document.querySelector('.bell23');if(!bell.classList.contains('unread37'))throw Error('dot absent');bell.click();document.querySelector('.news37 button').click();document.querySelector('.privacy38 button').click();let start=local30('weekStart39',0);if(!local30('weekRead39',false)||!document.querySelector('.news37')||!week38(start+604799999)||week38(start+604800000))throw Error('announcement');document.querySelector('dialog[open]').close();tab('home');if(!local30('alerts',[]).some(i=>!i.read)&&document.querySelector('.bell23.unread37'))throw Error('stale notification dot');tab('arcade')})
 await page.locator('#menu24 button').nth(1).click()
 assert.ok(await page.locator('.mirror34 svg').isVisible())
 await page.evaluate(()=>document.querySelector('.store30 article:nth-child(5)').scrollIntoView({block:'center'}))
 await page.waitForTimeout(500)
 const coords=await page.evaluate(()=>{let y=scrollY,look=document.querySelector('.mirror34').innerHTML
 for(let b of document.querySelectorAll('[data-fit34]')){b.click();if(y!==scrollY||!b.isConnected)throw Error('scroll changed')}
 document.querySelectorAll('[data-fit34]')[4].click()
 return [y,document.querySelector('.mirror34').getBoundingClientRect().top,look!==document.querySelector('.mirror34').innerHTML]})
 console.log('coords',coords)

 await page.waitForTimeout(550)
 if(width===390)await shot('shop')
 console.log('ancestor',await page.evaluate(()=>{let a=[],b=document.querySelector('.mirror34');for(;b;b=b.parentElement){let st=getComputedStyle(b);a.push([b.id||b.tagName,st.position,st.overflow,st.top,b.offsetHeight].join('|'))}return a.join(',')}))
 assert.ok(coords[1]>=-1&&coords[2]);assert.equal(coords[0],await page.evaluate(()=>scrollY))
 await page.locator('.mirror34').click()
 await page.locator('.fit24>svg').click()
 await page.waitForSelector('.pan247')
 await page.evaluate(()=>{document.querySelector('.pan247').closest('dialog').close();document.querySelector('.details34').close();section24=0;pick24=null;tab('home')})

 await page.evaluate(()=>{
 tab('arcade')
 if(lineup30.length!==18||lineup30.includes(20)||document.querySelector('.order30')||document.querySelectorAll('.cards30 .card30').length!==18)throw Error('lineup')
 for(let j of lineup30){
 for(let i=0;i<4;i++){
 play24(j);document.querySelectorAll('.choices31 button')[i].click()
 if(!$('play24')||choice31!==i)throw Error('start '+j)
 for(let [r,x] of [[.25,0],[.5,.25],[.75,.5],[1,1],[1.5,1.25],[2,1.5]])if(reward242(j,i,target242(j,i)*r)!==Math.max(20,Math.round(tiers30[i]*x)))throw Error('reward '+j)
 stop24()}}
 {
 const prev=s;s=structuredClone(s);s.pioneer='regular';s.goal=600;s.base=Array(12).fill(0);s.credit=Array(12).fill(0);s.targets=Array(12).fill(50);s.events=[];s.base[0]=35
 let plan=catchup39(ym(1)+'-01')
 if(!plan||Math.abs(sum(plan.values)-565)>.001||s.targets[1]!==50)throw Error('goal proposal')
 s.arcade24={...kit24(),owned:[33,35,37,21],wear:[33,35,37,21]}
 s.prefs.avatar={...avatarDefaults18,mask37:35,crown37:35}
 if(journey39().includes(winter31(33,s.prefs.avatar))||piece253(29).includes(silk36(false))||s.prefs.avatar.mask37!==35)throw Error('preview conflict')
 s=prev
 play24(12);document.querySelectorAll('.choices31 button')[0].click();document.querySelector('.quiz26 button').click()
 if(!document.querySelector('.quiz26 a.source27[href*="bible="]')||document.querySelector('.stage24 .verse247'))throw Error('trivia source')
 stop24()
 }
 for(let n=3;n<=10;n++)for(let j=0;j<80;j++){let {a,steps}=mix31(n,j+3)
 for(let [p,q] of steps){let c=a[p].at(-1);while(a[p].length&&a[p].at(-1)===c&&a[q].length<4)a[q].push(a[p].pop())}
 if(a.some(x=>x.length&&new Set(x).size!==1))throw Error('unsolvable')}
 for(let n of [11,15,21,25])for(let j=0;j<30;j++){let a=maze30(n),q=new Set([n+1]);for(let p of q)for(let d of [-n,1,n,-1])if(a[p+d]===0)q.add(p+d);if(!q.has(n*n-n-2))throw Error('maze')}
 tab('home');tour30();let count=0;while(document.querySelector('.tip30')&&count++<24)document.querySelector('.tip30 button:last-child').click()
 if(count!==12)throw Error('tour '+count)
 tab('arcade')
 })
 if(width===390){
 await page.evaluate(()=>{play24(13);document.querySelectorAll('.choices31 button')[2].click()})
 await page.locator('#play24 button').filter({hasText:/60 seconds/}).first().click()
 for(let n=0;n<4;n++){
 let key=await page.locator('.next26').innerText()
 await page.locator('.pad26 button').filter({hasText:key}).tap()
 await page.waitForTimeout(390)
 }
 await page.evaluate(()=>{stop24();tab('arcade')})
 const golfId=await page.evaluate(()=>games24.findIndex(x=>x?.[0]==='Mini Golf'))
 for(const g of [golfId,6,11]){
 await page.evaluate(g=>{play24(g);document.querySelectorAll('.choices31 button')[3].click()},g)
 await page.waitForSelector('.playing31 canvas',{timeout:4000})
 assert.match(await page.locator('.match252').innerText(),/Nova/)
 const surface=page.locator(g===golfId?'.pad253':'.playing31 canvas').first()
 await surface.scrollIntoViewIfNeeded()
 const rc=await surface.boundingBox()
 if(g===6){
 for(let dx of [.22,.36,.69]){
 await page.mouse.move(rc.x+rc.width*dx,rc.y+rc.height*.54)
 await page.mouse.down();await page.waitForTimeout(330);await page.mouse.up();await page.waitForTimeout(920)}
 assert.match(await page.locator('.playing31').innerText(),/3\s*\/\s*18/)
 await page.waitForTimeout(1100)
 }else{
 await page.mouse.move(rc.x+rc.width*.42,rc.y+rc.height*.74)
 await page.mouse.down()
 await page.mouse.move(rc.x+rc.width*.48,rc.y+rc.height*.18,{steps:8})
 await page.mouse.up()
 await page.waitForTimeout(520)}
 await shot('nova'+g,page.locator('.playing31'))
 }
 for(const g of [21,22,18,19]){
 await page.evaluate(g=>{play24(g);document.querySelectorAll('.choices31 button')[1].click()},g)
 await page.waitForTimeout(240)
 await shot('game'+g,page.locator('.playing31'))
 if(g===21)await page.locator('.city31').tap()
 if(g===22)await page.locator('.glass31 button').first().tap()
 if(g===22){await page.locator('.valid36').first().tap();await page.waitForTimeout(490);assert.equal(await page.locator('.valid36').count(),0)}
 if(g===18)await page.keyboard.press('ArrowRight')
 if(g===19)await page.locator('.center30 button').last().tap()
 }
 for(let [g,l] of [[22,2],[22,3],[5,1],[7,2],[18,2],[0,0]]){
 await page.evaluate(([g,l])=>{play24(g);document.querySelectorAll('.choices31 button')[l].click()},[g,l])
 if(g===22){await page.locator('.glass31 button').first().tap();assert.equal(await page.locator('.valid36').count(),0)}
 if(g===5){let slider=page.locator('.playing31 input[type=range]').first();await slider.tap();assert.equal(await slider.inputValue(),await page.locator('#aim241').getAttribute('x2'));await shot('bowling',page.locator('.playing31'))}
 if(g===7){let rail=page.locator('.cup37');await rail.tap({position:{x:68,y:16}});assert.ok(+await rail.inputValue()<0);await shot('pong',page.locator('.playing31'));await page.locator('.cup37 + button').tap();assert.ok(await rail.isDisabled())}
 if(g===18){let pad=await page.locator('.pad37 button').evaluateAll(els=>Object.fromEntries(els.map(e=>[e.innerText,[e.offsetTop,e.offsetLeft]])));assert.ok(pad['↑'][0]<pad['←'][0]&&pad['↓'][0]>pad['→'][0]&&pad['←'][1]<pad['→'][1]);await page.getByText('→',{exact:true}).last().tap();await page.getByText('Play again',{exact:true}).click();await page.waitForSelector('.snake31');assert.equal(await page.evaluate(()=>choice31),2)}
 if(g===0){await page.waitForSelector('.count37');await page.waitForSelector('.count37',{state:'detached'})}
 }
 console.log('Mobile aims, hard sorting, D-pad, wall collision, same-level replay and countdown passed')
 }
 await page.reload();await page.waitForSelector('.dash23');assert.equal(await page.evaluate(()=>s.prefs.avatar.clothing),'Dots')
 
;await page.evaluate(()=>{tab('planner');openMin31();$('type').value=types[0];duration28('hrs',5);$('dt').value=ym(4)+'-01';$('partner').value='Sample Partner';$('sessionNotes28').value='private note';dates32($('dt').form)})
 const picker=page.locator('dialog[open] .dates32 button')
 for(let i of [0,3,7])await picker.nth(i).click()
 await page.locator('dialog[open] .row32 button').last().click()
 await picker.nth(1).click()
 if(width===390)await shot('dates')
 await page.locator('dialog[open] .primary').click()
 await page.evaluate(()=>{
 const ok=(x,m)=>{if(!x)throw Error(m)}
 let f=$('dt').form;ok(f._multi?.length===4,'multi')
 f.elements.time32.value='09:00';f._remind={min:15,show:false};window.prompt=()=>'Test';window.confirm=()=>true
 f.elements.end32.value='14:00';ok(!document.querySelector('.tools32').innerText.includes('template'),'removed templates')
 saveSession({target:f,preventDefault(){}})
 ok(s.events.length===4&&s.events.every(x=>x.status==='planned'&&x.h===5&&x.time==='09:00'&&x.end32==='14:00'),'multi save')
 ok(ics32(s.events,false).includes('T140000')&&!ics32(s.events,false).includes('private note')&&ics32(s.events,true).includes('private note')&&ics32(s.events,true).includes('VALARM'),'privacy')
 let id=s.events[0].id;edit(id);removeEvent();ok(s.events.length===3&&bin32().length===1,'trash')
 trash32();document.querySelector('dialog[open] input').click();document.querySelector('dialog[open] .item32').click()
 ok(s.events.length===4&&bin32().length===0&&s.events.find(x=>x.id===id).notes28==='private note','restore')
 edit(id);let sel=[...document.querySelectorAll('.tools32 select')].find(el=>el.onchange&&el.options.length<10&&el.options[2]?.textContent.match(/duplic/i));sel.value=2;sel.onchange();f=$('dt').form;ok(!editId&&$('st').value==='planned'&&$('sessionNotes28').value==='private note','duplicate')
 $('dt').value=ym(4)+'-15';saveSession({target:f,preventDefault(){}})
 ok(s.events.length===5,'duplicate save')
 planDialog29(4);let form=document.querySelector('dialog[open] form');form.elements.date.value=ym(4)+'-15';form.elements.time.value='18:00';form.elements.end32.value='19:15';form.elements.notes.value='training';form._multi=[ym(4)+'-15',ym(5)+'-12'];form.requestSubmit();ok(plans29().length===2&&plans29().every(x=>x.end32==='19:15'),'workouts')
 planDialog29(0);form=document.querySelector('dialog[open] form');form.elements.date.value=ym(4)+'-15';form.elements.label29.value='Weekly';form.elements.freq30.value='2';cycle30(form.elements.freq30);form.requestSubmit()
 ok(plans29().length>25,'weekly')
 search32();let q=document.querySelector('dialog[open] input[type=search]');q.value='weekly';q.oninput();ok(document.querySelector('dialog[open] .item32'),'search');q.closest('dialog').close()
 put30('hours-'+today22(),Array(48).fill(1));let v=pack32();ok(v.private32['hours-'+today22()].length===48&&!v._cloud194&&parse183(v),'backup')
 notices32();document.querySelector('dialog[open]').close();tab('settings')
 })
 await page.reload();await page.waitForSelector('.dash23');assert.equal(await page.evaluate(()=>s.events.length),5)
 await page.evaluate(()=>{tab('planner');m=4;selected=ym(4)+'-15';render();let b=$('sessions18');console.log('partner test',s.events.every(e=>e.partner==='Sample Partner'),b.innerText.includes('Sample Partner'),b.innerText.includes('private note'));b.scrollIntoView()})
 if(width===390)await shot('event',page.locator('#sessions18'))
 const training=page.locator('.plan29').filter({hasText:'training'}).first()
 await training.locator('.skip38').click()
 assert.match(await training.innerText(),/Skipped/)
 await page.reload();await page.waitForSelector('.dash23')
 await page.evaluate(()=>{tab('planner');m=4;selected=ym(4)+'-15';render();let one=plans29().find(x=>x.date===selected&&x.notes==='training');if(one.status!=='skipped'||one.done||plans29().filter(x=>x.status==='skipped').length!==1||safe19().plans29.find(i=>i.id===one.id).status!=='skipped')throw Error('skip did not persist')})
 await training.locator('.skip38').click();assert.match(await training.innerText(),/Skip/);assert.doesNotMatch(await training.innerText(),/Skipped/)
 console.log('Weekly notice, skip, reload and restore passed')
 await page.evaluate(async()=>{
 if(!document.querySelector('.partner34')||!$('sessions18').innerText.includes('private note'))throw Error('missing partner')
 const snap=JSON.stringify(s.events)
 localStorage.setItem(storageKey+'-precloud',JSON.stringify(s))
 s.events[0].partner='';s.events[1].notes28=''
 await recoverText34()
 const d=document.querySelector('dialog[open]')
 if(d.querySelectorAll('input[type=checkbox]').length!==2)throw Error('restorable fields')
 d.querySelectorAll('input[type=checkbox]').forEach(x=>x.click())
 window.confirm=()=>true;window.alert=()=>{};d.querySelector('button.item32').click()
 if(JSON.stringify(s.events)!==snap)throw Error('text-only recovery failed')
 console.log('Partner names, note recovery and hours passed')
 })
 await page.evaluate(()=>tab('home'))
 

 await page.evaluate(()=>{
 let d=document.createElement('div');d.id='art36';d.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);background:#453248';document.body.prepend(d)
 d.innerHTML=[[25,29,28,32],[26,28,24,35],[16],[17],[18],[19],[35,25,21],[25,27],[26]].map(w=>dress24({...avatarDefaults18},w)).join('')
 if(d.querySelectorAll('.crown36').length!==6)throw Error('crowns')
 })
 if(width===390){await shot('wear',page.locator('#art36'))
 await page.evaluate(()=>{let el=$('art36');el.innerHTML=[decorIcons.bear,decorIcons.cherry,decorIcons.mountains,decorIcons.pine,decorIcons.stars,ministryIcons.people,ministryIcons.coffee,ministryIcons.coffeeHeart,ministryIcons.floralBible].map(v=>'<svg viewBox="0 0 300 190">'+v+'</svg>').join('')+['Smirk','Grin','Delighted'].map(mood30=>dress24({...avatarDefaults18,mood30,mark30:true},[28])).join('')})
 await shot('color39',page.locator('#art36'))}
 await page.evaluate(()=>{document.getElementById('art36').remove();let k=kit24();k.coins=12000;k.owned=[];k.wear=[];s.arcade24=k;section24=1;tab('arcade');const date=eastern250(),old=s.events;s.events=[{date,h:5,status:'planned'}];arcade24()
 if(discount247()||!document.querySelector('.offer36').innerText.includes('5 ministry hours'))throw Error('planned discount')
 s.events=[{date,h:2,status:'completed'},{date,h:3,status:'completed'}];arcade24()
 let pack=document.querySelector('.pack248'),price=Math.round(monday241().bundle.reduce((a,i)=>a+Math.round(listPrice30(i)*.75),0)*.85)
 if(!discount247()||!pack.innerText.includes('25%')||!pack.innerText.includes('15%')||!pack.querySelector('.primary').textContent.includes(String(price))||pack.previousElementSibling!==document.querySelector('.store30'))throw Error('bundle placement or discount')
 pack.querySelector('.primary').click();if(kit24().coins!==12000-price)throw Error('checkout');s.events=old})
 await page.waitForTimeout(250)
 await page.evaluate(()=>{if(!monday241().bundle.every(i=>kit24().owned.includes(i)))throw Error('bundle missing');studio30()})
 await page.locator('.purchased36').click()
 await page.locator('.wear36').click()
 await page.evaluate(()=>{if(!monday241().bundle.every(i=>kit24().wear.includes(i)))throw Error('wear missing')})
 if(width===390)await shot('owned')
 await page.evaluate(()=>document.querySelector('dialog[open]').close())
 await page.reload();await page.waitForSelector('.dash23')
 await page.evaluate(()=>{if(!monday241().bundle.every(i=>kit24().wear.includes(i)))throw Error('saved bundle missing')})
 await page.evaluate(()=>{let k=kit24();k.owned=[...new Set([...k.owned,16,17,26,40,41])];k.coins=5000;s.arcade24=k;section24=1;tab('arcade')
 let prices=Array.from(document.querySelectorAll('[data-fit34]'),el=>listPrice30(+el.dataset.fit34))
 if(prices.length!==(monday241().w===2973?20:18)||prices.some((n,i)=>n<prices[i-1]))throw Error('price order')
 })
 await page.locator('[data-fit34="37"]').click();await page.locator('.mirror34').click();await page.locator('.zoomBtn246').click()
 await page.waitForSelector('.paperView37 .hero')
 if(width===390)await shot('preview')
 assert.equal(await page.evaluate(()=>kit24().coins),5000)
 await page.locator('.paperView37 .exit35 span').click()
 page.once('dialog',d=>d.accept())
 await page.locator('.details34 .primary').first().click()
 await page.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(!kit24().owned.includes(37)||!kit24().wear.includes(37))throw Error('banner buy');tab('home');theme()})
 if(width===390)await shot('paper',page.locator('header.hero'))
 await page.evaluate(()=>tab('style197'))
 await page.locator('.premium37 button').first().click()
 await page.locator('.premium37 button').last().click()
 await page.locator('.premium37 button').last().click()
 assert.equal(await page.locator('.premium37 [aria-pressed=true]').count(),1)
 assert.ok(await page.evaluate(()=>kit24().wear.includes(37)&&!document.querySelector('.mini198 .tones198 [aria-pressed=true]')))
 await page.evaluate(()=>tab('settings'));await page.locator('.place39').click()
 await page.waitForSelector('.privacy38 select')
 await page.evaluate(()=>document.querySelector('dialog[open]').close())
 await page.evaluate(()=>{section24=2;tab('arcade')})
 const set=page.locator('details[data-hero="35"]')
 await set.locator('summary').click();await set.locator('input').nth(1).click()
 assert.ok(await page.evaluate(()=>{let k=kit24(),p=parts37(s.prefs.avatar,k.wear);return !k.wear.includes(35)&&p.mask37===35&&p.crown37===35}))
 await page.locator('details[data-hero="16"] summary').click();await page.locator('details[data-hero="16"] input').nth(2).click()
 if(width===390)await shot('wardrobe')
 await page.evaluate(()=>{let p=parts37(s.prefs.avatar,kit24().wear);if(p.crown37!==16||p.mask37!==35)throw Error('mix');studio30()})
 await page.locator('.categories30 button').nth(1).click()
 assert.equal(await page.locator('.studio30 select option').count(),2)
 await page.locator('.swatch31 div').last().locator('button').nth(5).click()
 assert.ok(await page.locator('.portrait30 linearGradient[id^="ombre37"]').count())
 if(width===390)await shot('hair')
 await page.reload();await page.waitForSelector('.dash23')
 await page.evaluate(()=>{if(s.prefs.avatar.crown37!==16||!s.prefs.avatar.shade37)throw Error('save pieces');tab('style197')})
 assert.deepEqual(await page.locator('.illustration-fields select').evaluateAll(nodes=>nodes.map(x=>x.options.length)),[21,21])
 if(width===390)await shot('folds')
 await page.locator('.planner40 > summary').click()
 await page.locator('.plannerGroup37').selectOption({index:1})
 await page.locator('.colors37 input').nth(4).evaluate(i=>{i.value='#134bad';i.dispatchEvent(new Event('change'))})
 assert.equal(await page.evaluate(()=>categories29()[4][1]),'#134bad')
 await page.evaluate(()=>tab('home'))
 ;await page.exposeFunction('apiTest',async (name,{op,args})=>({data:await rpc(1,op,args,name)}))
 await page.evaluate(async()=>{user19={id:'test'};client19={rpc:window.apiTest};await circle32()})
 await page.waitForSelector('.circle32 .id32')
 for(let panel of ['gifts','games','slots'])await page.locator('[data-panel='+panel+']').click()
 await page.locator('.circle32 button').filter({hasText:'Requests'}).click()
 await page.locator('.tabs39 button').first().click();await page.locator('.add41').click()
 await page.waitForSelector('.circle32 input[placeholder^=CLD]')
 await page.locator('.tabs39 button').first().click()
 await page.waitForTimeout(230);if(width===390)await shot('friends')
 await page.locator('.id32 button').click()
 await page.waitForSelector('dialog[open] .util32>svg')
 await page.evaluate(()=>document.querySelector('dialog[open] .util32>svg').closest('dialog').close())
 await page.locator('.circle32 .item32').filter({hasText:'Alicia'}).click()
 await page.waitForSelector('dialog[open] .util32 h2:text("Alicia")')
 assert.equal(await page.locator('.circle32 .id32').count(),2)
 await page.locator('.shelf38 summary').click();if(width===390)await shot('shelf');assert.match(await page.locator('.shelf38').innerText(),/Sunbeam/);await page.locator('.shelf38 summary').click()
 await page.locator('.circle32 .look32').last().click()
 await page.waitForSelector('.zoomFriend37 .look32 svg')
 await page.locator('.zoomFriend37 .exit35 span').click()
 await page.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());user19=null})
 if(width===390){
 const peer=await b.newPage({viewport:{width:360,height:780},hasTouch:true});peer.setDefaultTimeout(5000)
  await peer.route('**/*',r=>/^http:\/\/localhost\/(planner32|circle32|friends32|qr32|arcade36)\.js/.test(r.request().url())?r.fulfill({contentType:'text/javascript',body:fs.readFileSync(new URL(r.request().url()).pathname.slice(1),'utf8')}):r.request().url()==='http://localhost/'?r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('\ninitCloud19();','\noverlay183("Test");guestMode191();')}):r.abort())
 await peer.goto('http://localhost/');await peer.locator('#boot18 button').filter({hasText:'Start a new planner'}).click();await peer.waitForSelector('.dash23');await peer.locator('.welcome40 .cancel17').click()
 await peer.exposeFunction('peerTest',async(name,{op,args})=>({data:await rpc(2,op,args,name)}))
 await peer.evaluate(async()=>{user19={id:'second'};client19={rpc:window.peerTest};Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>window.copied37=v}});await circle32()})
 await peer.waitForSelector('.circle32 .id32');await peer.locator('.circle32 .id32 select').first().selectOption({index:2})
 assert.equal(await peer.evaluate(()=>window.copied37),z.code)
 await peer.locator('.circle32 .item32').filter({hasText:/^A\s+›/}).first().click()
 await peer.waitForSelector(':nth-match(.circle32 .id32,2)')
 await peer.locator('.shelf38 summary').click();assert.match(await peer.locator('.shelf38').innerText(),/Pearl moon/)
 await peer.evaluate(async()=>{clearDialogs32();await refreshCircle32()})
 await peer.getByText('Claim Gift',{exact:true}).first().waitFor()
 await peer.locator('dialog[open] .cancel17').last().click()
 await peer.evaluate(()=>notices32())
 await peer.locator('dialog[open] .item32').filter({hasText:/A · Gift/}).first().click()
 await peer.getByText('Claim Gift',{exact:true}).first().click()
 await peer.getByText(/Find it in Arcade/).waitFor()
 assert.ok((await inbox(2)).find(x=>x.kind==='gift').claimed)
 await peer.evaluate(()=>{clearDialogs32();challenge32({name:'A',code:'abc'},null)})
 assert.equal(await peer.locator('dialog[open] .util32 .item32').count(),5)
 await peer.close();console.log('Separate second account and browser profile passed')
 }
 
 await page.exposeFunction('myAccount',async()=>{await as(1);return (await db.query("select data,revision from public.pioneer_data where user_id='"+auth(1)+"'")).rows[0]})
 page.on('dialog',async d=>{console.log('Warning',d.message());await d.accept()})
 await page.evaluate(async()=>{
 let ac=await window.myAccount()
 user19={id:'test'};enabled19=true;dirty194=false;conflict194=false;busy19=false;rev19=+ac.revision;s.arcade24=clean24(ac.data.arcade24);base19=signature19(safe19())
 ready253=async()=>true;section24=0;tab('arcade');play24(18)
 })
 await page.locator('.choices31 button').first().click()
 await page.waitForSelector('.snake31')
 await page.keyboard.press('ArrowRight')
 await page.waitForTimeout(2450)
 await page.waitForSelector('#body24 .stage24 h2')
 const verifiedScore=await page.evaluate(async()=>[kit24().scores[90],(await window.myAccount()).data.arcade24.scores[90]])
 assert.ok(verifiedScore[0]>=1 && verifiedScore[0]<=3)
 assert.equal(verifiedScore[0],verifiedScore[1])
 for(let n=0;n<2;n++){
 let before=await page.evaluate(()=>{let v=kit24().coins;play24(10,true,true);return v})
 await page.waitForSelector('.practice26',{timeout:4500})
 let answer=await page.evaluate(()=>last26);await page.waitForTimeout(1100);await page.keyboard.type(answer);await page.keyboard.press('Enter')
 await page.waitForSelector('#body24 .stage24 h2',{timeout:4500})
 assert.deepEqual(await page.evaluate(async()=>[kit24().coins,(await window.myAccount()).data.arcade24.coins]),[before+100,before+100])}
 await page.evaluate(([code,date])=>{share32({name:'Alicia',code},'share',date)},[to.code,day])
 let share=page.locator('dialog[open] .util32').last()
 await share.getByText('Review',{exact:true}).click()
 await share.getByText(/Select a friend and add/).waitFor()
 await share.locator('select').first().selectOption('19')
 await share.locator('select').last().selectOption('20')
 await share.getByText('Add times',{exact:true}).click()
 await share.getByText('Review',{exact:true}).click()
 assert.match(await share.innerText(),/9:00 AM/)
 await share.getByText('Send availability',{exact:true}).click()
 await page.waitForSelector('.circle32')
 assert.ok((await inbox(2)).some(x=>x.kind==='share'&&x.slots?.join(',')==='18,19'))
 await page.evaluate(()=>{clearDialogs32();user19=null})
 assert.deepEqual(errors,[])
 if(width===390)console.log('Visible combinations',await page.evaluate(async()=>{
 let canvas=document.createElement('canvas');canvas.width=canvas.height=140;let ctx=canvas.getContext('2d',{willReadFrequently:true})
 async function render(a,w){
 let img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(dress24(a,w).replace('<svg ','<svg width="140" height="140" xmlns="http://www.w3.org/2000/svg" '));await img.decode()
 ctx.clearRect(0,0,140,140);ctx.drawImage(img,0,0);return new Uint32Array(ctx.getImageData(0,0,140,140).data.buffer)}
 let fields=Object.assign({},...Object.values(avGroups18)),n=0
 for(let look of ['Female','Male'])for(let hair of [...new Set(options40('hair',[...Object.keys(cuts30),...fields.hair,'Fade','Buzz cut','Side part','Textured crop'],{look})),25,26,45,2,7]){
 let v={...avatarDefaults18,look,hair:typeof hair==='string'?hair:'Short'},w=typeof hair==='number'?[hair]:[],base=await render(v,w)
 for(let [key,items] of Object.entries({headphones:[true],bow:[true],pin:fields.pin,earrings:fields.earrings,hat:fields.hat,glasses:fields.glasses,crown37:[35,16,17,18,19],premium:[0,1,4,6,8,10,13,27,28,29,30,41]})){
 for(let x of items.filter(x=>x&&x!=='None')){
 let trial=key==='premium'?await render(v,[...w,x]):await render({...v,[key]:x},w)
 let pixels=0;for(let j=0;j<base.length;j++)if(base[j]!==trial[j])pixels++
 if(pixels<5)throw Error('hidden '+[look,hair,key,x,pixels]);n++
 }}}
 return n
 }))
 console.log(width,'passed')
 await page.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})