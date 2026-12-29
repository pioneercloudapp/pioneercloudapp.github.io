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
 for(let [g,score,attempt,pay] of [[12,0,true,20],[21,0,false,0],[21,0,true,20],[10,100,false,100],[10,100,false,100]]){
 let {token}=await game(1,'start',{game:g,level:3,rev:await rev(1)});await age()
 assert.equal((await game(1,'finish',{token,score,attempt})).pay,pay)
 await assert.rejects(game(1,'finish',{token,score,attempt}))}
 console.log('Social interactions, private intersection, wallet, challenge and milestones passed')
  if(process.env.GITHUB_SHA && process.env.GITHUB_REF_NAME==='pioneer-v29-review' && require('node:child_process').execFileSync('git',['log','-1','--pretty=%s'],{encoding:'utf8'}).trim()==='Compare published v30.3 with the tested files and repeat regression checks'){
 for(let attempt=0;attempt<18;attempt++){
 try{
  for (let file of ["qr32.js","planner32.js","circle32.js","friends32.js","index.html"]) {
 let res=await fetch('https://pioneercloudapp.github.io/'+file+'?verify=bc75382748',{cache:'no-store'})
 assert.equal(res.status,200,file)
 assert.ok(Buffer.from(await res.arrayBuffer()).equals(fs.readFileSync(file)),file+' content mismatch')
 console.log(file,'live bytes passed')
 }

 break
 }catch(err){if(attempt===17)throw err;await new Promise(done=>setTimeout(done,6000))}
 }
 }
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

 async function shot(name,loc=page){let buf=await loc.screenshot({type:'jpeg',quality:68});let data=buf.toString('base64');for(let i=0;i<data.length;i+=3000)console.log('SHOT'+name+' '+data.slice(i,i+3000))}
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
 cat(3);let sub=root.querySelector('select')
 ok(!/snow|tint|color/i.test(sub.textContent),'compact menu')
 for(let k of ['bow','glasses','pin','hat','headphones','scarf']){
 let menu=root.querySelector('select');menu.value=k;menu.onchange()
 let b=[...root.querySelectorAll('.options30 button')].filter(b=>!b.disabled).at(-1)
 b.click();ok(root.querySelector('.swatch31 button'),'palette '+k)
 let a=root.querySelector('.portrait30').innerHTML;root.querySelectorAll('.swatch31 button')[2].click()
 ok(root.querySelector('.portrait30').innerHTML!==a,'color '+k)
 }
 cat(2);[...root.querySelectorAll('.options30 button')].find(b=>b.textContent.includes('Polka')).click()
 ok(s.prefs.avatar.clothing==='Dots','shirt')
 })
 if(width===390)await shot('style')
 await page.evaluate(()=>{document.querySelector('.full30').close();tab('home');scrollTo(0,0)})
 for(const lang of ['es','en']){
 await page.evaluate(lang=>{s.prefs.lang=lang;theme();tab('home');scrollTo(0,0)},lang)
 await page.waitForTimeout(250)
 assert.equal(await page.locator('.hero .offer30').count(),0)
 assert.ok((await page.locator('.hero').boundingBox()).height<515)
 await shot('hero'+lang+width,page.locator('.hero'))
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
 await page.locator('dialog[open] .exit35 span').click()
 await page.evaluate(()=>{let d=modal17('Long','<p style="height:2200px">Check</p>');d.scrollTop=1600})
 await page.waitForTimeout(350)
 assert.ok(await page.evaluate(()=>{let d=document.querySelector('dialog[open]'),r=d.querySelector('.exit35 span').getBoundingClientRect();return d.scrollTop>1000&&r.top>=0&&r.bottom<innerHeight&&document.elementFromPoint(r.x+15,r.y+15)===d.querySelector('.exit35 span')}))
 await page.locator('dialog[open] .exit35 span').click()
 await page.evaluate(()=>{section24=1;tab('arcade')
 let drop=monday241(new Date('2026-12-28T23:00Z'))
 if(drop.items.includes(31)||drop.items.length!==12||drop.items.at(-1)!==35||listPrice30(35,drop)!==1750)throw Error('hero')
 let h=$('body24');h.replaceChildren();shop30(h,kit24(),drop)
 let last=h.querySelector('.store30 article:last-child button')
 if(+last.dataset.fit34!==35)throw Error('last hero')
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
 for(let n=3;n<=8;n++)for(let j=0;j<80;j++){let {a,steps}=mix31(n,j+3)
 for(let [p,q] of steps){let c=a[p].at(-1);while(a[p].length&&a[p].at(-1)===c&&a[q].length<4)a[q].push(a[p].pop())}
 if(a.some(x=>x.length&&new Set(x).size!==1))throw Error('unsolvable')}
 for(let n of [9,13,17,21])for(let j=0;j<30;j++){let a=maze30(n),q=new Set([n+1]);for(let p of q)for(let d of [-n,1,n,-1])if(a[p+d]===0)q.add(p+d);if(!q.has(n*n-n-2))throw Error('maze')}
 tab('home');tour30();let count=0;while(document.querySelector('.tip30')&&count++<17)document.querySelector('.tip30 button:last-child').click()
 if(count!==14)throw Error('tour '+count)
 tab('arcade')
 })
 if(width===390){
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
 edit(id);let sel=document.querySelector('.tools32 select');sel.value=2;sel.onchange();f=$('dt').form;ok(!editId&&$('st').value==='planned'&&$('sessionNotes28').value==='private note','duplicate')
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
 if(width===390)await shot('wear',page.locator('#art36'))
 await page.evaluate(()=>{document.getElementById('art36').remove();let k=kit24();k.coins=12000;k.owned=[];k.wear=[];s.arcade24=k;section24=1;tab('arcade');document.querySelector('.pack248 .primary').click()})
 await page.waitForTimeout(250)
 await page.evaluate(()=>{if(!monday241().bundle.every(i=>kit24().owned.includes(i)))throw Error('bundle missing');studio30()})
 await page.locator('.purchased36').click()
 await page.locator('.wear36').click()
 await page.evaluate(()=>{if(!monday241().bundle.every(i=>kit24().wear.includes(i)))throw Error('wear missing')})
 if(width===390)await shot('owned')
 await page.evaluate(()=>document.querySelector('dialog[open]').close())
 await page.reload();await page.waitForSelector('.dash23')
 await page.evaluate(()=>{if(!monday241().bundle.every(i=>kit24().wear.includes(i)))throw Error('saved bundle missing')})
 ;await page.exposeFunction('apiTest',async (name,{op,args})=>({data:await rpc(1,op,args,name)}))
 await page.evaluate(async()=>{user19={id:'test'};client19={rpc:window.apiTest};await circle32()})
 await page.waitForSelector('.circle32 .id32')
 await page.locator('.circle32 button').filter({hasText:'Requests'}).click()
 await page.evaluate(()=>Array.from(document.querySelectorAll('dialog[open]')).at(-1).close())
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
 await page.waitForTimeout(2400);await page.locator('#exit24 .primary').click()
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
 await page.evaluate(()=>{share32({name:'Alicia',code:'test'},'share',today22());clearDialogs32();user19=null})
 assert.deepEqual(errors,[])
 console.log(width,'passed')
 await page.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})