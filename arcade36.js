function mini30(game,l,board,left,api){
 const hint=node30('strong',board,'hint30'),stage=node30('div',board,'mini30'),controls=node30('div',board,'chips30 center30')
 const colors=['#ff89af','#90d9ff','#ffcf69','#96e3bc','#c4abff','#fa997f','#8be6ea']
 function directions(move){
 let down;stage.style.touchAction='none'
 stage.onpointerdown=e=>{down=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId)}
 stage.onpointerup=e=>{if(!down)return;let a=e.clientX-down[0],b=e.clientY-down[1];down=null;if(Math.hypot(a,b)>10)move(Math.abs(a)>Math.abs(b)?a>0?1:3:b>0?2:0)}
 api.keys=k=>{let i=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(k);if(i<0)i='wdsa'.indexOf(k.toLowerCase());if(i<0)return false;move(i);return true}
 ;[3,0,2,1].forEach(i=>button194(controls,'↑→↓←'[i],()=>move(i)))
if(game===18)controls.classList.add('pad37')
 }
 if(game===18)return snake31(stage,hint,l,api,directions)
 if(game===19){
 const n=[9,13,17,21][l],cells=maze30(n),goal=n*n-n-2
 let p=n+1,moves=0,start=null
 const seen=new Map([[p,0]])
 for(let [q,k] of seen)for(let delta of [-n,1,n,-1])if(cells[q+delta]===0&&!seen.has(q+delta))seen.set(q+delta,k+1)
 const limit=Math.ceil([50,40,30,22][l]+(seen.get(goal)||n)*[1.6,1.25,1,.85][l])
 stage.classList.add('board30');stage.style.gridTemplateColumns='repeat('+n+',1fr)'
 const blocks=cells.map(c=>node30('div',stage,c?'wall30':''))
 blocks[goal].textContent='⚑'
 let timer=node30('strong',board,'clock36');stage.before(timer)
 function tick(){
 let t=start===null?limit:Math.ceil(limit-(performance.now()-start)/1000)
 timer.textContent='◷ '+Math.floor(Math.max(0,t)/60)+':'+String(Math.max(0,t)%60).padStart(2,'0')
 timer.classList.toggle('warn36',t<=10)
 if(t<=0){api.end(0,vt('Time’s up','Se acabó el tiempo'));return}
 if(start!==null)api.later(tick,130)
 }
 function paint(){
 blocks[p].textContent='☁';blocks[p].style.background='#ffe278'
 hint.textContent=moves?vt('Moves · ','Pasos · ')+moves:vt('Reach the flag · move to start','Llega a la bandera · muévete para empezar')
 }
 directions(i=>{
 if(!api.live)return
 const q=p+[-n,1,n,-1][i]
 if(cells[q]!==0)return
 if(start===null){start=performance.now();tick()}
 let t=Math.ceil((performance.now()-start)/1000)
 if(t>limit)return
 blocks[p].textContent='';blocks[p].style.background='';api.effort();moves++;p=q
 if(p===goal)return api.end(1,t+' s',l>=2&&t<=(l===3?110:90)?20:0)
 paint()
 })
 paint();tick();return
 }
 if(game===21)return tower31(stage,hint,l,api)
 return sort31(stage,hint,l,api,controls)
}
function snake31(stage,hint,l,api,directions){
 const n=api.session?.grid36===14?14:11,mid=n===11?58:88
 const cvs=node30('canvas',stage,'snake31'),ctx=cvs.getContext('2d')
 cvs.width=cvs.height=n*48;ctx.scale(2,2)
 let body=[mid,mid-1,mid-2,mid-3],old=body.slice(),food=mid+4,dir=1,queue=[],last=null,waiting=false,paused=false
 const period=()=>Math.max(85,(n===11?[275,225,185,150]:[234,192,155,122])[l]-api.score*5)
 hint.textContent=vt('Swipe or use arrows to start','Desliza o usa las flechas')
 const pos=i=>[12+i%n*24,12+Math.floor(i/n)*24]
 function dot(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
 function paint(t){
 for(let i=0;i<n*n;i++){let [x,y]=pos(i);ctx.fillStyle=(i%n+Math.floor(i/n))%2?'#c3e2c7':'#e8f7dc';ctx.fillRect(x-12,y-12,24,24)}
 let [fx,fy]=pos(food);ctx.strokeStyle='#4d7443';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(fx-4,fy+4);ctx.quadraticCurveTo(fx,fy-14,fx+5,fy-8);ctx.lineTo(fx+5,fy+3);ctx.stroke()
 for(let dx of [-5,5]){dot(fx+dx,fy+4,6,dx<0?'#d53f60':'#fa5168');dot(fx+dx-2,fy+2,1.8,'white')}
 let points=body.map((v,i)=>pos(v).map((z,j)=>z*t+pos(old[i]??v)[j]*(1-t)))
 ctx.lineWidth=17;ctx.strokeStyle='#5754a8';ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();points.forEach(p=>ctx.lineTo(...p));ctx.stroke()
 points.forEach(([x,y],i)=>{if(i)dot(x,y,i%2?5:3,'#938be7')})
 ctx.save();ctx.translate(...points[0]);ctx.rotate((dir-1)*Math.PI/2);dot(0,0,11,'#534696')
 for(let dy of [-5,5]){dot(3,dy,4,'white');dot(5,dy,2,'#291f48')}ctx.restore()
 }
 const pause=button194(stage.nextElementSibling,'Ⅱ',()=>{if(last===null&&!paused)return;paused?resume():hold()})
 pause.setAttribute('aria-label',vt('Pause or resume','Pausar o continuar'))
 function hold(){
 paused=true;pause.textContent='▶';paint(1);hint.textContent=vt('Paused · turn or resume','En pausa · gira o continúa')
 }
 function resume(){
 if(!api.live)return
 paused=false;waiting=false;pause.textContent='Ⅱ';last=performance.now();old=body.slice();hint.textContent=''
 requestAnimationFrame(loop)
 }
 function loop(now){
 if(!api.live||paused)return
 if(document.hidden||now-last>1400){hold();return}
 if(now-last>=period()){
 const next=queue.shift()??dir,q=body[0]+[-n,1,n,-1][next]
 if(q<0||q>=n*n||Math.abs(q%n-body[0]%n)>1){
paint(1);return api.end(api.score)

 }
 api.effort();dir=next;if(api.session)api.session.moves+=dir;old=body.slice();last=now
 if(body.slice(0,-1).includes(q))return api.end(api.score)
 body.unshift(q)
  if(q===food){api.score++;let free=Array.from({length:n*n},(_,i)=>i).filter(i=>!body.includes(i));if(!free.length)return api.end(api.score);food=free[api.session?(api.session.seed=api.session.seed*48271%2147483647)%free.length:Math.floor(Math.random()*free.length)]}else body.pop()
 }
 paint(Math.min(1,(now-last)/period()));requestAnimationFrame(loop)
 }
 directions(i=>{
 if(!api.live)return
 let prev=queue.at(-1)??dir;if(i===(prev+2)%4)return
 if(i!==prev&&queue.length<2)queue.push(i)
 if(last===null||paused||waiting)resume()
 })
 paint(1)
}
function tower31(stage,hint,l,api){
 stage.classList.add('city31')
 let sky=node30('div',stage,'sky31')
 for(let i=0;i<14;i++){let b=node30('span',sky);b.style.height=(12+(i*31)%29)+'%';b.style.opacity=.28+i%3*.16}
 let deck=node30('div',stage,'deck31'),base={x:20,w:60},x=0,w=0,dir=1,locked=0,last=0,moving
 const make=(i,x,w)=>{let floor=node30('div',deck,'floor31');floor.style.cssText='bottom:'+i*32+'px;left:'+x+'%;width:'+w+'%;--facade:'+['#36496d','#714970','#4a5282','#905a61'][i%4];return floor}
 make(0,20,60)
 function spawn(){
 const widths=[[.82,.96,1.08],[.7,.91,1.1],[.63,.88,1.15],[.54,.82,1.18]][l]
 w=Math.min(66,Math.max(15,(40+base.w*.23)*widths[Math.floor(Math.random()*3)]))
 dir=api.score%2?-1:1;x=dir<0?100-w:0;moving=make(api.score+1,x,w)
 deck.style.transform='translateY('+Math.max(0,api.score-5)*32+'px)'
 }
 function drop(){
 if(!api.live||performance.now()<locked)return
 locked=performance.now()+220;api.effort()
 let mid=x+w/2,delta=mid-base.x-base.w/2,perfect=Math.abs(delta)<[5,4,3,2][l],overlap=Math.min(x+w,base.x+base.w)-Math.max(x,base.x)
 if(overlap<=0){
 moving.animate([{transform:'translateY(0)'},{transform:'translateY(380px) rotate(18deg)'}],{duration:410,fill:'forwards'});locked=Infinity;api.later(()=>api.end(api.score),425);return}
 if(perfect)x=Math.max(0,Math.min(100-w,base.x+(base.w-w)/2))
 let cut=perfect?0:Math.max(0,w-overlap-[13,11,9,7][l])*.45
 if(delta<0)x+=cut
 base={x,w:w-cut};moving.style.left=x+'%';moving.style.width=base.w+'%'
 moving.animate([{transform:'translateY(-9px)'},{transform:'translateY(2px)'},{transform:'none'}],{duration:185})
 api.score++;hint.textContent=(perfect?vt('Perfect','¡Perfecto!'):vt('Floor','Piso'))+' · '+api.score
 if(deck.childElementCount>12)deck.firstChild.remove();spawn()
 }
 spawn();hint.textContent=vt('Tap to stack','Toca para apilar')
 stage.tabIndex=0;stage.setAttribute('role','button');stage.setAttribute('aria-label',hint.textContent);stage.onpointerdown=drop;api.keys=k=>{if(![' ','Enter'].includes(k))return false;drop();return true}
 function frame(now){if(!api.live)return;let t=Math.min(50,now-(last||now));last=now;x+=dir*t*([.032,.044,.059,.073][l]+Math.min(.065,.0025*api.score));if(x>=100-w||x<=0){dir=-dir;x=Math.min(100-w,Math.max(x,0))}moving.style.left=x+'%';requestAnimationFrame(frame)}requestAnimationFrame(frame)
}
function mix31(n,depth){
 let a=Array.from({length:n},(_,i)=>[i,i,i,i]).concat([[],[]]),steps=[]
 // Reverse a legal pour. A moved run must be accepted back in full.
 for(let t=0;t<depth;t++){
 let opts=[]
 a.forEach((b,i)=>{let c=b.at(-1);if(b.length<2||b.at(-2)!==c)return
 a.forEach((dest,j)=>{if(i===j||dest.length===4||dest.at(-1)===c)return
 let cap=0;while(cap<4-dest.length&&b[b.length-2-cap]===c)cap++
 if(cap)opts.push([i,j,cap])})})
 if(!opts.length)break
 let [i,j,cap]=opts[Math.floor(Math.random()*opts.length)],amt=1+Math.floor(Math.random()*cap)
 a[j].push(...a[i].splice(-amt));steps.unshift([j,i])
 }
 return {a,steps}
}
function sort31(stage,hint,l,api,controls){
 stage.classList.add('glass31')
 let original,data,undo,picked,busy=false,symbols=local30('symbols',false)
 const ink=['#ec7791','#6bb9f4','#eab647','#61cda6','#ac84eb','#ef9353','#68d9dd','#da75cd']
 function next(){
 let n=Math.min(8,[3,4,5,7][l]+Math.floor(api.score/2)),mix=mix31(n,Math.min(48,[3,7,13,21][l]+api.score))
 if(!mix.a.some(b=>!b.length))mix.a.push([]);original=mix.a;reset()
 }
 function reset(){undo=[];picked=-1;busy=false;data=copy194(original);draw()}
 function draw(){
 hint.textContent=vt('Puzzle ','Puzle ')+(api.score+1)+' · '+undo.length+vt(' pours',' vertidos')
 stage.replaceChildren()
 data.forEach((cup,i)=>{
 let b=chip30(stage,'',()=>pour(i),picked===i);b.setAttribute('aria-label',vt('Bottle ','Botella ')+(i+1)+' · '+cup.map(c=>c+1).join(' '))
 if(l<2&&picked>=0&&picked!==i&&cup.length<4&&(!cup.length||cup.at(-1)===data[picked].at(-1)))b.classList.add('valid36')
 for(let c of cup){let layer=node30('span',b,'',symbols?'●◆▲★✿■♥☀'[c]:'');layer.style.backgroundColor=ink[c]}
 })
 }
 function pour(i){
 if(busy||!api.live)return
 let into=data[i],from=data[picked],c=from?.at(-1)
 if(picked===i){picked=-1;draw();return}
 if(!from){if(!into.length){hint.textContent=vt('Pick a color first','Elige primero un color');return}picked=i;draw();hint.textContent=l<2?vt('Tap a glowing bottle','Toca una botella iluminada'):vt('Choose a destination','Elige el destino');return}
 if(into.length===4||into.length&&into.at(-1)!==c){
 hint.textContent=l>1?vt('That pour doesn’t fit','No cabe esa mezcla'):into.length===4?vt('Full · choose a glowing bottle','Llena · elige una botella iluminada'):vt('Match the top color or use an empty bottle','Busca el mismo color arriba o una botella vacía')
 stage.children[i].animate([{opacity:.4},{opacity:1}],{duration:240});return}
 let a=stage.children[picked],b=stage.children[i],dx=b.offsetLeft-a.offsetLeft,dy=b.offsetTop-a.offsetTop
 busy=true;a.style.zIndex=3;api.effort()
 let rot=dx>=0?1:-1,transform='translate('+(dx-rot*43)+'px,'+(dy-130)+'px) rotate('+rot*73+'deg)'
 a.animate([{transform:'none'},{transform,offset:.35},{transform,offset:.77},{transform:'none'}],{duration:365})
 let stream=node30('i',b);stream.style.background=ink[c];stream.animate([{opacity:0},{opacity:1,offset:.4},{opacity:0}],{duration:250,delay:75})
 undo.push(copy194(data))
 while(from.length&&from.at(-1)===c&&into.length<4)into.push(from.pop())
 api.later(()=>{picked=-1;draw()
 if(data.every(v=>!v.length||v.length===4&&new Set(v).size===1)){api.score++;hint.textContent=vt('✓ Sorted!','✓ ¡Listo!');api.later(next,650)}else busy=false
 },370)}
 button194(controls,vt('Undo','Deshacer'),()=>{if(!busy&&undo.length){data=undo.pop();picked=-1;draw()}})
 button194(controls,vt('Restart','Reiniciar'),()=>{if(!busy)reset()})
 chip30(controls,'◆',e=>{if(busy)return;symbols=!symbols;put30('symbols',symbols);e.currentTarget.setAttribute('aria-pressed',symbols);draw()},symbols).setAttribute('aria-label',vt('Color symbols','Símbolos de color'))
 next()
}
function regalia36(id){
 if(id==null)return ''
 const [metal,gem,d]=({
 16:['#ffcd56','#e8376e','M43 9L57 17L70 2L83 17L97 9L92 23L70 29L48 23Z'],
 17:['#b9eaff','#8949ef','M43 6L55 17L59 9L64 14L72 1L77 15L83 8L85 17L97 6L93 25Q70 19 47 25Z'],
 18:['#86efba','#007968','M46 22Q38 19 39 8Q55 8 60 20Q59 9 70 2Q81 9 80 20Q85 8 101 8Q102 19 94 22Q70 32 46 22Z'],
 19:['#ffbd44','#fc6832','M41 15L54 17L51 5L63 15L70 1L77 15L89 5L86 17L99 15L91 25Q70 21 49 25Z'],
 35:['#ffbc92','#017773','M42 6Q49 21 61 16L57 6L70 14L83 6L79 16Q91 21 98 6L93 24L70 28L47 24Z']
 })[id]
 return '<g class="crown36" stroke-linejoin="round"><path d="'+d+'" fill="'+metal+'" stroke="#733846" stroke-width="1.3"/><path fill="'+gem+'" stroke="white" d="M70 10L76 18L70 25L64 18Z"/><path d="M51 20L60 21M80 21L89 20" stroke="#fff8df" stroke-width="2"/></g>'
}
function silk36(body){
 return '<g stroke="#ffbf93" stroke-width="1.5" stroke-linejoin="round">'+(body?'<path fill="#193141" d="M10 140Q15 107 52 101L70 114L88 101Q125 107 130 140Z"/><path fill="#118687" d="M14 121L38 99L70 114L102 99L126 121L98 111L70 138L42 111Z"/>':'<path fill="#182837" fill-rule="evenodd" d="M34 46Q53 56 70 51Q87 56 106 46L101 67Q96 82 70 68Q44 82 39 67ZM42 56Q56 51 65 61Q51 76 42 56ZM98 56Q84 51 75 61Q89 76 98 56Z"/>')+[1,-1].map(f=>'<g transform="translate(70 0) scale('+f+' 1)">'+(body?'<path fill="none" d="M0 121L10 116L16 107M1 123L16 119L24 112M1 124L14 124L23 132M0 126L9 130L14 138"/>':'<path stroke="#12404a" stroke-width="2.6" fill="none" d="M1 55L10 48L17 39M2 57L19 51L29 39M2 65L14 73L25 80M2 67L9 78L18 83"/>')+'</g>').join('')+''+(body?'<path d="M70 113L76 123L70 133L64 123Z" fill="#6ff4cc"/>':'<ellipse cx="70" cy="62" rx="5" ry="8" fill="#087773"/><circle cx="70" cy="53" r="3.7" fill="#13333c"/>')+'</g>'
}
function polo36(a){
 a.shirt='#782737';a.clothing='Shirt'
 return '<path d="M12 140Q16 110 50 100L70 114L90 100Q124 110 128 140" fill="#822840"/><path d="M23 117Q70 130 117 117M16 131Q70 143 124 131" stroke="#ffd3bb" stroke-width="6" fill="none"/><path fill="#fff4df" stroke="#ac755c" d="M33 106L47 98L70 113L93 98L107 106L90 119L73 113V140H67V113L50 119Z"/><g fill="#854136"><circle cx="70" cy="122" r="1.6"/><circle cx="70" cy="133" r="1.6"/></g>'
}
labels14.berries36=['Cherry pair','Cerezas']
decorIcons.berries36='<path d="M111 105Q172 62 157 23Q202 46 206 103M160 26Q129 1 98 28Q120 53 160 26"/><circle cx="103" cy="125" r="36"/><circle cx="203" cy="120" r="34"/><path d="M82 120Q85 110 95 108M185 116Q188 106 196 105"/>'
labels14.letters36=['A letter of hope','Una carta de esperanza']
ministryIcons.letters36=lineArt('<path d="M54 83L150 16L246 83V161H54ZM54 83L150 143L246 83M54 161L115 123M246 161L185 123"/><path d="M91 104V47H209V104L150 141Z" fill="var(--bg)"/><path d="M112 69Q131 65 150 76Q169 65 188 69V101Q166 99 150 108Q134 99 112 101ZM150 76V108M35 58H17M265 58H283M43 39L29 25M257 39L271 25"/>')
const style36=document.createElement('style')
style36.textContent='.mini30:has(.snake31){border:5px solid #45735b;box-sizing:border-box;overflow:hidden;border-radius:14px}.glass31 button.valid36{outline:3px solid #72e9bd;box-shadow:0 0 14px #52f3ac8c;border-radius:22px}.clock36{display:block;text-align:center;font-variant-numeric:tabular-nums;font-size:1.35rem}.pack248{margin:18px 0}.pack248>svg{width:110px;display:block;margin:auto}.purchased36{width:auto;font-size:14px;padding:5px 10px;margin:3px auto;display:block}.studioMain30:has(.purchased36){grid-template-rows:auto auto auto auto minmax(0,1fr) auto}'
document.head.append(style36)

function outfits36(subs,owned,apply){
 const sets=new Map(),week=monday241()
 function add(ids,label){
 if(ids.length>1&&ids.every(i=>owned.includes(i))&&!sets.has(ids.join()))sets.set(ids.join(),{ids,label})
 }
 add(week.bundle,vt('Wear weekly bundle','Usar paquete semanal'))
 for(let t of (kit24().tx253||[]).slice().reverse())if(t.amount<0&&t.ids.length>1&&t.ids.some(hero35)){
 const full=t.at&&monday241(new Date(t.at)).bundle
 const ids=full&&t.ids.every(i=>full.includes(i))&&full.every(i=>owned.includes(i))?full:t.ids
 add(ids,vt(...catalogue24[ids.find(hero35)].slice(0,2)))
 }
 if(!sets.size)return
 if(sets.size===1){const {ids,label}=sets.values().next().value;button194(subs,label,()=>apply(ids)).className='wear36';return}
 const menu=node30('select',subs,'wear36');menu.add(new Option(vt('Wear a bundle…','Usar paquete…'),''));menu.setAttribute('aria-label',menu.options[0].text)
 for(let [key,o] of sets)menu.add(new Option(o.label,key))
 menu.onchange=()=>{if(menu.value)apply(sets.get(menu.value).ids)}
}
function bundle36(host,kit,drop,sale){
 let missing=drop.bundle.filter(i=>!kit.owned.includes(i))
 if(missing.length>=2){
 let full=missing.reduce((n,i)=>n+cost247(i,sale),0),price=Math.round(full*.85)
 let pack=document.createElement('details');pack.className='pack248'
 pack.innerHTML='<summary>'+vt('Weekly bundle','Paquete semanal')+' · '+missing.length+' · −15%　<s>'+full+'</s> '+coin24(price)+'</summary><p>'+vt('Only items you don’t own. Includes today’s discounts.','Solo artículos que no tienes. Incluye los descuentos de hoy.')+'</p><div>'+drop.bundle.map(i=>'<span>'+(kit.owned.includes(i)?'✓ ':'')+type253(i)+' · '+vt(...catalogue24[i].slice(0,2))+(i===15?vt(' + crown',' + corona'):'')+'</span>').join('')+'</div>'
 let buy=button194(pack,vt('Buy bundle · ','Comprar paquete · ')+price,async()=>{
 if(buy.disabled)return
 if(drop.w!==monday241().w||sale!==discount247()||JSON.stringify(kit24())!==JSON.stringify(kit))return arcade24()
 buy.disabled=true;tx253(kit,-price,missing.includes(15)?missing.concat(20):missing);kit.coins-=price;kit.owned.push(...missing);if(missing.includes(15))kit.owned.push(20)
 if(user19){if(!await buy30(kit,buy))return}else{s.arcade24=kit;save()};if(buy.isConnected)arcade24()})
 buy.className='primary';buy.disabled=kit.coins<price;host.append(pack);pack.open=true;pack.querySelector('summary').insertAdjacentHTML('afterend',dress24(s.prefs.avatar||{},drop.bundle))
 }else if(drop.bundle.length){
 let box=node30('section',host,'pack248')
 box.innerHTML='<strong>'+vt('Weekly bundle','Paquete semanal')+'</strong>'+dress24(s.prefs.avatar||{},drop.bundle)
 for(let i of drop.bundle)node30('p',box,'',(kit.owned.includes(i)?'✓ ':'')+vt(...catalogue24[i].slice(0,2)))
 button194(box,missing.length?vt('Preview last item','Ver último artículo'):vt('✓ Owned · Open Purchased','✓ En tu armario · Ver compras'),()=>missing.length?host.querySelector('[data-fit34="'+missing[0]+'"]')?.click():studio30(true))
 }
}
style36.textContent+=`
body .center30.pad37{display:grid!important;grid-template-columns:repeat(3,54px);justify-content:center;gap:4px}
body .pad37 button{height:45px;width:54px;padding:0;margin:0;font-size:21px;touch-action:manipulation}
.pad37 button:nth-child(1){grid-area:2/2}.pad37 button:nth-child(2){grid-area:2/1}.pad37 button:nth-child(3){grid-area:1/2}.pad37 button:nth-child(4){grid-area:3/2}.pad37 button:nth-child(5){grid-area:2/3}
.count37{font-size:66px;text-align:center;color:var(--primary);padding:18vh 0;font-weight:900}
body #arc24 .cup37{display:block;width:90%;margin:0 auto;accent-color:var(--primary);height:36px;touch-action:pan-y}
#arc24 .challenge37{width:100%;background:var(--primary);color:#1b1321;font-weight:bold;margin:8px 0;padding:14px}
`
const isBanner37=i=>category246[i]==='banner'
function parts37(a,wear){
 const h=wear.find(hero35)
 let crown=a.crown37??h,mask=a.mask37??h,cape=a.cape37??h
 return {crown37:hero35(crown)?crown:0,mask37:mask===35?35:0,cape37:cape>=16&&cape<=19?cape:0}
}
function fullLook37(v,id){return hero35(id)?{...v,crown37:null,mask37:null,cape37:null}:{...v}}
function piecesList37(owned){
 let out=[]
 for(let id of owned.filter(hero35)){
 function add(slot,cat,en,es,crop){
 const title=vt(...catalogue24[id].slice(0,2))+' · '+vt(en,es)
 let art=dress24({...avatarDefaults18,[slot]:id},[]).replace('0 0 140 140',crop)
 out.push({id,slot,cat,title,art})
 }
 add('crown37','hat','Crown','Corona','33 -16 74 74')
 if(id===35)add('mask37','glasses','Mask','Antifaz','25 15 90 90')
 else add('cape37','scarf','Cape','Capa','0 43 140 140')
 }
 return out
}
function wardrobe37(host,k){
 const grid=host.querySelector('.items24')
 if(!grid)return
 const open=new Set(),pieces=piecesList37(k.owned),sets=new Map()
 function include(ids,title){if(ids.length>1&&ids.every(i=>k.owned.includes(i)&&catalogue24[i]))sets.set(ids.join(),{ids,title})}
 if(k.owned.includes(15))include([15,20],vt(...catalogue24[15].slice(0,2)))
 for(let t of (k.tx253||[]))if(t.amount<0&&t.ids.length>1){
 let week=t.at&&monday241(new Date(t.at)).bundle
 include(week&&t.ids.every(i=>week.includes(i))&&week.every(i=>k.owned.includes(i))?week:t.ids,vt('Bundle','Paquete'))}
 include(monday241().bundle,vt('Weekly bundle','Paquete semanal'))
 for(let {ids,title} of sets.values()){
 let set=node30('details',host,'ownedSet37');grid.before(set);set.dataset.hero='set'+ids.join('-')
 node30('summary',set,'',title+' · '+ids.length)
 const v=parts37(s.prefs.avatar||{},k.wear)
 for(let id of [null,...ids]){
 let label=node30('label',set),box=node30('input',label);box.type='checkbox'
 box.checked=id===null?ids.every(i=>k.wear.includes(i)&&pieces.filter(j=>j.id===i).every(j=>v[j.slot]===i)):k.wear.includes(id)
 label.append(document.createTextNode(id===null?vt('Full bundle','Todo el paquete'):vt(...catalogue24[id].slice(0,2))))
 box.onchange=()=>{
 let kit=kit24(),a={...s.prefs.avatar,...v},chosen=id===null?ids:[id]
 for(let i of chosen){
 if(!kit.owned.includes(i))return
 kit.wear=box.checked?fit24(kit,i):kit.wear.filter(j=>j!==i)
 if(id===null)for(let p of pieces.filter(p=>p.id===i))if(box.checked||a[p.slot]===i)a[p.slot]=box.checked?i:0
 if(box.checked&&category246[i]==='hat')a.crown37=0
 if(box.checked&&category246[i]==='glasses')a.mask37=0
 }
 let y=scrollY;a.updated253=kit.styleTime253=Date.now();s.prefs.avatar=a;s.arcade24=kit;save();arcade24()
 let next=document.querySelector('details[data-hero="'+set.dataset.hero+'"]');if(next)next.open=true;scrollTo(0,y)
 }
 }
 }
 const items=Array.from(grid.children)
 for(let [i,b] of items.entries()){
 let id=k.owned.slice().sort((a,b)=>catalogue24[a][2]-catalogue24[b][2])[i]
 if(!hero35(id))continue
 let box=node30('div',grid,'ownedSet37');b.before(box);box.append(b)
 const details=node30('details',box);details.dataset.hero=id
 node30('summary',details,'',vt('Pieces','Piezas'))
 const row=(title,active,change)=>{
 let label=node30('label',details),input=node30('input',label);input.type='checkbox';input.checked=active
 label.append(document.createTextNode(title))
 input.onchange=()=>{
 const kit=kit24();if(!kit.owned.includes(id))return
 let v={...s.prefs.avatar,...parts37(s.prefs.avatar||{},kit.wear),updated253:Date.now()}
 change(kit,v,input.checked)
 kit.styleTime253=v.updated253;s.prefs.avatar=v;s.arcade24=kit;pick24=id
 let y=scrollY;for(let el of grid.querySelectorAll('details[open]'))open.add(el.dataset.hero)
 save();arcade24()
 for(let el of document.querySelectorAll('.ownedSet37 details'))el.open=open.has(el.dataset.hero)
 scrollTo(0,y)
 }}
 const parts=parts37(s.prefs.avatar||{},k.wear),mine=pieces.filter(i=>i.id===id)
 row(vt('Full outfit','Conjunto completo'),k.wear.includes(id)&&mine.every(x=>parts[x.slot]===id),(kit,v,on)=>{
 if(on){kit.wear=fit24({wear:kit.wear.filter(x=>![20,6,1,29].includes(x))},id);for(let item of mine)v[item.slot]=id}
 else{kit.wear=kit.wear.filter(x=>x!==id);for(let item of mine)if(v[item.slot]===id)v[item.slot]=0}})
 row(vt('Clothing','Ropa'),k.wear.includes(id),(kit,v,on)=>kit.wear=on?fit24(kit,id):kit.wear.filter(j=>j!==id))
 for(let part of mine)row(part.title.split(' · ').pop(),parts[part.slot]===id,(kit,v,on)=>{v[part.slot]=on?id:0;if(on&&part.slot!=='cape37')kit.wear=without246(kit.wear,part.cat)})
 }
}
function fashion37(w){
 let top=w.includes(40)?'<g stroke="#873c59" stroke-linejoin="round"><path d="M10 140Q12 108 39 104L54 101Q70 120 86 101L101 104Q128 108 130 140Z" fill="#f5dfcb"/><path d="M9 140Q6 100 43 101L50 97Q56 113 93 140H30L31 126L28 140Z" fill="#d86181"/><path d="M131 140Q132 102 99 101L90 97Q83 115 40 140H108L109 126L113 140Z" fill="#ed8197"/><path d="M45 100Q49 110 71 123M94 100Q87 115 48 139" stroke="#ffd5de" stroke-width="4" fill="none"/><path d="M54 132Q37 116 36 129Q36 138 54 132Q75 138 68 125Q65 120 54 132L42 141M54 132L65 141" fill="#fff0db"/><path d="M17 125L23 111M122 124L118 112" stroke="#ffbbc8" stroke-width="3"/></g>':''
 return top+(w.includes(41)?'<path d="M48 103Q69 144 92 103" fill="none" stroke="#885535" stroke-width="3"/><path d="M48 102Q69 143 92 102" fill="none" stroke="#ffe798" stroke-width="2"/><ellipse cx="70" cy="128" rx="6" ry="8" fill="#92d9d3" stroke="#ffdf80" stroke-width="2.5"/><circle cx="68" cy="125" r="2" fill="white"/>':'')
}
function dual37(a,w){return w.some(i=>[2,7,25,26].includes(i))||/wave|wavy|layer|long|bun|curl|braid|pony|wolf|half|claw/i.test(a.hair||'')}
let shadeId37=0
function ombre37(a,w,svg){
 const tint=a.shade37||({Honey:'#f4c477',Lilac:'#c096ec',Silver:'#deddee'})[a.lights30],base=a.hairColor||'#663e38'
 if(!dual37(a,w)||!/^#[a-f0-9]{6}$/i.test(tint)||!/^#[a-f0-9]{6}$/i.test(base))return svg
 const id='ombre37'+(++shadeId37),bun=w.includes(26)||/bun/i.test(a.hair)
 return svg.replaceAll('fill="'+base+'"','fill="url(#'+id+')"').replaceAll('stroke="'+base+'"','stroke="url(#'+id+')"').replace(/<svg[^>]*>/,m=>m+'<defs><linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="50" y1="'+(bun?43:19)+'" x2="65" y2="'+(bun?1:99)+'"><stop offset="12%" stop-color="'+base+'"/><stop offset="100%" stop-color="'+tint+'"/></linearGradient></defs>')
}
function shine37(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 let d=Array.from(document.querySelectorAll('dialog[open]')).at(-1)||document.body
 for(let i=0;i<10;i++){const x=node30('span',d,'shine37','✦');x.style.cssText='position:fixed;top:48%;left:50%;pointer-events:none;color:var(--secondary);z-index:9999999';let a=2*Math.PI*i/10
 x.animate([{opacity:0},{opacity:1,offset:.24},{transform:'translate('+Math.sin(a)*112+'px,'+Math.cos(a)*100+'px) rotate(80deg)',opacity:0}],{duration:780+i*20}).onfinish=()=>x.remove()}
}
const spark37='<path d="M0-12Q2-2 12 0Q2 2 0 12Q-2 2-12 0Q-2-2 0-12" fill="#fff4bd"/>'
const bow37='<g stroke="#ab406d" stroke-width="2"><path d="M0 0Q-19 31-42 36L-23 40L-20 53Q-4 38 0 6Q12 37 36 44L31 30L47 24Q25 24 0 0" fill="#ec79a2"/><path d="M0 0Q-49-48-48-5Q-46 23 0 4Q44 23 46-8Q43-43 0 0Z" fill="#ffa8be"/><path d="M-36-8L-2 2L30-8" stroke="#fff1dc" fill="none"/><rect x="-7" y="-8" width="14" height="18" rx="6" fill="#fa7b9a"/></g>'
const st37=(x,y,k,v,r=0)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')">'+v+'</g>'
const treats37={
disco37:['Mirror ball','Bola de espejos','<path stroke="currentColor" stroke-width="5" d="M150 0V30"/><circle fill="#947ab7" cx="150" cy="94" r="68"/>'+Array.from({length:9},(_,j)=>{let y=(j-4)*14,w=Math.sqrt(65**2-y*y);return Array.from({length:9},(_,i)=>'<rect x="'+(150+(i-4.5)*w/5)+'" y="'+(88+y)+'" width="'+(w/5-1)+'" height="12" rx="2" fill="'+['#ffd6e6','#eee4ff','#ffc0db','#fffcef','#a4dafa','#cbaffc'][(i*7+j*j+Math.floor(i*j/3))%6]+'"/>').join('')}).join('')+st37(99,57,2,spark37)+st37(229,103,1.6,spark37)+st37(186,129,1,spark37)],
weights37:['Dumbbells','Mancuernas',[-25,25].map((r,j)=>st37(142,j?114:69,.78,'<g stroke="#9d4573" stroke-width="4"><rect x="-110" y="-10" width="220" height="20" rx="10" fill="#ffe4e9"/>'+[-95,-70,70,95].map(x=>'<rect x="'+(x-13)+'" y="-37" width="26" height="74" rx="12" fill="'+(j?'#fb87b9':'#e1beff')+'"/><path stroke="white" d="M'+(x-6)+' -25v22"/>').join('')+'</g>',r)).join('')+st37(240,48,1.4,spark37)],
choc37:['Chocolate','Chocolate',st37(144,85,1,'<rect x="-48" y="-74" width="96" height="148" rx="7" fill="#592e35"/>'+[-39,4].flatMap(x=>[-68,-29].map(y=>'<rect x="'+x+'" y="'+y+'" width="35" height="33" fill="#a35d45" rx="6" stroke="#d79261" stroke-width="4"/>')).join('')+'<path fill="#fff6dd" d="M-53-4L-29 7L-9-11L18 4L53-18V72H-53Z"/><path fill="#ed7a9b" d="M-53 2L0 23L53-8V82H-53Z"/><path fill="#fff3ca" d="M0 38C-21 14-36 44 0 61C36 14 21 14 0 38"/>',22)],
music37:['Headphones','Audífonos','<path d="M76 106C63-12 236-12 224 106" fill="none" stroke="#9675ac" stroke-width="24"/><path d="M76 94C77-4 219-4 224 94" fill="none" stroke="#f8cef5" stroke-width="12"/>'+[1,-1].map(i=>'<g transform="translate(150 0) scale('+i+' 1)"><rect x="49" y="84" width="49" height="69" rx="22" fill="#f090ac" stroke="#934760" stroke-width="5"/><rect x="40" y="80" width="19" height="78" rx="9" fill="#ffe4f1"/>'+st37(77,118,1.3,spark37)+'</g>').join('')],
scent37:['Perfume','Perfume','<g stroke="#a75f83" stroke-width="5"><rect x="91" y="60" width="118" height="102" rx="26" fill="#ffd8eb"/><path d="M102 100H198V135Q198 151 179 151H120Q102 151 102 133Z" fill="#f590b0" stroke="none"/><rect x="131" y="34" width="38" height="24" fill="#ffda7a"/><path d="M121 10H179L164 35H136Z" fill="#fff6de"/></g>'+st37(185,63,.65,bow37,18)+st37(150,115,2,spark37)],
mocha37:['Latte','Café con leche','<g stroke="#ac624d" stroke-width="6"><ellipse cx="150" cy="143" rx="102" ry="21" fill="#ffb499"/><circle cx="222" cy="87" r="27" fill="none"/><path d="M77 57Q80 150 149 146Q217 150 221 57" fill="#fff1da"/><ellipse cx="149" cy="56" rx="72" ry="27" fill="#ce8964"/></g><path d="M149 71C71 45 129 30 149 51C167 31 222 45 149 71" fill="#fff5da"/>']}
for(const [id,[en,es,svg]] of Object.entries(treats37)){labels14[id]=[en,es];decorIcons[id]='<g fill="none">'+svg+'</g>';ministryIcons[id]=decorIcons[id]}
function tile37(art,w=180,h=140){return 'url(data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+art+'</svg>').replace(/[()']/g,x=>'%'+x.charCodeAt().toString(16))+')'}
const stars37=tile37(st37(20,30,.7,spark37)+st37(92,74,.38,spark37)+st37(140,22,.45,spark37)+'<circle cx="55" cy="105" r="2" fill="#fff5e6"/>')
const sky37=tile37('<path fill="#ffffff44" d="M8 70Q8 47 29 52C30 19 74 21 76 53Q105 46 104 70Z"/>',165,108)
const blooms37=tile37(st37(40,40,1,Array.from({length:6},(_,i)=>st37(0,0,1,'<ellipse cy="-14" rx="8" ry="13" fill="#ff98bd77"/>',60*i)).join('')+'<circle r="7" fill="#ffe49b"/>'),95,95)
function paper37(i){
 const shade=s.prefs.mode==='light'?'#fffaf2ee':'#130f21e6'
 let layers=[
 [tile37(st37(54,56,.83,bow37,-14)+st37(126,96,.9,spark37),165,135),'linear-gradient(135deg,#ffc7df,#fb91b4)'],
 [tile37('<path d="M120 14A52 52 0 1 0 173 86A55 55 0 0 1 120 14" fill="#ffe6ab"/>',230,160)+' right top no-repeat',stars37,'linear-gradient(145deg,#191934,#51488d)'],
 [tile37(st37(0,0,.4,decorIcons.cherry),125,94),'repeating-linear-gradient(90deg,#ff858566 0 16px,transparent 16px 32px)','repeating-linear-gradient(#ffc5b5 0 16px,#fff4e0 16px 32px)'],
 [sky37,'radial-gradient(circle at 80% 54%,#fff7c5 0 8%,transparent 8.4%)','linear-gradient(#9482ce,#ffaba4 53%,#ffdc9b 54%,#7bbdcf 64%,#524e99)']
 ][i-36]
 return ['linear-gradient(100deg,'+shade+' 0%, '+shade+' 28%,transparent 98%)',...layers].join(',')
}
function bannerTile37(id){return '<svg viewBox="0 0 150 106" style="border-radius:12px;background:'+paper37(id)+'"></svg>'}
function premiumPicker37(){
 let ids=kit24().owned.filter(isBanner37)
 return ids.length?'<b>'+vt('Purchased','Compras')+'</b><div class="tones198 premium37">'+ids.map(i=>'<button type="button" aria-pressed="'+kit24().wear.includes(i)+'" onclick="wearPaper37('+i+')"><span style="background:'+paper37(i)+'"></span>'+vt(...catalogue24[i].slice(0,2))+'</button>').join('')+'</div>':''
}
function wearPaper37(id){let k=kit24();if(!k.owned.includes(id))return;k.wear=k.wear.includes(id)?without246(k.wear,'banner'):fit24(k,id);k.styleTime253=Date.now();s.arcade24=k;save()}
function homePreview37(id){
 let d=modal17(vt('Home preview','Vista de inicio'),''),copy=document.querySelector('header.hero').cloneNode(true)
 d.classList.add('paperView37');copy.inert=true;copy.style.setProperty('background',paper37(id),'important')
 let frame=document.createElement('div'),root=frame.attachShadow({mode:'open'}),wrap=document.createElement('main')
 for(let style of document.querySelectorAll('style'))root.append(style.cloneNode(true))
 wrap.style.cssText='padding:0;margin:0;width:100%;min-height:0;display:block'
 wrap.append(copy);root.append(wrap);d.querySelector('.cancel17').before(frame)
}
const pref37=pref
pref=function(k,v){
 if(k==='bannerStyle'){let kit=kit24();kit.wear=without246(kit.wear,'banner');kit.styleTime253=Date.now();s.arcade24=kit}
 pref37(k,v)
}
const skinOld37=skin212
skin212=function(i){
 let n=order212.indexOf(i),art=[sky37,blooms37,stars37,'repeating-linear-gradient(45deg,#ffffff1c 0 9px,transparent 9px 28px)',tile37(st37(60,40,.5,bow37),115,90),sky37+' 0 0 / 260px 160px','repeating-radial-gradient(ellipse at 100% 80%,transparent 0 24px,#ffe59844 25px 27px)',stars37+' 0 0 / 95px 85px',blooms37+' 0 0 / 162px 162px',tile37(st37(30,40,1.3,spark37),72,92),'repeating-linear-gradient(90deg,#ff97bc22 0 24px,transparent 24px 48px)',stars37][n]
 return (art?art+',':'')+skinOld37(i)
}
style36.textContent+=`.ownedSet37{min-width:0}.ownedSet37>button{width:100%}.ownedSet37 label{display:flex;align-items:center;gap:4px;font-size:13px}.ownedSet37 input{width:19px;height:19px}.ownedSet37 summary{padding:8px;font-size:14px;cursor:pointer}.premium37:empty{display:none}.paperView37 .cloneface22{width:70px;padding:0}.paperView37 .cloneface22 svg{width:100%}.paperView37 .clonelang{position:absolute;right:12px;bottom:14px;width:auto}`
function contactFin37(v,h,c){
 let y=h==='Long'?94:74
 return (['Long','Medium'].includes(h)?'<path fill="'+c+'" d="M26 33Q21 49 20 '+y+'Q35 '+(y-2)+' 34 63L29 41M74 33Q79 49 80 '+y+'Q65 '+(y-2)+' 66 63L71 41"/>':'')+
 '<g stroke="#453348" stroke-width="3" fill="none" stroke-linecap="round"><path d="M41 43v2m18-2v2m-14 9q5 4 10 0"/>'+({
 Glasses:'<circle cx="40" cy="44" r="8"/><circle cx="60" cy="44" r="8"/><path d="M48 43h4"/>',
 Bow:'<path d="M70 23q-21-17-15 4l15-4q20 15 14-7Z" fill="#ff82af"/>',
 Hat:'<path fill="#f9c867" d="M29 28Q27 7 50 7T71 28Q105 42 50 39T29 28Z"/>',
 Headband:'<path stroke="#fd99b9" stroke-width="6" d="M26 36Q50 4 74 36"/>',
 Clip:'<path stroke="#ffc368" stroke-width="6" d="M28 31l12-6"/>'}[v.iconExtra]||'')+'</g>'
}
let other37=false
function personalColors37(menu){other37=!!menu.selectedIndex;menu.nextElementSibling.style.display=other37?'none':'';menu.parentElement.querySelector('.colors37').hidden=!other37}
function personalColorsHTML37(){
 return '<div class="colors37" '+(other37?'':'hidden')+'>'+categories29().map(([n,c],i)=>'<label>'+(i===0?vt('Chores & cleaning','Tareas y limpieza'):i===5?vt('Other & custom','Otras y personalizadas'):n)+'<input type="color" value="'+c+'" onchange="s.prefs.activityColors={...s.prefs.activityColors,other'+i+':this.value};save()"></label>').join('')+'</div>'
}
function clock37(mins){
 if(typeof mins==='string')mins=+mins.slice(0,2)*60+Number(mins.slice(-2))
 const h=Math.floor(mins/60)%24
 return (h%12||12)+':'+String(mins%60).padStart(2,'0')+' '+(h<12?vt('AM','a. m.'):vt('PM','p. m.'))
}
function pickerTime37(input){
 input.type='hidden'
 const row=node30('span',input.parentElement,'clock37')
 function part(label,opts){
 let sel=node30('select',row);sel.setAttribute('aria-label',label);opts.forEach(x=>sel.add(new Option(x,x)));return sel}
 const h=part(vt('Hour','Hora'),['—',...Array.from({length:12},(_,i)=>i+1)]),m=part(vt('Minutes','Minutos'),Array.from({length:60},(_,i)=>String(i).padStart(2,'0'))),ap=part(vt('Period','Período'),vt(['AM','PM'],['a. m.','p. m.']))
 function read(){let [a,b]=input.value.split(':');h.value=a?+a%12||12:'—';m.value=b||'00';ap.selectedIndex=+a>=12?1:0}
 row.onchange=e=>{if(h.selectedIndex===0&&e.target!==h)h.value='12';input.value=h.selectedIndex?String(+h.value%12+12*ap.selectedIndex).padStart(2,'0')+':'+m.value:'';input.dispatchEvent(new Event('input',{bubbles:true}))}
 input.addEventListener('input',read);input.form?.addEventListener('reset',()=>queueMicrotask(read));read()
}
function dot37(){
 const unread=!local30('today37',false)||local30('alerts',[]).some(x=>!x.read)
 for(let b of document.querySelectorAll('.bell23,#bell211')){b.classList.toggle('unread37',unread);b.setAttribute('aria-label',vt('Notifications','Avisos')+(unread?vt(' · New',' · Nuevas'):''))}
}
function announce37(p){
 if(local30('today37',false))return
 let box=node30('article',p,'card30 news37')
 node30('strong',box,'',vt('What’s new today?','¿Qué hay de nuevo hoy?'))
 node30('p',box,'',vt('Meet friends in Cloud Circle, send gifts and challenge each other. Mix hero accessories, try Home banners and choose colors for personal plans. Bowling and Cup Pong now show your aim.','Conecta con amigos en Cloud Circle, envía regalos y acepta retos. Combina accesorios, prueba portadas y elige colores para tus planes. Ahora puedes apuntar mejor en Bolos y Vasos.'))
 button194(box,vt('Got it','Entendido'),()=>{put30('today37',true);box.remove();dot37()})
}
style36.textContent+=`
.colors37:not([hidden]){display:grid;grid-template-columns:1fr 1fr;gap:10px}.colors37 input{padding:2px;min-height:38px}
body .clock37{display:grid;grid-template-columns:1fr 1fr 1.45fr;gap:4px}body .clock37 select{appearance:none;min-width:0;width:100%;padding:10px 3px;text-align:center;font-size:16px}
@media(max-width:600px){.time35{grid-template-columns:1fr}}
body .rail30>div>*{width:90px;touch-action:auto!important}
.unread37{position:relative!important}.unread37:after{content:"";width:8px;height:8px;background:var(--primary);box-shadow:0 0 0 2px var(--paper30);border-radius:50%;position:absolute;right:3px;top:4px}
dialog[open]:not(.full30){max-height:90dvh;overflow-y:auto;overscroll-behavior:contain;scroll-padding-top:50px}
`
function privacy37(p){
 let box=node30('details',p,'privacy37')
 node30('summary',box,'',vt('How Cloud Circle works','Cómo funciona Cloud Circle'))
 node30('p',box,'',vt('Approved friends see your name, ID, look and chosen game badge. Send gifts or challenges. Only free times you choose and confirm can be shared.','Tus amigos aprobados ven tu nombre, ID, estilo e insignia de juego elegida. Envía regalos o retos. Solo se comparten horarios libres que elijas y confirmes.'))
 node30('p',box,'',vt('Hours, spiritual progress and badges, studies, visits, addresses, notes, calendar, busy times, balances and records stay private. Your bell shows personal alerts, gifts and requests.','Tus horas, progreso e insignias espirituales, estudios, visitas, direcciones, notas, agenda, horas ocupadas, saldos y registros son privados. Tu campana muestra avisos, regalos y solicitudes personales.'))
 button194(box,vt('Quick tour','Guía rápida'),()=>{box.closest('dialog').close();tour30(true)})
}
function friendLook37(p,data,art){
 const id=data.look?.wear?.find(isBanner37)
 if(id)art.style.background=paper37(id)
 art.tabIndex=0;art.role='button';art.setAttribute('aria-label',vt('Enlarge avatar','Ampliar avatar'))
 art.onclick=()=>{let [d,b]=sheet32(data.name);d.classList.add('circle32','zoomFriend37');let copy=art.cloneNode(true);copy.removeAttribute('role');copy.removeAttribute('tabindex');b.append(copy);if(data.badge)node30('strong',b,'',gameTitle24(data.badge))}
 art.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();art.click()}}
}
function links37(me){
 let states=local30('links37',{})
 for(let x of me.links)if(x.status==='friends'&&states[x.code]==='sent')alert32('circle','accepted-'+x.code+x.at,vt('Request accepted · ','Solicitud aceptada · ')+x.name)
 put30('links37',Object.fromEntries(me.links.map(x=>[x.code,x.status])))
}
function gamePin37(){
 const icons={13:'🎹',18:'🍒',19:'🗝️',21:'🏙️',22:'🎨'},ids=kit24().extra30.wins.filter(x=>icons[x])
 const b=$('gamePin37')||button194(document.querySelector('header.hero'),'',()=>{
 let d=modal17(vt('Arcade badge','Insignia de juegos'),'')
 let box=node30('div',d,'chips30')
 d.querySelector('.cancel17').before(box)
 for(let j of [null,...kit24().extra30.wins.filter(x=>icons[x])])chip30(box,j?icons[j]+' '+gameTitle24(j):vt('None','Ninguna'),()=>{d.close();pref('gaming37',j||-1)},j===s.prefs.gaming37)
 if(!kit24().extra30.wins.some(x=>icons[x]))button194(box,vt('See goals','Ver metas'),()=>{d.close();book30()})
 })
 b.id='gamePin37';b.hidden=simple251();b.textContent=ids.includes(s.prefs.gaming37)?icons[s.prefs.gaming37]:'🎮'
 b.setAttribute('aria-label',vt('Choose arcade badge','Elegir insignia de juegos'))
}
const theme37=theme
theme=function(){
 theme37()
 const h=document.querySelector('header.hero'),id=kit24().wear.find(isBanner37)
 if(id)h.style.setProperty('background',paper37(id),'important')
 h.classList.toggle('premiumHome37',!!id)
 let lang=$('lang');lang.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12H22"/></svg> '+vt('EN','ES');lang.setAttribute('aria-label',vt('Switch to Spanish','Cambiar a inglés'));h.append(lang)
 gamePin37()
}
style36.textContent+=`
.hero :is(#lang,.clonelang){position:absolute!important;right:13px;bottom:15px;width:auto!important;display:flex;align-items:center;gap:5px;padding:8px;font-size:13px;z-index:3}
.hero :is(#gamePin37,.clonegamePin37,.clonebadge198){position:absolute;right:10px;top:50px;z-index:3;border-radius:100%;width:34px;height:34px;padding:0;font-size:20px;line-height:1;min-height:34px}
.hero .clonebadge198{top:9px}.hero .clonebadge198 svg{width:100%}
body main .hero #circleLink,.hero .clonecircleLink{display:block;width:max-content;padding:10px 14px;border-radius:14px;background:linear-gradient(120deg,color-mix(in srgb,var(--primary) 22%,var(--paper30)),var(--paper30));border:1px solid var(--primary);font-weight:700}
.hero :is(#seek32,.cloneseek32){display:block;width:max-content;margin-top:6px}
.hero.premiumHome37 :is(p,h1,.eyebrow){text-shadow:0 1px 4px var(--paper30)}
.circle32 .look32{cursor:zoom-in;border-radius:18px}.zoomFriend37 .look32{width:min(74vh,100%)!important;max-width:none!important}.privacy37{margin-bottom:12px}.paperView37 .hero{display:flex;position:relative;overflow:hidden;padding:16px}.paperView37 .hero h1{display:flex;align-items:center}.paperView37 .hero-art{width:28%}
`