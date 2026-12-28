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
 const rpc=async(i,op,args={},name='pc_circle32')=>{await as(i);try{return (await db.query('select public.'+name+'($1,$2::jsonb) as answer',[op,args])).rows[0].answer}catch(e){throw Error(op+': '+e.message+' '+e.where)}}
 await exec('set role authenticated')
 let a=await rpc(1,'join',{name:'A'}),z=await rpc(2,'join',{name:'A'}),third=await rpc(3,'join',{name:'C'})
 assert.ok(a.code!==z.code)
 let to={code:z.code},from={code:a.code}
 await rpc(1,'request',to);await rpc(1,'accept',to)
 assert.ok((await rpc(1,'profile',to)).unavailable)
 await rpc(2,'accept',from)
 assert.ok((await rpc(1,'profile',to)).look.wear.includes(21))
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
 const rev=async i=>(await db.query("select revision from public.pioneer_data where user_id='"+auth(i)+"'")).rows[0].revision
 await exec('set role authenticated')
 let gift={...to,price:item.price,item:item.i,note:'Enjoy!',rev:1}
 await assert.rejects(game(1,'gift',{...gift,price:1}))
 let bought=await game(1,'gift',gift)
 assert.equal(bought.kit.coins,9000-item.price)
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
 console.log('Social interactions, private intersection, wallet, challenge and milestones passed')
  const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']})
 try{
 for(const width of [390,1366]){
 const page=await b.newPage({viewport:{width,height:840},hasTouch:width<600})
 let errors=[];page.on("console",m=>{if(m.type()==="log")console.log(m.text())})
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 await page.route('**/*',r=>/^http:\/\/localhost\/(planner32|circle32|friends32|qr32)\.js/.test(r.request().url())?r.fulfill({contentType:'text/javascript',body:fs.readFileSync(new URL(r.request().url()).pathname.slice(1),'utf8')}):r.request().url()==='http://localhost/'?r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('\ninitCloud19();','\noverlay183("Test");guestMode191();')}):r.abort())
 page.setDefaultTimeout(6000)
 await page.goto('http://localhost/')
 await page.locator('#boot18 button').filter({hasText:'Start a new planner'}).click()
 await page.waitForSelector('.dash23')

 async function shot(name,loc=page){let buf=await loc.screenshot({type:'jpeg',quality:68});let data=buf.toString('base64');for(let i=0;i<data.length;i+=3000)console.log('SHOT'+name+' '+data.slice(i,i+3000))}
 await page.exposeFunction('apiTest',async (name,{op,args})=>({data:await rpc(1,op,args,name)}))
 await page.evaluate(async()=>{user19={id:'test'};client19={rpc:window.apiTest};await circle32()})
 await page.waitForSelector('.circle32 .id32')
 if(width===390)await shot('friends')
 await page.locator('.id32 button').click()
 await page.waitForSelector('dialog[open] .util32>svg')
 await page.evaluate(()=>document.querySelector('dialog[open] .util32>svg').closest('dialog').close())
 await page.locator('.circle32 .item32').filter({hasText:'Alicia'}).click()
 await page.waitForSelector('dialog[open] .util32 h2:text("Alicia")')
 assert.equal(await page.locator('.circle32 .id32').count(),2)
 await page.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());user19=null})
 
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
 await page.waitForTimeout(1800)
 await page.waitForSelector('#body24 .stage24 h2')
 assert.equal(await page.evaluate(()=>kit24().scores[90]),1)
 await page.evaluate(()=>{share32({name:'Alicia',code:'test'},'share',today22());clearDialogs32();user19=null})
 

assert.deepEqual(errors,[])
 console.log(width,'passed')
 await page.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})