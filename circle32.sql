create schema if not exists pc_circle;
revoke all on schema pc_circle from public,anon,authenticated;
create table pc_circle.members(
 id uuid primary key references auth.users(id) on delete cascade,
 code text not null unique default ('CLD-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,10))),
 label text not null check(char_length(label) between 1 and 30),enabled boolean not null default true,
 requests boolean not null default true,badge int,flag text, profile jsonb not null default '{}');
create table pc_circle.links(
 a uuid references pc_circle.members on delete cascade,b uuid references pc_circle.members on delete cascade,
 sender uuid not null,status text not null check(status in ('pending','friends')),created timestamptz default now(),
 primary key(a,b),check(a<b and sender in(a,b)));
create table pc_circle.blocks(
 owner_id uuid references pc_circle.members on delete cascade, peer uuid references pc_circle.members on delete cascade,
 primary key(owner_id,peer),check(owner_id<>peer));
create table pc_circle.throttle(uid uuid references pc_circle.members on delete cascade,day date,cnt int, primary key(uid,day));
alter table pc_circle.members enable row level security;
alter table pc_circle.links enable row level security;
alter table pc_circle.blocks enable row level security;
alter table pc_circle.throttle enable row level security;
revoke all on all tables in schema pc_circle from public,anon,authenticated;
create function pc_circle.friends(u uuid,v uuid) returns boolean language sql stable set search_path='' as $$
 select exists(select 1 from pc_circle.links l join pc_circle.members x on x.id=l.a join pc_circle.members y on y.id=l.b where l.a=least(u,v) and l.b=greatest(u,v) and l.status='friends' and x.enabled and y.enabled)
 and not exists(select 1 from pc_circle.blocks where (owner_id,peer) in ((u,v),(v,u)))$$;
create function pc_circle.look32(u uuid) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('avatar',coalesce((select jsonb_object_agg(key,value) from jsonb_each(coalesce(data#>'{prefs,avatar}','{}')) where key=any(array['skin','hairColor','hair','look','eyes','brows','hat','glasses','bow','earrings','headphones','facial','clothing','shirt','bg','shape30','mark30','blush30','lights30','mood30','chain30','pin','freckles','scarf','dotTint31','hatTint','pinTint','bowTint','framesTint','tieTint','scarfTint','phonesTint']) and jsonb_typeof(value) in ('string','boolean') and (value#>>'{}') ~ '^[a-zA-Z#0-9 -]{1,40}$'),'{}'),
 'wear',coalesce((select jsonb_agg(x) from jsonb_array_elements(coalesce(data#>'{arcade24,wear}','[]')) x where jsonb_typeof(x)='number' and (data#>'{arcade24,owned}') @> jsonb_build_array(x)),'[]')) from public.pioneer_data where user_id=u
$$;
create function public.pc_circle32(op text,args jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();v uuid;me pc_circle.members;other pc_circle.members;link pc_circle.links;nm text:=trim(args->>'name');a1 uuid;b1 uuid;lim int;reply jsonb;day1 date:=(now() at time zone 'America/New_York')::date;
begin
 if u is null then raise exception 'sign in';end if;
 if op='join' then
 if nm is null or char_length(nm) not between 1 and 30 or nm ~ '[[:cntrl:]]' then raise exception 'name required';end if;
 insert into pc_circle.members(id,label) values(u,nm) on conflict(id) do update set enabled=true,label=excluded.label;
 end if;
 select * into me from pc_circle.members where id=u;
 if not found or not me.enabled then return jsonb_build_object('enabled',false);end if;
 if op='leave' then
 update pc_circle.members set enabled=false,requests=false,profile='{}',badge=null,flag=null where id=u;
 delete from pc_circle.links where u in(a,b);
 return jsonb_build_object('enabled',false);
 elsif op='update' then
 if nm is null or char_length(nm) not between 1 and 30 or nm ~ '[[:cntrl:]]' then raise exception 'name required';end if;
 update pc_circle.members set label=nm,requests=coalesce((args->>'requests')::boolean,false),flag=case when args->>'flag' in ('sun','moon','strawberry','cherry','heart') then args->>'flag' end,
 badge=case when (args->>'badge')::int in (13,18,19,21,22) and exists(select 1 from public.pioneer_data where user_id=u and (data#>'{arcade24,extra30,wins}') @> jsonb_build_array((args->>'badge')::int)) then (args->>'badge')::int end where id=u returning * into me;
 elsif op not in ('join','list') then
 if op='request' then
 insert into pc_circle.throttle values(u,day1,1) on conflict(uid,day) do update set cnt=pc_circle.throttle.cnt+1 returning cnt into lim;
 if lim>30 then return '{"limited":true}';end if;end if;
 select * into other from pc_circle.members where code=upper(trim(args->>'code'));
 v:=other.id;
 if v is null or u=v then return '{"unavailable":true}';end if;
 a1:=least(u,v);b1:=greatest(u,v);
 perform 1 from pc_circle.members where id in(a1,b1) order by id for update;
 if op='block' then
 insert into pc_circle.blocks values(u,v) on conflict do nothing;delete from pc_circle.links where a=a1 and b=b1;
 elsif op='unblock' then delete from pc_circle.blocks where owner_id=u and peer=v;
 else
 if not other.enabled or exists(select 1 from pc_circle.blocks where (owner_id,peer) in ((u,v),(v,u))) then return '{"unavailable":true}';end if;
 select * into link from pc_circle.links where a=a1 and b=b1;
 case op
 when 'request' then
 if not other.requests or link.a is not null then return '{"unavailable":true}';end if;
 insert into pc_circle.links(a,b,sender,status) values(a1,b1,u,'pending');
 when 'accept' then update pc_circle.links set status='friends' where a=a1 and b=b1 and sender=v and status='pending';
 when 'cancel' then delete from pc_circle.links where a=a1 and b=b1 and sender=u and status='pending';
 when 'decline' then delete from pc_circle.links where a=a1 and b=b1 and sender=v and status='pending';
 when 'remove' then delete from pc_circle.links where a=a1 and b=b1 and status='friends';
 when 'profile' then
 if not pc_circle.friends(u,v) then return '{"unavailable":true}';end if;
 return jsonb_build_object('code',other.code,'name',other.label,'badge',other.badge,'flag',other.flag,'look',pc_circle.look32(v));
 else raise exception 'unknown';end case;
 end if;end if;
 return jsonb_build_object('enabled',true,'code',me.code,'name',me.label,'flag',me.flag,'badge',me.badge,'requests',me.requests,
 'links',coalesce((select jsonb_agg(jsonb_build_object('name',m.label,'code',m.code,'status',case when l.status='friends' then 'friends' when l.sender=u then 'sent' else 'received' end,'at',l.created) order by l.created desc) from pc_circle.links l join pc_circle.members m on m.id=case when l.a=u then l.b else l.a end where u in(l.a,l.b) and m.enabled),'[]'),
 'blocked',coalesce((select jsonb_agg(m.code) from pc_circle.blocks b join pc_circle.members m on m.id=b.peer where b.owner_id=u),'[]'));
end;$$;
revoke all on function public.pc_circle32(text,jsonb) from public,anon;
grant execute on function public.pc_circle32(text,jsonb) to authenticated;
revoke execute on all functions in schema pc_circle from public,anon,authenticated;