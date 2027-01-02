// Planner utilities. Personal-only state stays inside this account's local storage partition.
function sheet32(title){
 let d=modal17(esc(title),'<div class="util32"></div>');d.querySelector('.cancel17').textContent=vt('‹ Back','‹ Atrás')
 return [d,d.querySelector('.util32')]
}
function field32(p,label,type,value=''){
 let wrap=node30('label',p,'',label),el=node30('input',wrap)
 el.type=type;if(type==='checkbox')el.checked=!!value;else el.value=value;return el
}
function select32(p,label,names,fn){
 let sel=node30('select',p);sel.setAttribute('aria-label',label)
 names.forEach((name,i)=>sel.add(new Option(name,i)));sel.onchange=()=>fn(+sel.value);return sel
}
function action32(p,name,fn){let b=button194(p,name,fn);b.className='item32';return b}
function stamp32(date,n){let d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function title32(x){return x.type?activityName(x.type):x.title}
function entries32(){return [...s.events,...plans29()].sort((a,b)=>a.date.localeCompare(b.date))}
function data32(f){
 let e=f.elements
 return f.classList.contains('task29')?{end32:e.end32.value,kind:+e.kind.value,time:e.time.value,title:e.label29.value.trim(),notes:e.notes.value}:{end32:e.end32.value,type:$('type').value,h:+$('hrs').value,credit:+$('sessionCredit').value,partner:$('partner').value,notes28:$('sessionNotes28').value,time:f.querySelector('[name=time32]').value}
}
function populate32(x,date){
 if(x.type){openMin31();$('type').value=x.type;duration28('hrs',x.h);duration28('sessionCredit',x.credit||0);$('partner').value=x.partner||'';$('sessionNotes28').value=x.notes28||'';$('st').value='planned';$('dt').value=date}
 else planDialog29(x.kind)
 let f=x.type?$('dt').form:[...document.querySelectorAll('dialog[open] form.task29')].at(-1)
 if(!x.type){let e=f.elements;e.date.value=date;e.label29.value=x.title;e.time.value=x.time||'';e.notes.value=x.notes||''}
 f._clone=true;f._remind=x.remind32;f.elements.end32.value=x.end32||''
 if(x.type)f.elements.time32.value=x.time||''
 ;(x.type?f.elements.time32:f.elements.time).dispatchEvent(new Event('input'))
 f.elements.end32.dispatchEvent(new Event('input'))
 f.scrollIntoView({block:'center'})
}
























function dates32(f){
 let x=data32(f),start=f.elements.date?.value||$('dt').value,chosen=new Set(f._multi||[]),i=Math.max(0,all().findIndex(j=>ym(j)===start.slice(0,7)))
 let [d,p]=sheet32(vt('Multiple dates','Varias fechas')),bar=node30('div',p,'row32'),cal=node30('div',p,'dates32')
 const color=x.type?activityColors(x.type)[0]:categories29()[x.kind][1]
 cal.style.setProperty('--mark',color)
 const days=vt(['Su','Mo','Tu','We','Th','Fr','Sa'],['Do','Lu','Ma','Mi','Ju','Vi','Sá'])
 const extra=node30('details',p);node30('summary',extra,'',vt('Select weekdays in a range','Elegir días de un período'))
 const from=field32(extra,vt('From','Desde'),'date',start),to=field32(extra,vt('Through','Hasta'),'date',ym(11)+'-31')
 let picks=node30('div',extra,'weekdays30'),set=new Set()
 days.forEach((name,j)=>chip30(picks,name,e=>{if(set.has(j))set.delete(j);else set.add(j);e.currentTarget.setAttribute('aria-pressed',set.has(j))}))
 action32(extra,vt('Add matching days','Añadir días'),()=>{for(let day=ym(0)+'-01';day<=ym(11)+'-31';day=stamp32(day,1))if(day>=from.value&&day<=to.value&&set.has(new Date(day+'T12:00').getDay()))chosen.add(day);draw()})
 let count=node30('p',p),ok=button194(p,vt('Use dates','Usar fechas'),()=>{
 f._multi=[...chosen].sort();f.elements.freq30.value=0;cycle30(f.elements.freq30)
 if(f._multi.length){(f.elements.date||$('dt')).value=f._multi[0];if(x.type)$('st').value='planned'}
 summary32(f);d.close()});ok.className='primary'
 function draw(){
 bar.replaceChildren();cal.replaceChildren()
 button194(bar,'‹',()=>{i--;draw()}).disabled=i===0;node30('b',bar,'',month212(i)+' '+ym(i).slice(0,4));button194(bar,'›',()=>{i++;draw()}).disabled=i===11
 for(let t of days)node30('small',cal,'',t)
 let first=ym(i)+'-01';for(let n=0;n<new Date(first+'T12:00').getDay();n++)node30('span',cal)
 for(let day=first;day.startsWith(ym(i));day=stamp32(day,1))chip30(cal,+day.slice(-2),()=>{if(chosen.has(day))chosen.delete(day);else chosen.add(day);draw()},chosen.has(day))
 count.textContent=chosen.size+vt(' dates',' fechas')+(x.type?' · '+fmt((x.h+x.credit)*chosen.size)+' h':'')
 }
 draw()
}
function summary32(f){
 let x=data32(f),n=f._multi?.length||0
 f.querySelector('.summary32').textContent=(n?n+vt(' dates',' fechas')+(x.type?' · '+fmt((x.h+x.credit)*n)+' h':''):'')+(f._remind?' ◷ '+f._remind.min+' min':'')
}
function enhance32(f,x){
 if(!f)return
 let old=f.querySelector('.tools32');old?.remove()
 let box=document.createElement('div');box.className='tools32';f.querySelector('.repeat30').before(box)
 f._multi=null;f._remind=x?.remind32
 times35(f,box,x)
 let row=node30('div',box,'row32')
 if(!x)button194(row,vt('Multiple dates','Varias fechas'),()=>dates32(f))
 const freq=f.elements.freq30,field=f.querySelector('.repeat30');field.hidden=!x?.series30
 if(!x?.series30)button194(row,vt('Repeat','Repetir'),()=>{field.hidden=!field.hidden;if(!field.hidden){f._multi=null;summary32(f);freq.focus()}else{freq.value=0;cycle30(freq)}})
 let more=select32(row,vt('More','Más'),[vt('More…','Más…'),vt('Reminder','Recordatorio'),...(x?[vt('Duplicate','Duplicar'),vt('Export','Exportar')]:[])],i=>{
 more.value=0

 if(i===1)reminder32(f)
 if(i===2){let draft={...data32(f),remind32:f._remind};f.closest('dialog')?.close();editId=null;render();populate32(draft,x.date)}
 if(i===3)export32(x)
 })
 node30('small',box,'summary32');f.oninput=()=>summary32(f);summary32(f)
}
function bin32(){
 let list=local30('trash',[]).filter(x=>x.at>Date.now()-2592e6);put30('trash',list);return list
}
function trash32(){
 let [d,p]=sheet32(vt('Recently deleted · 30 days','Eliminados · 30 días')),list=bin32(),picked=new Set()
 if(!list.length)return node30('p',p,'',vt('No deleted activities.','No hay actividades eliminadas.'))
 for(let rec of list){let b=field32(p,rec.x.date+' · '+title32(rec.x),'checkbox');b.onchange=()=>b.checked?picked.add(rec):picked.delete(rec)}
 function apply(mode){
 let take=mode===2?list:[...picked]
 if(!take.length||mode&&!confirm(vt('Permanently delete these activities?','¿Eliminar para siempre?')))return
 if(!mode)for(let {key,x} of take){s[key]??=[];if(!s[key].some(v=>v.id===x.id))s[key].push(x)}
 put30('trash',list.filter(x=>!take.includes(x)));d.close();if(!mode)save()
 }
 ;vt(['Restore selected','Delete permanently','Empty trash'],['Restaurar selección','Eliminar definitivamente','Vaciar papelera']).forEach((v,i)=>action32(p,v,()=>apply(i)))
}
function carry32(){
 for(let key of ['events','plans29']){
 let list=s[key]||[],active=new Map(),end=ym(11)+'-31'
 for(let x of list)if(x.series30&&x.repeat30?.open32&&x.repeat30.end<end&&(!active.has(x.series30)||active.get(x.series30).date<x.date))active.set(x.series30,x)
 for(let x of active.values()){
 const cfg={...x.repeat30,end},first=ym(0)+'-01',anchor=cfg.freq===3?ym(0)+'-'+String(Math.min(30,+(cfg.anchor||x.date.slice(-2)))).padStart(2,'0'):first
 for(let date of dates30(anchor,cfg))if(!list.some(v=>v.series30===x.series30&&v.date===date))list.push({...x,date,repeat30:cfg,id:Math.floor(Date.now()*1024)+list.length,...(x.type?{status:'planned'}:{done:false,status:'planned'})})
 }
 }
}

function reminder32(f){
 let [d,p]=sheet32(vt('Reminder','Recordatorio')),values=[-1,0,15,30,60,1440,-2]
 let choice=select32(p,d.querySelector('h2').textContent,vt(['Off','At start','15 min before','30 min before','1 hour before','1 day before','Custom'],['No','Al comenzar','15 min antes','30 min antes','1 hora antes','1 día antes','Personalizado']),i=>custom.parentElement.hidden=i!==6)
 let custom=field32(p,vt('Minutes before','Minutos antes'),'number',f._remind?.min||10)
 choice.value=f._remind?values.includes(f._remind.min)?values.indexOf(f._remind.min):6:0;choice.onchange()
 let show=field32(p,vt('Show activity name','Mostrar nombre'),'checkbox',f._remind?.show)
 node30('p',p,'',vt('Requires a start time. Web reminders run while this page is active. Export to Calendar for alerts when closed.','Requiere hora. Los avisos web funcionan con esta página activa. Exporta al calendario para recibir avisos con la app cerrada.'))
 action32(p,vt('Apply','Aplicar'),async()=>{
 let min=+choice.value===6?Math.round(+custom.value):values[choice.value]
 if(+choice.value&&(!data32(f).time||min<0||min>43200||!Number.isFinite(min)))return alert(vt('Check the time and minutes.','Revisa la hora y los minutos.'))
 if(min>=0&&window.Notification?.permission==='default')try{await Notification.requestPermission()}catch{}
 f._remind=min<0?null:{min,show:show.checked};summary32(f);d.close()})
}
function alert32(kind,id,msg,ref){
 if(local30('mute',[]).includes(kind))return
 let items=local30('alerts',[]),seen=local30('seen',[])
 if(seen.includes(id))return
 put30('seen',seen.concat(id).slice(-2000));put30('alerts',[{kind,id,msg,ref,at:Date.now()},...items].slice(0,160))
 dot37();if(kind==='collect'||kind==='badge'||kind==='circle'&&/gift|regalo/i.test(msg))shine37()
 if(kind==='reminder'&&window.Notification?.permission==='granted')try{new Notification('Pioneer Cloud',{body:msg,tag:id})}catch{}
}
function due32(){
 if(!ready17||loadError)return
 bin32()
 const plan=catchup39()
 if(plan)alert32('plan',plan.id,vt('Missed your monthly goal? Review a suggested adjustment.','¿No llegaste a la meta del mes? Revisa una sugerencia.'))
 for(let x of entries32())if(x.remind32&&x.time&&!x.done&&!['skipped','completed'].includes(x.status)){
 let when=Date.parse(x.date+'T'+x.time)-x.remind32.min*60000
 if(when<=Date.now()&&Date.now()-when<3600000)alert32('reminder',x.id+'-'+when,x.remind32.show?title32(x):vt('Upcoming activity','Actividad próxima'),x.date)
 }
 const w=monday241().w
 if(local30('week32',w)!==w&&local30('shopNews',false))alert32('shop','shop-'+w,vt('New boutique collection','Nueva colección'))
 put30('week32',w)
}
setInterval(due32,30000)
function notices32(){
 due32();let [d,p]=sheet32(vt('Notifications','Avisos')),items=local30('alerts',[])
 function update(){put30('alerts',items);draw()}
 function draw(){
 p.replaceChildren()
 announce37(p);privacyNews38(p);dot37()
 if(!items.length)node30('p',p,'',vt('All caught up.','Todo al día.'))
 for(let x of items){
 let row=node30('div',p,'row32')
 action32(row,(x.read?'':'● ')+x.msg+' · '+new Date(x.at).toLocaleString(vt('en-US','es-US'),{hour12:true}),()=>{
 x.read=true;update();d.close();if(x.kind==='plan')review39(x.id);else if(x.ref?.startsWith?.('gift:'))giftView40(x.ref.slice(5));else if(x.ref?.startsWith?.('find:'))info222(100+Number(x.ref.slice(5)));else if(x.ref)goDate32(x.ref);else if(x.kind==='shop'){section24=1;pick24=null;tab('arcade')}else if(x.kind==='circle'&&typeof circle32==='function')circle32();else book30()})
 button194(row,'✓',()=>{x.read=true;update()});button194(row,'×',()=>{items=items.filter(v=>v!==x);update()})}
 if(items.some(v=>v.read))action32(p,vt('Clear read','Borrar leídos'),()=>{items=items.filter(v=>!v.read);update()})
 }draw()
}
function prefs32(){
 let [d,p]=sheet32(vt('Notification preferences','Preferencias de avisos'))
 for(let [k,name] of Object.entries({reminder:vt('Reminders','Recordatorios'),collect:vt('Collectibles','Coleccionables'),shop:vt('Boutique updates','Novedades de tienda'),circle:'Cloud Circle'})){
 let b=field32(p,name,'checkbox',k==='shop'?local30('shopNews',false):!local30('mute',[]).includes(k))
 b.onchange=()=>{put30('mute',local30('mute',[]).filter(v=>v!==k).concat(b.checked?[]:[k]));if(k==='shop')put30('shopNews',b.checked)}
 }}
function goDate32(day){let i=all().find(i=>ym(i)===day.slice(0,7));if(i==null)return;m=i;tab('planner');selected=day;render();$('sessions18').open=true;$('sessions18').scrollIntoView({block:'center'})}
function download32(text,name,type){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function ics32(list,notes){
 const clean=v=>String(v||'').replaceAll('\\','\\\\').replace(/\r?\n|\r/g,'\\n').replace(/[,;]/g,c=>'\\'+c)
 const compact=d=>d.replaceAll('-',''),clock=t=>t.replace(':','')+'00'
 let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Pioneer Cloud//Planner 30//EN','CALSCALE:GREGORIAN']
 for(let x of list){
 lines.push('BEGIN:VEVENT','UID:'+(x.type?'m':'p')+x.id+'@pioneercloudapp.github.io','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','SUMMARY:'+clean(title32(x)))
 if(x.time)lines.push('DTSTART:'+compact(x.date)+'T'+clock(x.time),validClock35(x.end32)?'DTEND:'+compact(x.end32<x.time?stamp32(x.date,1):x.date)+'T'+clock(x.end32):'DURATION:PT'+Math.max(1,Math.round((+x.h||1)*60))+'M')
 else lines.push('DTSTART;VALUE=DATE:'+compact(x.date),'DTEND;VALUE=DATE:'+compact(stamp32(x.date,1)))
 if(notes&&(x.notes28||x.notes))lines.push('DESCRIPTION:'+clean(x.notes28||x.notes))
 if(x.remind32&&x.time)lines.push('BEGIN:VALARM','TRIGGER:-PT'+Math.max(0,Math.round(+x.remind32.min||0))+'M','ACTION:DISPLAY','DESCRIPTION:'+clean(x.remind32.show?title32(x):vt('Reminder','Aviso')),'END:VALARM')
 lines.push('END:VEVENT')}
 lines.push('END:VCALENDAR','')
 return lines.map(line=>{let bytes=0,out='';for(let c of line){let n=new TextEncoder().encode(c).length;if(bytes+n>74){out+='\r\n ';bytes=1}out+=c;bytes+=n}return out}).join('\r\n')
}
function export32(single){
 let [d,p]=sheet32(vt('Export calendar','Exportar calendario')),anchor=single?.date||selected||ym(m)+'-01',list=entries32().filter(x=>x.status!=='skipped')
 node30('p',p,'',vt('Import the .ics file into Apple Calendar or Google Calendar. Reimporting may create duplicates.','Importa el archivo .ics en Apple Calendar o Google Calendar. Repetirlo puede crear duplicados.'))
 let mode=select32(p,vt('Period','Período'),vt(['Selected dates','Week','Month'],['Fechas elegidas','Semana','Mes']),paint);mode.value=single?0:2
 let day=field32(p,vt('Date','Fecha'),'date',anchor);day.onchange=paint
 let filters=node30('details',p),labels=[...new Set(list.map(x=>x.type?title32(x):categories29()[x.kind][0]))],allowed=new Set(labels);node30('summary',filters,'',vt('Categories','Categorías'))
 for(let l of labels){let b=field32(filters,l,'checkbox',true);b.onchange=()=>{b.checked?allowed.add(l):allowed.delete(l);paint()}}
 let rows=node30('div',p,'scroll32'),picked=new Set(single?[single.id]:[]),notes=field32(p,vt('Include private notes','Incluir notas privadas'),'checkbox'),data
 let out=action32(p,'',()=>download32(ics32(data,notes.checked),'Pioneer-Cloud.ics','text/calendar'))
 function paint(){rows.replaceChildren();day.parentNode.hidden=mode.value==='0';if(!day.value)return
 let monday=stamp32(day.value,-((new Date(day.value+'T12:00').getDay()+6)%7))
 let group=list.filter(x=>allowed.has(x.type?title32(x):categories29()[x.kind][0])&&(mode.value==='2'?x.date.startsWith(day.value.slice(0,7)):mode.value==='1'?x.date>=monday&&x.date<=stamp32(monday,6):true))
 if(mode.value==='0')for(let x of group){let b=field32(rows,x.date+' · '+title32(x),'checkbox',picked.has(x.id));b.onchange=()=>{b.checked?picked.add(x.id):picked.delete(x.id);refresh()}}
 function refresh(){data=mode.value==='0'?group.filter(v=>picked.has(v.id)):group;out.disabled=!data.length;out.textContent=vt('Download','Descargar')+' .ics · '+data.length}refresh()}
 paint()
}
function search32(){
 let [d,p]=sheet32(vt('Search','Buscar')),q=field32(p,vt('Search on this device','Buscar en este dispositivo'),'search'),result=node30('div',p)
 let groups=[
 [vt('Features','Funciones'),[[vt('Planner · hours','Agenda · horas'),()=>tab('planner')],[vt('Appearance · theme · colors','Apariencia · tema · colores'),()=>go197('style197')],[vt('Settings · language','Ajustes · idioma'),()=>tab('settings')],[vt('Records · Bible studies · return visits','Registros · cursos · revisitas'),()=>tab('visits')],[vt('Resources · Bible · JW.org','Recursos · Biblia · JW.org'),()=>tab('resources')],[vt('Avatar · hair · clothes','Avatar · cabello · ropa'),editAvatar18],[vt('Collection · achievements','Colección · logros'),book30],[vt('Availability','Disponibilidad'),()=>{tab('planner');availability30()}],[vt('Recently deleted','Eliminados'),trash32],[vt('Backup','Copia'),backup32],[vt('Notifications','Avisos'),notices32],[vt('Export calendar','Exportar calendario'),()=>export32()],['Cloud Circle',()=>typeof circle32==='function'&&circle32()]]],
 [vt('Activities','Actividades'),entries32().map(x=>[title32(x)+' · '+x.date,()=>goDate32(x.date)])],

 [vt('Games','Juegos'),[10,...lineup30].map(j=>[gameTitle24(j),()=>{section24=0;tab('arcade');j===10?wordMenu26():play24(j)}])],
 [vt('Boutique','Tienda'),[...new Set([...monday241().items,...kit24().owned])].map(j=>[vt(...catalogue24[j].slice(0,2)),()=>{section24=monday241().items.includes(j)?1:2;pick24=j;tab('arcade')}])],
 [vt('Collectibles','Coleccionables'),order212.map(j=>[name22(j),()=>info222(j)])]
 ]
 let resources=document.createElement('div');resources.innerHTML=weekly29();groups.push([vt('Resources','Recursos'),[...resources.querySelectorAll('a')].map(a=>[a.textContent,()=>window.open(a.href,'_blank','noopener')])])
 const norm=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 q.oninput=()=>{result.replaceChildren();let term=norm(q.value.trim());if(!term)return
 for(let [h,rows] of groups){let matches=rows.filter(x=>norm(x[0]).includes(term));if(matches.length){node30('h3',result,'',h);for(let [l,fn] of matches.slice(0,20))action32(result,l,()=>{d.close();fn()})}}
 if(!result.childElementCount)node30('p',result,'',vt('No matches','Sin resultados'))}
 q.focus()
}

function pack32(){
 let settings={}
 for(let key of Object.keys(localStorage))if(key.startsWith(storageKey+'-29-')){
 const k=key.slice((storageKey+'-29-').length)
 if(/^(hours-\d{4}-\d\d-\d\d|templates|trash|mute|quick|wish|games|outfits|symbols|dots|shopNews)$/.test(k))settings[k]=local30(k,null)
 }
 let v=copy194(s);delete v._cloud194;delete v.privatePending21;v.private32=settings;return v
}
function unpack32(data){
 let old=pack32().private32
 const clean=key=>/^(hours-\d{4}-\d\d-\d\d|templates|trash|mute|quick|wish|games|outfits|symbols|dots|shopNews)$/.test(key)
 if(!data)return
 for(let k of Object.keys(old))if(clean(k))localStorage.removeItem(storageKey+'-29-'+k)
 for(let [k,v] of Object.entries(data))if(clean(k))put30(k,v)
}
exportData=function(){
 if(!backupCheck182())return
 let when=new Date().toISOString(),data=pack32();data.lastBackup=when
 download32(JSON.stringify(data),'Pioneer-Cloud-'+today22()+'.json','application/json')
 s.lastBackup=when;persist194()
}
function backup32(){
 let [d,p]=sheet32(vt('Personal backup','Copia personal'))
 node30('p',p,'',vt('Last export · ','Última exportación · ')+(s.lastBackup?new Date(s.lastBackup).toLocaleString(vt('en-US','es-US'),{hour12:true}):vt('None','Ninguna')))
 node30('p',p,'',vt('Your file includes private records. Keep it safe. Restore replaces this device’s planner and pauses synchronization. Signed-in balances and purchases stay with your account.','El archivo contiene datos privados. Guárdalo bien. La restauración sustituye la agenda local y pausa la sincronización. Tu saldo y compras permanecen en tu cuenta.'))
 action32(p,vt('Save file','Guardar archivo'),exportData);action32(p,vt('Restore from file','Restaurar archivo'),()=>{d.close();restorePicker.click()})
}
function safeRestore32(v){
 if(user19){if(!enabled19||dirty194||conflict194||!navigator.onLine)throw Error('sync')
 v.arcade24=kit24();for(let key of ['earned22','discovery23','drops212','show22','gems27'])v[key]=s[key]
 }else{
 let local=kit24(),incoming=clean24(v.arcade24||{})
 v.arcade24=local.rounds||local.owned.length||local.coins||local.extra30.points||local.daily249?local:incoming
 }
}
function utilities32(){
 if(!ready17||loadError)return
 if(!$('seek32')){let b=button194(document.querySelector('.hero-copy'),'⌕ '+vt('Search','Buscar'),search32);b.id='seek32'}
 $('seek32').textContent='⌕ '+vt('Search','Buscar')
 dot37()
 if(active==='planner'){
 let f=$('dt').form
 enhance32(f,s.events.find(x=>x.id===editId))
 let actions=document.createElement('div');actions.className='row32'
 document.querySelector('.plans30').after(actions)

 let menu=select32(actions,vt('Options','Opciones'),vt(['•••','Recently deleted','Export calendar'],['•••','Eliminados','Exportar calendario']),i=>{menu.value=0;if(i===1)trash32();if(i===2)export32();})
 }
 if(active==='settings'){
 const backups=[...$('extra').querySelectorAll('details')].find(b=>/Your data & backups|Tus datos y copias/i.test(b.querySelector('summary')?.textContent||''))
 if(backups&&!backups.querySelector('.recover36'))action32(backups,vt('Recover missing names or notes','Recuperar nombres o notas'),recoverText34).classList.add('recover36')
 let p=node30('section',$('extra'),'util32')
 node30('h3',p,'',vt('Privacy & alerts','Privacidad y avisos'))

 action32($('extra').querySelector('.jump197')||p,vt('Country & region · optional','País y región · opcional'),()=>privacySettings38(true)).classList.add('place39')
 action32(p,vt('Privacy','Privacidad'),()=>privacySettings38()).classList.add('privacyBtn38')
 action32(p,vt('Notifications','Avisos'),prefs32)
 action32(p,vt('What’s new','Novedades'),news211)
 }
}
const previous32=applyTab;applyTab=function(){previous32();utilities32()}

// Private planner text stays on this device. Recovery only fills fields selected by the owner.
async function recoverText34(){
 const [d,p]=sheet32(vt('Partners & notes','Compañeros y notas')),gen=generation,owner=storageKey
 const current=()=>d.open&&generation===gen&&storageKey===owner&&ready17&&!loadError
 node30('p',p,'',vt('Partner names and ministry notes stay on the device where you entered them. Select missing text to restore. Hours and existing text stay unchanged.','Los nombres y notas de predicación se guardan en el dispositivo donde los escribiste. Elige lo que falta para recuperarlo. Se conservan las horas y el texto actual.'))
 const info=node30('p',p),list=node30('div',p),options=[]
 const apply=action32(p,vt('Restore selected','Restaurar selección'),()=>{
 if(!current())return
 const use=options.filter(x=>x.b.checked)
 if(!use.length||!confirm(vt('Fill selected blank fields only?','¿Rellenar solo los campos vacíos seleccionados?')))return
 let count=0
 for(let {id,date,type,field,value} of use){
 let a=s.events.find(x=>x.id===id&&x.type===type&&x.date===date)
 if(a&&!String(a[field]||'').trim()){a[field]=value;count++}
 }
 if(count){d.close();save();alert(vt('Restored fields · ','Campos restaurados · ')+count)}
 })
 apply.disabled=true
 const toggle=()=>{apply.disabled=!options.some(x=>x.b.checked)}
 function scan(data,manual=false){
 if(!current()||!Array.isArray(data?.events)||data._cloud194?.owner&&data._cloud194.owner!==owner194)return
 let matches=new Map()
 for(let x of s.events){const key=JSON.stringify([x.date,x.type,x.h,x.credit||0]);if(!matches.has(key))matches.set(key,[]);matches.get(key).push(x)}
 for(let old of data.events){
 if(!old||typeof old.type!=='string')continue
 let group=matches.get(JSON.stringify([old.date,old.type,old.h,old.credit||0]))||[]
 let a=group.find(x=>x.id===old.id)
 if(!a&&group.length===1&&Number.isSafeInteger(old.id))a=group[0]
 if(!a)continue
 for(let field of ['partner','notes28']){
 let value=old[field]
 if(typeof value!=='string'||!value.trim()||String(a[field]||'').trim()||options.some(x=>x.id===a.id&&x.field===field&&x.value===value))continue
 let label=node30('label',list,'item32'),b=node30('input',label);b.type='checkbox';b.style.width='auto'
 label.append(document.createTextNode(' '+a.date+' · '+title32(a)+' · '+a.h+' h · '+(field==='partner'?vt('Partner','Compañero'):vt('Notes','Notas'))))
 const txt=node30('div',label,'note30',value);txt.style.whiteSpace='pre-wrap'
 b.onchange=()=>{if(b.checked)for(let x of options)if(x.id===a.id&&x.field===field&&x.b!==b)x.b.checked=false;toggle()}
 options.push({id:a.id,date:a.date,type:a.type,field,value,b})
 }
 }
 }
 const show=()=>{info.textContent=options.length?vt('Review each match before restoring.','Revisa cada coincidencia antes de restaurar.'):vt('No missing text found in these copies. Try the original device or load a backup below.','No hay texto recuperable en estas copias. Prueba el dispositivo original o abre una copia abajo.')}
 for(let key of ['-precloud','-previous','-recovery','-beforeUpdate','-last-good182','-archive18',''])try{scan(JSON.parse(localStorage.getItem(owner+key)))}catch{}
 if(db17)for(let k of ['previous','latest'])try{if(current())scan(JSON.parse(await readKey18(k)))}catch{}
 if(!current())return
 show()
 let file=field32(p,vt('Check a personal backup (.json)','Revisar copia personal (.json)'),'file');file.accept='.json,application/json'
 file.onchange=async()=>{if(!file.files.length)return;try{let v=JSON.parse(await file.files[0].text());if(!Array.isArray(v?.events))throw Error();scan(v,true);show()}catch{info.textContent=vt('Could not read this backup.','No se pudo leer esta copia.')}}
}

function validClock35(x){return typeof x==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x)}
function span35(x){return validClock35(x.time)?clock37(x.time)+(validClock35(x.end32)?' – '+clock37(x.end32)+(x.end32<x.time?' (+1)':''):''):''}
function times35(f,box,x){
 const personal=f.classList.contains('task29'),row=node30('div',box,'time35')
 let start=personal?f.elements.time:field32(row,vt('From','Desde'),'time',x?.time||'')
 if(personal)row.append(start.closest('label'));else start.name='time32'
 let end=field32(row,vt('To','Hasta'),'time',x?.end32||'');end.name='end32'
 let hint=node30('small',box)
 function describe(){
 hint.textContent=''
 if(!start.value||!end.value)return
 const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(-2)),n=mins(end.value)-mins(start.value)
 hint.textContent=n===0?vt('Check the end time','Revisa la hora final'):fmt(((n+1440)%1440)/60)+' h'+(n<0?vt(' · ends next day',' · termina al día siguiente'):'')
 }
 start.addEventListener('input',describe);end.addEventListener('input',describe);describe()
 pickerTime37(start);pickerTime37(end)
}
const closeCss35=document.createElement('style')
closeCss35.textContent=`
.time35{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:8px 0}
.time35 label,.time35 input{width:100%;min-width:0;box-sizing:border-box}
dialog[open]>.exit35{display:flex!important;position:sticky!important;top:0;z-index:2147483646;width:100%;height:0;justify-content:flex-end;pointer-events:none;overflow:visible;grid-column:1/-1}
dialog[open]>.exit35>span{display:grid;place-items:center;pointer-events:auto;cursor:pointer;width:40px;height:40px;border-radius:50%;background:var(--paper30);color:var(--ink30);border:1px solid var(--line30);font:25px/1 system-ui;box-shadow:0 2px 8px #0003;box-sizing:border-box}
dialog:has(>.exit35)>h2{padding-right:46px}
dialog.full30 .more31{margin-right:46px!important}
@media(min-width:721px){body #arc24 .mirror34{top:74px}}
`
document.head.append(closeCss35)
function exit35(d){
 if(!d.open||d.querySelector(':scope > .exit35')||d.id==='account191'&&!ready17&&mode191==='welcome')return
 let row=document.createElement('div');row.className='exit35'
 let x=node30('span',row,'','×');x.setAttribute('role','button');x.setAttribute('aria-label',vt('Close','Cerrar'));x.tabIndex=0
 x.onclick=()=>{
 if(d.querySelector('.cancel17:disabled'))return
 if(d.id==='account191'){if(authBusy)return;if(!ready17||mode191==='recover')return showAccount191('welcome')}
 if(d.id!=='account191'&&d.querySelector('.cancel17'))d.querySelector('.cancel17').click()
 else d.close()
 }
 x.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();x.click()}}
 d.prepend(row)
}
const exits35=new MutationObserver(changes=>{
 for(let m of changes){
 if(m.target.tagName==='DIALOG')exit35(m.target)
 for(let el of m.addedNodes)if(el.tagName==='DIALOG')exit35(el)
 }
})
exits35.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']})

function catchup39(day=today22()){
 let i=all().find(j=>ym(j)===day.slice(0,7))
 if(!i||s.pioneer==='auxiliary'||actual(i-1)>=s.targets[i-1])return
 let rest=all().slice(i),missing=Math.round(100*(s.goal-sum(all().slice(0,i).map(actual))-sum(s.targets.slice(i))))
 if(missing<=0||!all().some(j=>actual(j)>0||events(j).length))return
 return {id:'plan-'+ym(i-1),missing,rest,values:rest.map((j,n)=>fmt(s.targets[j]+(Math.floor(missing/rest.length)+(n<missing%rest.length?1:0))/100))}
}
function review39(id){
 let plan=catchup39()
 if(!plan||plan.id!==id)return alert(vt('Your plan is up to date.','Tu plan está al día.'))
 let [d,p]=sheet32(vt('Suggested goals','Metas sugeridas')),owner=storageKey
 node30('p',p,'',vt('Spread the remaining gap over the service year? ','¿Repartir la diferencia entre los meses restantes del año de servicio? ')+plan.missing/100+' h')
 plan.rest.forEach((j,n)=>node30('div',p,'',new Date(ym(j)+'-01T12:00').toLocaleDateString(vt('en','es'),{month:'long'})+' · '+s.targets[j]+' → '+plan.values[n]+' h'))
 button194(p,vt('Apply goals','Aplicar metas'),()=>{d.close();if(owner!==storageKey||JSON.stringify(catchup39())!==JSON.stringify(plan))return;plan.rest.forEach((j,n)=>s.targets[j]=plan.values[n]);save()})
}
