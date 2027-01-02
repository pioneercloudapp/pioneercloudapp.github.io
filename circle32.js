// Circle is explicitly enabled and only accessed through authenticated RPCs.
async function call32(op,args={},rpc='pc_circle32'){
 const gen=generation
 if(!user19||!navigator.onLine)throw Error('offline')
 let {data,error}=await limit23(client19.rpc(rpc,{op,args}))
 if(error||!data||gen!==generation||data.unavailable||data.limited)throw Error('unavailable')
 return data
}
function problem32(){alert(vt('Unavailable. Check your connection, Cloud ID or permissions.','No disponible. Revisa tu conexión, Cloud ID o permisos.'))}
let sending32=false
async function circle32(view=''){
 let [d,p]=sheet32('Cloud Circle');d.classList.add('circle32')
 if(!user19){node30('p',p,'',vt('Cloud Circle is optional. Sign in to connect with friends. Your planner works without it.','Cloud Circle es opcional. Inicia sesión para conectar con amigos. Tu agenda funciona sin activarlo.'));return}
 let gen=generation,me,panel39=view==='shares'?'slots':view==='gifts'?'gifts':'friends'
 async function run(op='list',args={}){
 if(sending32)return
 try{sending32=true;const data=await call32(op,args);if(!d.open||gen!==generation)return;me=data;put30('participate',!!me.enabled);draw()}
 catch{problem32()}finally{sending32=false}
 }
 function draw(){
 p.replaceChildren()
 if(me.enabled)links37(me);else privacy37(p)
 if(!me.enabled){
 node30('p',p,'',vt('Optional. Friends you approve see your chosen name, Cloud ID, look, decorations, and discovered game and mystery collectibles. People you invite see your name and ID. Your planner stays private.','Es opcional. Los amigos que aceptes verán tu nombre, Cloud ID, avatar, adornos y coleccionables de juegos y misterio descubiertos. Los invitados verán tu nombre e ID. Tu agenda es privada.'))
 let name=field32(p,vt('Display name','Nombre visible'),'text',s.prefs.avatar?.nickname248||'');name.maxLength=30
 action32(p,vt('Join Cloud Circle','Activar Cloud Circle'),()=>name.value.trim()&&run('join',{name:name.value.trim()}));return}
 let hero=node30('div',p,'self41');profile32(hero,{...me,look:{avatar:{...s.prefs.avatar,reward244:null,snow30:false},wear:kit24().wear.filter(i=>!isBanner37(i)||s.prefs.socialBanner37===true)}},true)
 let row=node30('div',p,'row32 tabs39'),render41=k=>{panel39=k;draw();d.scrollTop=0}
 let pending39=me.links.filter(x=>x.status!=='friends').length
 for(let [key,title] of [['friends',vt('Friends','Amigos')],['requests',vt('Requests','Solicitudes')+(pending39?' · '+pending39:'')]]){
 let b=button194(row,title,()=>render41(key));b.setAttribute('aria-pressed',key===panel39)}
 const sub=node30('div',p,'socialTabs41')
 for(let [k,t] of [['gifts',vt('Gifts','Regalos')],['games',vt('Challenges','Retos')],['slots',vt('Availability','Horarios')]]){
 let b=button194(sub,t,()=>render41(k));b.dataset.panel=k;b.setAttribute('aria-pressed',panel39===k)}
 button194(hero,'•••',settings).setAttribute('aria-label',vt('Preferences','Preferencias'))
 const bell41=button194(row,vt('Alerts','Avisos'),()=>notices32());bell41.classList.toggle('unread37',local30('alerts',[]).some(x=>x.kind==='circle'&&!x.read))
 let content=node30('section',p,'socialPanel41')
 privacy37(p)
 if(panel39==='friends')button194(content,vt('＋ Add friend','＋ Añadir amigo'),()=>render41('add')).className='add41'
 if(panel39==='add'){add(content);return}
 if(['gifts','games','slots'].includes(panel39)){
 if(panel39==='slots'){action32(content,vt('Share free hours','Compartir horas libres'),()=>pickFriend32(x=>share32(x)))
 action32(content,vt('Find a time together','Buscar una hora en común'),()=>pickFriend32(x=>share32(x,'meet')))}
 if(panel39==='games')action32(content,vt('Challenge a friend','Retar a un amigo'),()=>pickFriend32(x=>challenge32(x)))
 if(panel39==='gifts')action32(content,vt('Send a gift','Enviar regalo'),()=>pickFriend32(chooseGift32))
 }
 inbox32(content,me,d,false,panel39);if(!['friends','requests'].includes(panel39))return
 if(panel39==='requests'){
 let c=node30('section',content)
 let pending=me.links.filter(x=>x.status!=='friends')

 if(!pending.length)node30('p',c,'',vt('No pending requests.','No hay solicitudes pendientes.'))
 for(let x of pending){
 node30('small',c,'',x.status==='sent'?vt('Sent','Enviada'):vt('Received','Recibida'))
 node30('b',c,'',x.name+' · '+x.code);let line=node30('div',c,'row32')
 for(let [op,n] of x.status==='sent'?[['cancel',vt('Cancel','Cancelar')]]:[['accept',vt('Accept','Aceptar')],['decline',vt('Decline','Rechazar')],['block',vt('Block','Bloquear')]])button194(line,n,()=>{panel39='friends';run(op,{code:x.code})})}return}

 let friends=me.links.filter(x=>x.status==='friends')

 if(!friends.length)node30('p',content,'',vt('Add a friend with their Cloud ID.','Añade a un amigo con su Cloud ID.'))
 for(let x of friends)action32(content,x.name+'   ›',async()=>{
 let data;try{data=await call32('profile',{code:x.code})}catch{return problem32()}
 if(!d.open)return
 let [t,c]=sheet32('Cloud Circle');t.classList.add('circle32')
 profile32(c,data);shelf38(c,data)
 if(typeof actions32==='function')actions32(c,x,me,t,d)
 let details=node30('details',c);node30('summary',details,'',vt('Manage friendship','Gestionar amistad'))
 for(let [op,name] of [['remove',vt('Remove friend','Eliminar amigo')],['block',vt('Block','Bloquear')]])action32(details,name,()=>{if(confirm(name+' · '+data.name+'?')){t.close();run(op,{code:x.code})}})
 })
 }
 function add(content){
 let t=d,c=node30('section',content),id=field32(c,'Cloud ID','text')
 id.placeholder='CLD-XXXXXXXXXX';id.autocomplete='off'
 action32(c,vt('Send request','Enviar solicitud'),()=>{if(!id.value.trim())return;panel39='requests';run('request',{code:id.value.trim().toUpperCase()})})
 scan32(c,t,id)
 }
 function settings(){
 let [t,c]=sheet32(vt('Circle preferences','Ajustes de Circle')),name=field32(c,vt('Display name','Nombre visible'),'text',me.name),requests=field32(c,vt('Allow requests','Recibir solicitudes'),'checkbox',me.requests)
 name.maxLength=30;const flags=['','sun','moon','strawberry','cherry','heart'],ids=[null,...kit24().extra30.wins.filter(x=>[13,18,19,21,22].includes(x))]
 let flag=select32(c,vt('Decoration','Adorno'),[vt('None','Ninguno'),'☀','☾','🍓','🍒','♥'],()=>{});flag.selectedIndex=Math.max(0,flags.indexOf(me.flag==='rainbow'?'strawberry':me.flag))
 let badge=select32(c,vt('Show badge','Mostrar insignia'),ids.map(j=>j?({13:'🎹',18:'🍒',19:'🗝️',21:'🏙️',22:'🎨'})[j]+' '+gameTitle24(j):vt('No badge','Sin insignia')),()=>{});badge.selectedIndex=Math.max(0,ids.indexOf(me.badge))
 let share
 if(kit24().owned.some(isBanner37)){share=field32(c,vt('Show my equipped Home banner to friends','Mostrar mi portada a amigos'),'checkbox');share.checked=s.prefs.socialBanner37===true}
 action32(c,vt('Save','Guardar'),()=>{if(!name.value.trim())return;if(share){s.prefs.socialBanner37=share.checked;save()}t.close();run('update',{name:name.value.trim(),requests:requests.checked,flag:flags[flag.selectedIndex],badge:ids[badge.selectedIndex]})})
 for(let code of me.blocked)action32(c,vt('Unblock ','Desbloquear ')+code,()=>{t.close();run('unblock',{code})})
 action32(c,vt('Leave Circle','Salir de Circle'),()=>{if(confirm(vt('Remove friendships and hide your profile?','¿Eliminar amistades y ocultar tu perfil?'))){t.close();run('leave')}})
 }
 await run()
 if(view==='settings'&&me?.enabled&&d.open)settings()
 view=''
}
function profile32(p,data,self=false){
 let art=node30('div',p,'look32');art.innerHTML=dress24(data.look?.avatar||{},(data.look?.wear||[]).filter(i=>Number.isInteger(i)&&catalogue24[i]))
friendLook37(p,data,art)
 node30('h2',p,'',data.name)
 let row=node30('div',p,'id32');node30('small',row,'','Cloud ID · '+data.code)
 let copy=select32(row,vt('Copy','Copiar'),vt(['⧉ Copy','Copy name','Copy ID','Copy both'],['⧉ Copiar','Copiar nombre','Copiar ID','Copiar ambos']),async i=>{
 copy.value=0;if(!i)return
 let value=['',data.name,data.code,data.name+' · '+data.code][i]
 try{await navigator.clipboard.writeText(value);copy.options[0].text='✓';setTimeout(()=>copy.options[0].text=vt('⧉ Copy','⧉ Copiar'),1400)}catch{prompt(vt('Copy','Copiar'),value)}})
 if(self)button194(row,'QR',()=>{let [t,c]=sheet32(data.code),q=qrcode(0,'M');q.addData(data.code);q.make();c.innerHTML=q.createSvgTag(8,32);c.firstChild.style='width:100%;height:auto;background:white'})
 let icon=({moon:'☾',sun:'☀',rainbow:'🍓',strawberry:'🍓',cherry:'🍒',heart:'♥'})[data.flag]||''
 if(icon||data.badge)node30('div',p,'flag32',icon+(data.badge?' ✦ '+gameTitle24(data.badge):''))
}
async function scan32(p,d,id){
 if(!window.BarcodeDetector||!navigator.mediaDevices?.getUserMedia){node30('small',p,'',vt('Use your camera app to scan, then paste the ID.','Escanea con tu cámara y pega el ID.'));return}
 action32(p,vt('Scan QR','Escanear QR'),async e=>{
 let stream;let stop=()=>stream?.getTracks().forEach(v=>v.stop());d.addEventListener('close',stop,{once:true});e.currentTarget.disabled=true
 try{
 const detector=new BarcodeDetector({formats:['qr_code']})
 stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})
 if(!d.open)return stop()
 let v=node30('video',p);v.muted=true;v.playsInline=true;v.style.width='100%';v.srcObject=stream;await v.play()
 while(d.open){let code=(await detector.detect(v)).find(r=>/^CLD-[0-9A-F]{10}$/.test(r.rawValue));if(code){id.value=code.rawValue;v.remove();break}await new Promise(r=>setTimeout(r,300))}
 }catch{node30('small',p,'',vt('Camera unavailable. Enter the ID instead.','Cámara no disponible. Escribe el ID.'))}finally{stop()}
 })
}
const screenCircle32=applyTab;applyTab=function(){screenCircle32()

 if(active==='home'){let n=document.querySelector('.journey23 .nick248');if(n){let edit=n.onclick;n.onclick=()=>{let [d,p]=sheet32(vt('My profile','Mi perfil'));action32(p,vt('Edit name','Editar nombre'),()=>{d.close();edit()});action32(p,'Cloud Circle',()=>{d.close();circle32()})}}}
}
