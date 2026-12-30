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
.pad37 button:nth-child(1){grid-area:2/1}.pad37 button:nth-child(2){grid-area:1/2}.pad37 button:nth-child(3){grid-area:3/2}.pad37 button:nth-child(4){grid-area:2/3}.pad37 button:nth-child(5){grid-area:2/2}
.count37{font-size:66px;text-align:center;color:var(--primary);padding:18vh 0;font-weight:900}
body #arc24 .cup37{display:block;width:90%;margin:0 auto;accent-color:var(--primary);height:36px;touch-action:pan-y}
#arc24 .challenge37{width:100%;background:var(--primary);color:#1b1321;font-weight:bold;margin:8px 0;padding:14px}
`