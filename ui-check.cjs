const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 if(fs.readFileSync('index.html','utf8').includes('<meta name="pc-version" content="29.0">')&&process.env.GITHUB_SHA){
 const response=await fetch('https://pioneercloudapp.github.io/?release=ed24e32f1',{cache:'no-store'})
 assert.ok(response.ok,'Public site unavailable')
 const live=await response.text()
 assert.ok(live.includes('<meta name="pc-version" content="29.0">'),'Unexpected live version')
 assert.ok(live===fs.readFileSync('index.html','utf8'),'Public HTML differs from tested release')
 console.log('Live HTML matches the tested 29.0 release')
 }
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']})
 try{
 for(const width of [390,1366]){
 const page=await b.newPage({viewport:{width,height:840},hasTouch:width<600})
 let errors=[];page.on("console",m=>{if(m.type()==="log")console.log(m.text())})
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 await page.route('**/*',r=>r.request().url()==='http://localhost/'?r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('\ninitCloud19();','\noverlay183("Test");guestMode191();')}):r.abort())
 page.setDefaultTimeout(6000)
 await page.goto('http://localhost/')
 await page.locator('#boot18 button').filter({hasText:'Start a new planner'}).click()
 await page.waitForSelector('.dash23')
 console.log(width,'home ready')
 for(const k of ['planner','visits','resources','settings','arcade','home'])await page.evaluate(k=>tab(k),k)
 await page.evaluate(()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 tab('planner')
 check($('dt').form.elements.freq30,'repeat')
 const f=$('dt').form
 $('dt').value=ym(4)+'-01';f.elements.freq30.value='1';cycle30(f.elements.freq30);f.elements.until30.value=ym(4)+'-03'
 $('type').value=types[0];$('sessionNotes28').value='Private <note>\nline'
 saveSession({preventDefault(){},target:f})
 check(s.events.length===3,'series creation')
 edit(s.events[1].id)
 let form=$('dt').form;form.elements.scope30.value='next';cycle30(form.elements.scope30);$('sessionNotes28').value='updates'
 saveSession({preventDefault(){},target:form});check(s.events.length===3&&s.events[0].notes28.includes('<note>'),'series edit')
 planDialog29(4);let dlg=document.querySelector('dialog[open]'),task=dlg.querySelector('form')
 task.elements.notes.value='One\nTwo';task.requestSubmit()
 check(plans29().length===1&&document.querySelector('.note30'),'personal')
 availability30();check(document.querySelectorAll('.rail30 button').length===48,'availability');document.querySelector('dialog[open]').close()
 tab('arcade')
 check(document.querySelectorAll('.cards30 .card30').length===19,'arcade count')
 for(let j of lineup30){console.log('start game',j);play24(j,true);stop24()}
 section24=1;pick24=null;arcade24();check(document.querySelectorAll('.store30 article').length===12,'shop')
 let k=kit24();k.coins=8000;s.arcade24=k;save();window.confirm=()=>true;pick24=21;arcade24();document.querySelector('.fit24 button.primary').click();check(kit24().owned.includes(21),'purchase')
 section24=0;pick24=null;tab('home')
 editAvatar18();check(document.querySelector('dialog[open]'),'avatar');document.querySelector('dialog[open]').close()
 book30();document.querySelector('dialog[open]').close()
 s.prefs.lang='es';save();tab('planner');tab('arcade')
 })
 await page.reload()
 await page.waitForSelector('.dash23')
 assert.equal(await page.evaluate(()=>s.events.length),3)
 assert.equal(await page.evaluate(()=>kit24().owned.includes(21)),true)
 await page.evaluate(async()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const click=selector=>{const btn=document.querySelector(selector);check(btn,selector);btn.click()}
 const key=k=>window.dispatchEvent(new KeyboardEvent('keydown',{key:k}))
 for(const t of ['home','planner','visits','resources','arcade','settings']){
 tab(t);check(document.documentElement.scrollWidth<=innerWidth+2,'overflow '+t+' '+document.documentElement.scrollWidth)}
 tab('home')
 check(document.querySelector('.hub30'),'home')
 tour30();let count=0;while(document.querySelector('.tip30')&&count++<16)click('.tip30 button:last-child')
 check(count===14,'tour '+count)
 editAvatar18()
 let root=document.querySelector('.studio30')
 let btn=root.querySelectorAll('.chips30 button')
 btn[1].click();btn[0].click();btn[2].click()
 for(let i=0;i<8;i++)root.querySelectorAll('.categories30 button')[i].click()
 check(root.querySelector('.options30 button'),'saved outfits');click('.portrait30');document.querySelector('.zoom30').close();root.closest('dialog').close()
 tab('planner');click('.dates30 button:nth-child(2)');check(document.querySelector('.calendar.dots30'),'color only')
 availability30();click('.rail30 button:nth-child(19)');click('.rail30 button:nth-child(20)');click('.avail30 .chips30 button:nth-child(2)');click('.rail30 button:nth-child(21)')
 document.querySelector('dialog[open] .avail30').closest('dialog').close();availability30()
 check(document.querySelectorAll('dialog[open] .rail30 [data-mark="1"]').length===2,'available dates')
 check(document.querySelectorAll('dialog[open] .rail30 [data-mark="2"]').length===1,'busy dates')
 document.querySelector('dialog[open] .avail30').closest('dialog').close()
 let k=kit24(),bonus=0
 for(let j of lineup30){
 let level=j===19?2:control30(j),target=target242(j,level),base=base30(j,level)
 for(let [ratio,mult] of [[0,0],[.5,.25],[.75,.5],[1,1],[1.5,1.25],[2,1.5]])check(reward242(j,level,target*ratio)===Math.round(base*mult),'reward '+j)
 bonus+=mark30(k,j);check(!mark30(k,j),'double')}
 check(bonus===200,'milestones')
 let prev=monday241(new Date('2026-12-28T22:59:59Z')),next=monday241(new Date('2026-12-28T23:00:00Z'))
 check(listPrice30(21,next)===2*listPrice30(21,prev)&&next.items.includes(21),'return price')
 tab('arcade')
 for(let n of [9,13,17])for(let i=0;i<40;i++){
 let cells=maze30(n),q=new Set([n+1]);for(let p of q)for(let d of [-1,1,n,-n])if(!cells[p+d])q.add(p+d)
 check(q.has(n*n-n-2),'maze exit')}
 play24(19,true)
 let maze=[...document.querySelectorAll('.board30 div')],n=Math.sqrt(maze.length),paths=new Map([[n+1,[]]])
 for(let [p,path] of paths)for(let [i,d] of [-n,1,n,-1].entries())if(!paths.has(p+d)&&!maze[p+d].className)paths.set(p+d,[...path,i])
 let coins=kit24().coins
 for(let i of paths.get(n*n-n-2))key(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][i])
 check(kit24().coins===coins+80,'timed maze '+kit24().coins+' '+coins)
 for(let lv=0;lv<3;lv++){
 play24(20,true)
 const move=(i,n)=>{click('.park30 button:nth-child('+(i+1)+')');for(let j=0;j<Math.abs(n);j++)key(n<0?'ArrowLeft':'ArrowRight')}
 if(lv){move(3,-2);move(2,-2)}
 move(1,2);move(0,4);check(!$('play24'),'parking '+lv)
 play24(22,true)
 const pour=(a,b)=>{for(let j of [a,b])click('.bottles30 button:nth-child('+(j+1)+')')}
 let count=lv+2;pour(0,count);for(let j=count-1;j>0;j--)pour(j,(j+1)%count)
 pour(count,1);check(!$('play24'),'sort '+lv)
 }
 let prevBal=kit24().coins
 play24(10,true)
 const lang=vt(0,1),bank=bank26(lang)
 for(const letter of bank[Math.floor(Date.parse(eastern250())/86400000)%bank.length])key(letter)
 key('Enter')
 await new Promise(ok=>setTimeout(ok,1050))
 check(kit24().coins===prevBal+800&&currentWord249()?.done,'word completion '+(kit24().coins-prevBal))
 play24(10,true);check(kit24().coins===prevBal+800&&!$('play24'),'duplicate word')
 check(kit24().extra30.passes.length===1,'reward')
 section24=1;shopFilter30=0;pick24=null;arcade24()
 let nextItem=monday241().items.find(i=>!kit24().owned.includes(i))
 pick24=nextItem;arcade24()
 click('.coupon30 input')
 let before=kit24().coins,button=document.querySelector('.fit24 button.primary')
 window.confirm=()=>true;button.click();button.click()
 check(kit24().coins===before-Math.round(listPrice30(nextItem)/2),'one discounted purchase')
 check(kit24().extra30.spent.length===1,'one redemption')
 ledger30();check(document.querySelector('.ledger30 .row'),'history');document.querySelector('.ledger30').closest('dialog').close()
 section24=0;tab('arcade')
 await challenge251()
 let quiz=document.querySelector('dialog[open] .quiz251')
 quiz.querySelector('.gems27 input').value='Salmo 23:1'
 await quiz.querySelector('.gems27 button').onclick()
 let coinsNow=kit24().coins
 check(kit24().extra30.points===100,'gem points')
 await quiz.querySelector('button.primary').onclick()
 await new Promise(resolve=>setTimeout(resolve,150))
 let choices=picks251(eastern250(),'guest')[0].choices
 await quiz.querySelectorAll('button')[choices.findIndex(i=>i.ok)].onclick()
 check(kit24().extra30.points===200&&kit24().coins===coinsNow,'quiz points')
 quiz.closest('dialog').close();await challenge251()
 check(kit24().extra30.points===200&&kit24().challenge251.step===1,'challenge reopen')
 document.querySelector('dialog[open] .quiz251').closest('dialog').close()
 s.prefs.mode='light';save()
 for(const t of ['home','planner','visits','resources','settings','arcade']){
 tab(t);check(document.documentElement.scrollWidth<=innerWidth+2,'light overflow '+t)}
 section24=0;tab('arcade')
 let blank=kit24();blank.daily249=null;blank.wordDays248=['',''];s.arcade24=blank
 user19={id:'test-user'};rev19=8;enabled19=true;dirty194=false;conflict194=false;busy19=false;base19=signature19(safe19())
 const first=bank[0],second=bank[1];let calls=0,issue=''
 client19={rpc:async(name,args)=>{
 const k=kit24(),i=calls++
 if(name!=='pc_guess29'||args.p_try!==i||args.p_guess!==[first,second][i]||args.p_rev!==8+i)issue='rpc args'
 k.daily249={date:eastern250(),lang,rows:[first,second].slice(0,i+1),marks:[[1,2,1,1,1],[3,3,3,3,3]].slice(0,i+1),done:i===1,paid:i===1?300:0,answer:i===1?second:null}
 if(i===1){k.wordDays248=[eastern250(),eastern250()];k.coins+=300}
 return {data:{kit:k,revision:args.p_rev+1}}
 }}
 const initial=kit24().coins
 play24(10,true)
 for(let word of [first,second]){
 for(let char of word)key(char)
 key('Enter');key('Enter')
 await new Promise(r=>setTimeout(r,180))
 if(word===first)check(calls===1&&currentWord249()?.rows.length===1&&document.querySelector('.letters248 [data-state="2"]'),'signed round resume '+calls+' '+$('left24')?.textContent)
 }
 check(!issue&&calls===2&&currentWord249()?.done&&kit24().coins===initial+300,'signed result '+calls+' '+issue)
 user19=null
 console.log('extended checks passed',innerWidth)
 })
 assert.deepEqual(errors,[])
 await page.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})