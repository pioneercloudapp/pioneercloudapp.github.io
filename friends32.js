const social32=(op,args={})=>call32(op,args,'pc_play32')
let intended39,lastRound32,loadingRound32=false
function clearDialogs32(){for(let d of document.querySelectorAll('dialog[open].modal17'))d.close()}
async function wallet32(op,args){
 let gen=generation
 if(busy19||!enabled19||!user19||dirty194||conflict194||base19!==signature19(safe19()))throw Error('sync')
 busy19=true
 try{
 let result=await social32(op,{...args,rev:rev19})
 if(gen!==generation||!user19)throw Error()
 if(result.kit){
 if(+result.revision!==+rev19+1){deferred23=true;throw Error('sync')}
 s.arcade24=clean24(result.kit);rev19=+result.revision;base19=signature19(safe19());persist194();verified22()
 }
 return result
 }finally{if(generation===gen)busy19=false}
}
async function begin32(j,practice,event){
 if(loadingRound32)return
 loadingRound32=true
 let gen=generation,requested=j===10?1:choice31
 try{
 if(!await ready253(gen)||active!=='arcade'||gen!==generation||$('play24'))throw Error()
 let session=await wallet32(event?'joinGame':'start',{game:j,level:requested,event,edition:36,version:40})
 if(active!=='arcade'||gen!==generation)return
 choice31=session.level;session.moves='';session.event=event
 play24(session.game,true,practice,session)
 }catch{if(gen===generation)problem32()}finally{loadingRound32=false}
}
async function send32(op,args,done){
 if(sending32)return
 sending32=true
 try{let data=await social32(op,args);done?.(data)}catch{problem32()}finally{sending32=false}
}
function gift32(x,id){
 let [d,p]=sheet32(vt('Gift to ','Regalar a ')+x.name)
 const price=listPrice30(id),preview=node30('div',p,'look32');preview.innerHTML=piece253(id)
 node30('b',p,'',vt(...catalogue24[id].slice(0,2))+' · '+price+vt(' coins',' monedas'))
 let note=field32(p,vt('Optional message','Mensaje opcional'),'text');note.maxLength=80
 let btn=action32(p,vt('Confirm gift · ','Confirmar regalo · ')+price,async()=>{
 if(btn.disabled)return;btn.disabled=true
 try{await wallet32('gift',{item:id,price,note:note.value.trim(),code:x.code})
 clearDialogs32();save();alert32('circle','sent'+id+x.code,vt('Gift sent','Regalo enviado'));receipt251(vt('Gift sent','Regalo enviado'));put30('kindness',true)
 }catch{alert(vt('Gift not confirmed. Check ownership and sync your balance before retrying.','Regalo sin confirmar. Verifica si ya lo tiene y sincroniza el saldo antes de volver a intentar.'));d.close()}
 });btn.disabled=price>kit24().coins
}
function chooseGift32(x){
 let [d,p]=sheet32(vt('Select gift','Elige regalo')),grid=node30('div',p,'cards30')
 for(let id of monday241().items){
 let b=button194(node30('article',grid,'card30'),'',()=>gift32(x,id));b.innerHTML=piece253(id)+'<b>'+esc(vt(...catalogue24[id].slice(0,2)))+'</b>'+coin24(listPrice30(id))}
}
async function pickFriend32(fn){
 try{
 let me=await call32('list'),friends=(me.links||[]).filter(x=>x.status==='friends'),[d,p]=sheet32(vt('Choose friend','Elegir amigo'))
 if(!friends.length)action32(p,'Cloud Circle',()=>{d.close();circle32()})
 for(let x of friends)action32(p,x.name+' · '+x.code,()=>{d.close();fn(x)})
 }catch{problem32()}
}
function challenge32(x,match){
 if(match&&match.owner===user19?.id){
 if(confirm(vt('Challenge ','Retar a ')+x.name+' · '+gameTitle24(match.game)+' · '+labels30()[match.level]+' · '+match.score+'?'))send32('challenge',{token:match.token,code:x.code},()=>{lastRound32=null;alert(vt('Challenge sent · 48 hours','Reto enviado · 48 horas'))})
 }else{
 let [t,p]=sheet32(vt('Challenge','Reto'));node30('p',p,'',vt('Play first. Send your score from the results screen. Both players get the same sequence and level.','Juega y envía la puntuación desde el resultado. Ambos reciben la misma secuencia y nivel.'))
 if(lastRound32?.owner===user19.id&&[6,11,17,18,21].includes(lastRound32.game))action32(p,vt('Use last score · ','Usar último resultado · ')+gameTitle24(lastRound32.game)+' · '+lastRound32.score,()=>challenge32(x,lastRound32))
 for(let j of [6,11,21,17,18])action32(p,gameTitle24(j),()=>{intended39={x,game:j,owner:user19.id};clearDialogs32();section24=0;tab('arcade');play24(j)})}
}
function ranges32(slots){
 let ranges=[];for(let i=0;i<48;i++)if(slots[i]===1){let a=i;while(slots[i+1]===1)i++;ranges.push(Array.from({length:i-a+1},(_,k)=>a+k))}return ranges
}
function describe32(ids){return times30(Array.from({length:48},(_,i)=>ids?.includes(i)?1:0),1).join(' · ')}
function share32(friend,mode='share',date=today22(),people=[]){
 let [d,p]=sheet32(mode==='share'?vt('Share availability','Compartir disponibilidad'):vt('Find a time together','Buscar una hora en común'))
 let day=field32(p,vt('Date','Fecha'),'date',date)
 if(mode==='accept')day.disabled=true
 let targets=friend?[friend]:[],list=node30('div',p),chosen=new Set()
 if(friend)node30('b',list,'',friend.name)
 else for(let person of people){let c=field32(list,person.name+' · '+person.code,'checkbox');c.onchange=()=>{targets=targets.filter(v=>v!==person);if(c.checked)targets.push(person)}}
let rows=node30('div',p),days=new Map(),status=node30('p',p)
 node30('small',p,'',mode==='share'?vt('Only the times you choose will be sent. Change dates to add more.','Solo se enviarán las horas elegidas. Cambia de fecha para añadir más.'):vt('Both choose times. Only matching times appear after acceptance.','Ambos eligen horas. Solo se muestran coincidencias después de aceptar.'))
 day.min=today22()
 const summary=()=>[...days].filter(([a,b])=>b.size).sort().map(([a,b])=>a+' · '+describe32([...b])).join('\n')
 status.style.whiteSpace='pre-line'
 day.onchange=()=>{
 rows.replaceChildren();if(!day.value||day.value<today22())return
 if(!days.has(day.value))days.set(day.value,new Set())
 chosen=days.get(day.value)
 let saved=local30('hours-'+day.value,[])
 for(let range of ranges32(saved)){let c=field32(rows,describe32(range),'checkbox',range.every(i=>chosen.has(i)));c.onchange=()=>{for(let id of range)c.checked?chosen.add(id):chosen.delete(id);status.textContent=summary()}}
 let hours=Array.from({length:48},(_,i)=>clock37(i*30)),a=select32(rows,vt('From','Desde'),[vt('From','Desde'),...hours],()=>{}),b=select32(rows,vt('Until','Hasta'),[vt('Until','Hasta'),...hours.slice(1),clock37(1440)],()=>{})
 action32(rows,vt('Add times','Añadir horas'),()=>{
 let i=+a.value-1,j=+b.value
 if(i<0||!Number.isInteger(i)||!Number.isInteger(j)||j<=i||saved.slice(i,j).includes(2)){status.textContent=vt('Choose free half-hour slots, start before end.','Elige medias horas libres en orden.');return}
 for(;i<j;i++)chosen.add(i)
 day.onchange()})
 action32(rows,vt('Clear this date','Borrar esta fecha'),()=>{chosen.clear();day.onchange()})
 status.textContent=summary()
 };day.onchange()
 let submit=action32(p,vt('Review','Revisar'),()=>{
 if(!summary()||!targets.length){status.textContent=vt('Select a friend and add available hours.','Elige un amigo y añade horas disponibles.');return}
 let [r,q]=sheet32(targets.map(x=>x.name).join(', '));node30('p',q,'',summary()).style.whiteSpace='pre-line'
 let todo=[...days].flatMap(([day,set])=>set.size?targets.map(x=>({day,slots:[...set],code:x.code,event:x.id})):[])
 let send=action32(q,mode==='share'?vt('Send availability','Enviar disponibilidad'):mode==='meet'?vt('Invite to compare','Invitar a comparar'):vt('Compare','Comparar'),async()=>{
 send.disabled=true
 try{while(todo.length){await social32(mode,todo[0]);todo.shift()}
 clearDialogs32();circle32()}catch{send.disabled=false;problem32()}
 })
 })
}
async function sharePicker32(day){
 try{let me=await call32('list'),people=me.links?.filter(x=>x.status==='friends')||[]
 if(!people.length)return circle32()
 share32(null,'share',day,people)}catch{problem32()}
}
function actions32(p,x){
 action32(p,vt('Challenge','Reto'),()=>challenge32(x,null))
 action32(p,vt('Send gift','Enviar regalo'),()=>chooseGift32(x))
 action32(p,vt('Share availability','Compartir disponibilidad'),()=>share32(x))
 action32(p,vt('Find a time together','Buscar una hora en común'),()=>share32(x,'meet'))
}
function inboxItem32(x){
 const label=({meet:vt('Find a time','Buscar una hora'),share:vt('Availability','Disponibilidad'),gift:vt('Gift','Regalo'),challenge:vt('Challenge','Reto')})[x.kind]
 return (x.incoming?'↙ ':'↗ ')+x.name+' · '+label+(x.status==='done'?' ✓':'')
}
async function inbox32(p,me,d,shares=false,panel='friends'){
 let box=node30('div',p)
 try{
 let data=await social32('inbox')
 if(!d.open||!p.isConnected)return
 put30('kindness',data.kindness);put30('rival',data.rival)
 for(let x of me.links)if(x.status==='received')alert32('circle',x.at+x.code,vt('Friend request','Solicitud de amistad'))
 for(let x of data.items)if(x.incoming||['done','accepted'].includes(x.status))alert32('circle',x.id+x.status,inboxItem32(x),x.kind==='gift'?'gift:'+x.id:null)

 const kind=x=>x.kind==='gift'?'gifts':x.kind==='challenge'?'games':'slots'
 for(let b of d.querySelectorAll('[data-panel]')){
 let count=data.items.filter(x=>kind(x)===b.dataset.panel&&x.incoming&&(x.kind==='gift'?!x.claimed:x.status==='pending')).length
 if(count)node30('span',b,'count41',' '+count)}
 const selected=data.items.filter(x=>kind(x)===panel)
 if(panel==='friends'||panel==='requests')return
 if(!selected.length){node30('p',box,'',vt('Nothing here yet.','Todavía no hay nada aquí.'));return}
 for(let k of [0,1,2]){
 const group=selected.filter(x=>(!x.incoming?2:(x.kind==='gift'?!x.claimed:x.status==='pending')?0:1)===k)
 if(!group.length)continue
 node30('h3',box,'',k===0?(panel==='gifts'?vt('Ready to claim','Por recibir'):vt('Incoming','Pendientes')):k===1?vt('Received','Recibidos'):vt('Sent','Enviados'))
 for(let x of group){
 let part=node30('details',box,'event41');part.open=k===0
 node30('summary',part,'',x.name+' · '+(x.kind==='gift'?vt(...catalogue24[x.item].slice(0,2)):x.kind==='challenge'?gameTitle24(x.game):x.day)+(x.claimed?' ✓':''))
 part.ontoggle=()=>{if(!part.open)return
 if(x.kind==='gift'&&!part.querySelector('.look32')){
 let icon=node30('div',part,'look32');icon.innerHTML=piece253(x.item)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)icon.animate([{transform:'scale(.1) rotate(-25deg)'},{transform:'scale(1.1)'},{transform:'none'}],{duration:500})}}
 node30('small',part,'',new Date(x.sent).toLocaleString(vt('en','es')))
 const change=op=>send32(op,{event:x.id},()=>{d.close();circle32()})
 if(x.kind==='gift'){if(x.incoming&&!x.claimed)part.open=true;if(x.incoming&&!x.claimed)action32(part,vt('Claim Gift','Recibir regalo'),()=>giftView40(x));node30('p',part,'',vt(...catalogue24[x.item].slice(0,2))+' · '+(x.note||''));continue}
 if(x.kind==='challenge'){
 node30('p',part,'',gameTitle24(x.game)+' · '+labels30()[x.level]+' · '+x.score+(x.result!=null?' / '+x.result:''))
 if(x.status==='done')node30('b',part,'',x.score===x.result?vt('Draw','Empate'):(x.score>x.result)!==x.incoming?vt('You won','Ganaste'):vt('Completed','Completado'))
 else node30('p',part,'',vt('Expires ','Vence ')+new Date(x.expires).toLocaleString(vt('en','es')))
 if(x.incoming&&x.status==='pending')action32(part,vt('Accept and play','Aceptar y jugar'),()=>{clearDialogs32();section24=0;tab('arcade');begin32(x.game,false,x.id)})
 }else{
 node30('b',part,'',x.day)
 if(x.slots){let text=x.day+' · '+(describe32(x.slots)||vt('No overlap','Sin coincidencia'));node30('p',part,'',text);action32(part,vt('Copy','Copiar'),()=>navigator.clipboard.writeText(text).catch(()=>prompt('Copy',text)))}
 if(x.kind==='meet'&&x.incoming&&x.status==='pending')action32(part,vt('Accept and compare','Aceptar y comparar'),()=>share32(x,'accept',x.day))
 if(!x.incoming)action32(part,vt('Revoke','Revocar'),()=>change('revoke'))
 }
 if(shares)part.open=true
 if(x.kind!=='share'&&x.incoming&&x.status==='pending')action32(part,vt('Decline','Rechazar'),()=>change('decline'))
 }
 }}catch{box.textContent=vt('Inbox unavailable','Bandeja no disponible')}
}
async function refreshCircle32(){
 if(!user19||!ready17||document.hidden)return
 let gen=generation;try{let me=await call32('list');if(!me.enabled)return;let data=await social32('inbox')
 if(gen!==generation)return;links37(me)
 for(let x of me.links)if(x.status==='received')alert32('circle',x.at+x.code,vt('Friend request','Solicitud de amistad'))
 for(let x of data.items)if(x.incoming||['done','accepted'].includes(x.status))alert32('circle',x.id+x.status,inboxItem32(x),x.kind==='gift'?'gift:'+x.id:null)
 put30('rival',data.rival);put30('kindness',data.kindness)
 let pending=data.items.find(x=>x.kind==='gift'&&x.incoming&&!x.claimed&&!local30('giftSeen40'+x.id,false))
 if(pending&&!document.querySelector('dialog[open],#play24,.tip30')&&!local30('mute',[]).includes('circle'))giftView40(pending)
 }catch{}
}

document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshCircle32()})

async function giftView40(x){
 let gen=generation
 try{
 if(typeof x==='string')x=(await social32('inbox')).items.find(v=>v.id===x)
 if(gen!==generation)return
 if(!x?.incoming||x.kind!=='gift')return circle32()
 let [d,p]=sheet32(vt('Gift from ','Regalo de ')+x.name)
 d.classList.add('gift41');put30('giftSeen40'+x.id,true)
 node30('div',p,'look32').innerHTML=piece253(x.item)
 node30('b',p,'',vt(...catalogue24[x.item].slice(0,2)))
 if(x.note)node30('p',p,'',x.note)
 let ok=()=>{node30('p',p,'',vt('Yours! Find it in Arcade → Wardrobe after sync.','¡Es tuyo! Tras sincronizar, ve a Juegos → Armario.'));shine37()}
 if(x.claimed)return ok()
 let btn=action32(p,vt('Claim Gift','Recibir regalo'),async()=>{
 btn.disabled=true
 try{await social32('claim',{event:x.id})
 if(gen!==generation)return
 x.claimed=true;btn.remove();animate41(p.querySelector('.look32'),[{scale:1},{scale:1.06,rotate:'-3deg',filter:'brightness(1.19)'},{scale:1}],360);ok();if(enabled19&&!kit24().owned.includes(x.item))recheck194()
 put30('alerts',local30('alerts',[]).map(v=>v.id===x.id+x.status?{...v,read:true}:v));dot37()
 d.addEventListener('close',()=>{if(gen===generation&&document.querySelector('.circle32')){clearDialogs32();circle32('gifts')}},{once:true})
 }catch{btn.disabled=false;problem32()}
 })
 }catch{problem32()}
}
setTimeout(refreshCircle32,5500)
setInterval(()=>{if(user19&&ready17&&!document.hidden&&!$('play24'))refreshCircle32()},30000)
