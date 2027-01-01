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
 let session=await wallet32(event?'joinGame':'start',{game:j,level:requested,event,edition:36})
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
 for(let j of [17,18])action32(p,gameTitle24(j),()=>{intended39={x,game:j,owner:user19.id};clearDialogs32();section24=0;tab('arcade');play24(j)})}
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
 let rows=node30('div',p)
 day.onchange=()=>{rows.replaceChildren();chosen.clear()
 let ranges=ranges32(local30('hours-'+day.value,[]))
 if(!ranges.length)node30('p',rows,'',vt('Mark available hours in the planner first.','Primero marca horas disponibles en tu agenda.'))
 for(let range of ranges){let c=field32(rows,describe32(range),'checkbox');c.onchange=()=>{for(let id of range)c.checked?chosen.add(id):chosen.delete(id)}}
 };day.onchange()
 if(mode!=='share')node30('small',p,'',vt('Only the overlap appears after acceptance. Times use the same local clock.','Solo se verá la coincidencia tras aceptar. Se usa la misma hora local.'))
 let submit=action32(p,vt('Review and send','Revisar y enviar'),async()=>{
 if(!chosen.size||!targets.length)return
 let slots=[...chosen]
 if(!confirm(targets.map(v=>v.name).join(', ')+' · '+day.value+'\n'+describe32(slots)))return
 submit.disabled=true
 try{for(let x of targets)await social32(mode,{day:day.value,slots,code:x.code,event:x.id})
 d.close();clearDialogs32();circle32()}catch{problem32();d.close()}
 })
}
async function sharePicker32(day){
 try{let me=await call32('list'),people=me.links?.filter(x=>x.status==='friends')||[]
 if(!people.length)return circle32()
 share32(null,'share',day,people)}catch{problem32()}
}
function actions32(p,x){
 action32(p,vt('Challenge','Reto'),()=>challenge32(x,lastRound32))
 action32(p,vt('Send gift','Enviar regalo'),()=>chooseGift32(x))
 action32(p,vt('Share availability','Compartir disponibilidad'),()=>share32(x))
 action32(p,vt('Find a time together','Buscar una hora en común'),()=>share32(x,'meet'))
}
function inboxItem32(x){
 const label=({meet:vt('Find a time','Buscar una hora'),share:vt('Availability','Disponibilidad'),gift:vt('Gift','Regalo'),challenge:vt('Challenge','Reto')})[x.kind]
 return (x.incoming?'↙ ':'↗ ')+x.name+' · '+label+(x.status==='done'?' ✓':'')
}
async function inbox32(p,me,d,shares=false){
 let box=node30('div',p)
 try{
 let data=await social32('inbox')
 if(!d.open)return
 put30('kindness',data.kindness);put30('rival',data.rival)
 for(let x of me.links)if(x.status==='received')alert32('circle',x.at+x.code,vt('Friend request','Solicitud de amistad'))
 for(let x of data.items)if(x.incoming||['done','accepted'].includes(x.status))alert32('circle',x.id+x.status,inboxItem32(x))
 if(shares){
 data.items=data.items.filter(x=>!x.incoming&&['share','meet'].includes(x.kind))
 if(!data.items.length)node30('small',box,'',vt('No active shares.','No hay horarios compartidos.'))
 }
 if(!data.items.length)return
 let fold=node30('details',box);node30('summary',fold,'',vt('Inbox','Bandeja')+' · '+data.items.length)
 if(shares){fold.open=true;fold.scrollIntoView({block:'center'})}
 for(let x of data.items){
 let part=node30('details',fold);node30('summary',part,'',inboxItem32(x))
 part.ontoggle=()=>{if(!part.open)return
 if(x.kind==='gift'&&!part.querySelector('.look32')){
 let icon=node30('div',part,'look32');icon.innerHTML=piece253(x.item)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)icon.animate([{transform:'scale(.1) rotate(-25deg)'},{transform:'scale(1.1)'},{transform:'none'}],{duration:500})}}
 node30('small',part,'',new Date(x.sent).toLocaleString(vt('en','es')))
 const change=op=>send32(op,{event:x.id},()=>{d.close();circle32()})
 if(x.kind==='gift'){node30('p',part,'',vt(...catalogue24[x.item].slice(0,2))+' · '+(x.note||''));continue}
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
 }catch{box.textContent=vt('Inbox unavailable','Bandeja no disponible')}
}
async function refreshCircle32(){
 if(!user19||!ready17||document.hidden)return
 let gen=generation;try{let me=await call32('list');if(!me.enabled)return;let data=await social32('inbox')
 if(gen!==generation)return;links37(me)
 for(let x of me.links)if(x.status==='received')alert32('circle',x.at+x.code,vt('Friend request','Solicitud de amistad'))
 for(let x of data.items)if(x.incoming||['done','accepted'].includes(x.status))alert32('circle',x.id+x.status,inboxItem32(x))
 put30('rival',data.rival);put30('kindness',data.kindness)
 }catch{}
}
setInterval(refreshCircle32,90000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshCircle32()})
