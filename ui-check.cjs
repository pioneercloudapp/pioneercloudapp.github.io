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
 // more tests
 assert.deepEqual(errors,[])
 await page.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})