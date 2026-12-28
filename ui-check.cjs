const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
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
 await page.evaluate(()=>{tab('planner');openMin31();$('type').value=types[0];duration28('hrs',5);$('dt').value=ym(4)+'-01';$('sessionNotes28').value='private note';dates32($('dt').form)})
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
 saveTemplate32(f);ok(local30('templates',[]).length===1,'templates')
 saveSession({target:f,preventDefault(){}})
 ok(s.events.length===4&&s.events.every(x=>x.status==='planned'&&x.h===5&&x.time==='09:00'),'multi save')
 ok(!ics32(s.events,false).includes('private note')&&ics32(s.events,true).includes('private note')&&ics32(s.events,true).includes('VALARM'),'privacy')
 let id=s.events[0].id;edit(id);removeEvent();ok(s.events.length===3&&bin32().length===1,'trash')
 trash32();document.querySelector('dialog[open] input').click();document.querySelector('dialog[open] .item32').click()
 ok(s.events.length===4&&bin32().length===0&&s.events.find(x=>x.id===id).notes28==='private note','restore')
 edit(id);let sel=document.querySelector('.tools32 select');sel.value=3;sel.onchange();f=$('dt').form;ok(!editId&&$('st').value==='planned'&&$('sessionNotes28').value==='private note','duplicate')
 $('dt').value=ym(4)+'-15';saveSession({target:f,preventDefault(){}})
 ok(s.events.length===5,'duplicate save')
 planDialog29(4);let form=document.querySelector('dialog[open] form');form.elements.date.value=ym(4)+'-15';form.elements.notes.value='training';form._multi=[ym(4)+'-15',ym(5)+'-12'];form.requestSubmit();ok(plans29().length===2,'workouts')
 planDialog29(0);form=document.querySelector('dialog[open] form');form.elements.date.value=ym(4)+'-15';form.elements.label29.value='Weekly';form.elements.freq30.value='2';cycle30(form.elements.freq30);form.requestSubmit()
 ok(plans29().length>25,'weekly')
 search32();let q=document.querySelector('dialog[open] input[type=search]');q.value='weekly';q.oninput();ok(document.querySelector('dialog[open] .item32'),'search');q.closest('dialog').close()
 put30('hours-'+today22(),Array(48).fill(1));let v=pack32();ok(v.private32.templates.length===1&&v.private32['hours-'+today22()].length===48&&!v._cloud194&&parse183(v),'backup')
 notices32();document.querySelector('dialog[open]').close();tab('settings')
 })
 await page.reload();await page.waitForSelector('.dash23');assert.equal(await page.evaluate(()=>s.events.length),5)
 assert.deepEqual(errors,[])
 console.log(width,'passed')
 await page.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})