const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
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
 if(width===390)await shot('dash')
 await page.evaluate(()=>{
 tab('arcade')
 if(lineup30.length!==18||lineup30.includes(20)||document.querySelector('.order30'))throw Error('lineup')
 for(let j of lineup30){
 for(let i=0;i<4;i++){
 play24(j);document.querySelectorAll('.choices31 button')[i].click()
 if(!$('play24')||choice31!==i)throw Error('start '+j)
 for(let [r,x] of [[.25,0],[.5,.25],[.75,.5],[1,1],[1.5,1.25],[2,1.5]])if(reward242(j,i,target242(j,i)*r)!==Math.round(tiers30[i]*x))throw Error('reward '+j)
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
 if(g===18||g===19)await page.locator('.center30 button').last().tap()
 }
 }
 await page.reload();await page.waitForSelector('.dash23');assert.equal(await page.evaluate(()=>s.prefs.avatar.clothing),'Dots')
 assert.deepEqual(errors,[])
 console.log(width,'passed')
 await page.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})