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
 const ok=(v,k)=>{if(!v)throw Error(k)}
 const old=monday241(new Date("2026-12-28T22:59:59Z")),drop=monday241(new Date("2026-12-28T23:00:00Z"))
 ok(drop.items.length===12&&drop.items.filter(i=>old.items.includes(i)).join()==='21','rotation')
 ok(listPrice30(21,drop)===3000&&listPrice30(21,old)===1500&&drop.bundle.every(i=>drop.items.includes(i)&&i!==21),'price')
 const orig=monday241;monday241=()=>({...drop,next:new Date(Date.now()+200000)})
 const k=kit24();k.coins=20000;k.owned=[21,0];s.arcade24=k;save();section24=1;pick24=null;tab('arcade')
 ok(document.querySelectorAll('.store30 article').length===12,'grid')
 pick24=21;arcade24();document.querySelector('.fit24 button.primary').click();ok(kit24().coins===20000&&kit24().wear.includes(21),'Misty')
 window.confirm=()=>true
 for(let i of drop.items.slice(1)){pick24=i;arcade24();let btn=document.querySelector('.fit24 button.primary');btn.click();btn.click();ok(kit24().owned.filter(x=>x===i).length===1,'purchase '+i)}
 ok(kit24().coins===20000-drop.items.slice(1).reduce((s,i)=>s+listPrice30(i,drop),0),'charges')
 pick24=null;arcade24()
 if(innerWidth<600)ok(document.documentElement.scrollWidth<=innerWidth,'overflow')
 let sample=document.createElement('div');sample.id='sample';sample.style='display:grid;grid-template-columns:repeat(4,1fr);background:#201829;width:760px;padding:10px;gap:8px'
 for(let j=0;j<8;j++){let v={...avatarDefaults18,hairColor:j%2?'#9c5742':'#57312c',reward244:[0,1,100,201,200,101,1,0][j]};sample.insertAdjacentHTML('beforeend',dress24(v,[j%2?26:25,j%2?31:32,j%3?33:34,j%3?24:21,27,28,29,30]))}
 for(let i of [21,24,33,34])sample.insertAdjacentHTML('beforeend',piece253(i))
 if(innerWidth>600)document.body.prepend(sample)
 })
 if(width>600)await shot('pets',page.locator('#sample'))
 else await shot('mobile',page.locator('.store30'))
 await page.reload();await page.waitForSelector('.dash23');assert.equal(await page.evaluate(()=>kit24().owned.length),13)
 assert.deepEqual(errors,[])
 console.log(width,'passed')
 await page.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})