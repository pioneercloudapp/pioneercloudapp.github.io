function mini30(game,l,board,left,api){
 const hint=node30('strong',board,'hint30'),stage=node30('div',board,'mini30'),controls=node30('div',board,'chips30 center30')
 const colors=['#ff89af','#90d9ff','#ffcf69','#96e3bc','#c4abff','#fa997f','#8be6ea']
 function directions(move){
 let down;stage.style.touchAction='none'
 stage.onpointerdown=e=>{down=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId)}
 stage.onpointercancel=()=>down=null
 stage.onpointermove=stage.onpointerup=e=>{if(!down)return;let a=e.clientX-down[0],b=e.clientY-down[1];if(Math.hypot(a,b)<=10)return;down=null;move(Math.abs(a)>Math.abs(b)?a>0?1:3:b>0?2:0)}
 api.keys=k=>{let i=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(k);if(i<0)i='wdsa'.indexOf(k.toLowerCase());if(i<0)return false;move(i);return true}
 ;[3,0,2,1].forEach(i=>{
 let b=button194(controls,'↑→↓←'[i],e=>{if(!e?.detail)move(i)})
 b.onpointerdown=e=>{if(e.button===0){move(i);b.animate([{background:'var(--primary,#ff76b7)',transform:'scale(.91)'},{transform:'none'}],{duration:175})}}
 })
if(game===18)controls.classList.add('pad37')
 }
 if(game===18)return snake31(stage,hint,l,api,directions)
 if(game===19){
 const n=[11,15,21,25][l],goal=n*n-n-2
 let cells=maze30(n),best=0
 for(let k=0;k<2+l*3;k++){
 let a=maze30(n),path=new Map([[n+1,0]])
 for(let [p,d] of path)for(let v of [-1,1,n,-n])if(a[p+v]===0&&!path.has(p+v))path.set(p+v,d+1)
 let dist=path.get(goal);if(dist>best){best=dist;cells=a}
 if(best>=n*[1.6,2.8,4,5][l])break
 }
 let p=n+1,moves=0,start=null
 const seen=new Map([[p,0]])
 for(let [q,k] of seen)for(let delta of [-n,1,n,-1])if(cells[q+delta]===0&&!seen.has(q+delta))seen.set(q+delta,k+1)
 const limit=Math.ceil([32,22,15,9][l]+(seen.get(goal)||n)*[1,.68,.45,.32][l])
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
 if(p===goal)return api.end(1,t+' s',l>=2&&t<=Math.min(limit*.72,l===3?110:90)?20:0)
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
 paused=false;waiting=false;pause.textContent='Ⅱ';last=performance.now()-period();old=body.slice();hint.textContent=''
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
 w=Math.min(66,Math.max(15,(40+base.w*.23)*widths[api.session?(api.session.seed*48271+(api.score+1)*69623)%2147483647%3:Math.floor(Math.random()*3)]))
 dir=api.score%2?-1:1;x=dir<0?100-w:0;moving=make(api.score+1,x,w)
 deck.style.transform='translateY('+Math.max(0,api.score-5)*32+'px)'
 }
 function drop(){
 if(!api.live||performance.now()<locked)return
 locked=performance.now()+220;api.effort()
 let mid=x+w/2,delta=mid-base.x-base.w/2,perfect=Math.abs(delta)<[5,4,3,2][l],overlap=Math.min(x+w,base.x+base.w)-Math.max(x,base.x)
 if(overlap<=0){
 moving.animate([{transform:'translateY(0)'},{transform:'translateY(380px) rotate(18deg)'}],{duration:410,fill:'forwards'});locked=Infinity;api.later(()=>api.end(api.score),425);return}
 if(api.session)api.session.moves=JSON.stringify([...JSON.parse(api.session.moves||'[]'),x])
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
 let [i,j,cap]=opts[Math.floor(Math.random()*opts.length)],amt=depth>9&&Math.random()<.8?1:1+Math.floor(Math.random()*cap)
 a[j].push(...a[i].splice(-amt));steps.unshift([j,i])
 }
 return {a,steps}
}
function sort31(stage,hint,l,api,controls){
 stage.classList.add('glass31')
 let original,data,undo,picked,busy=false,symbols=local30('symbols',false)
 const ink=['#ec7791','#6bb9f4','#eab647','#61cda6','#ac84eb','#ef9353','#68d9dd','#da75cd','#427296','#ac603e']
 let deadline=0,budget,watch=node30('strong',stage.parentNode,'clock36')
 stage.before(watch)
 function clock(){
 let t=deadline?Math.ceil((deadline-performance.now())/1000):budget
 watch.textContent='◷ '+Math.floor(Math.max(0,t)/60)+':'+String(Math.max(0,t)%60).padStart(2,'0')
 watch.classList.toggle('warn36',t<=10)
 if(t<=0){api.end(api.score,vt('Time’s up','Se acabó el tiempo'));return}
 if(deadline)api.later(()=>{if(deadline)clock()},180)
 }
 function next(){
 let n=Math.min(10,[3,5,7,9][l]+Math.floor(api.score/2)),depth=Math.min(3*n,[5,11,19,26][l]+api.score*2),mix=mix31(n,depth)
 for(let i=0;i<16&&mix.steps.length<depth;i++){let other=mix31(n,depth);if(other.steps.length>mix.steps.length)mix=other}
 budget=Math.max([90,70,55,38][l],[158,120,90,64][l]-api.score*4)+Math.max(0,mix.steps.length-18)
 deadline=0;clock()
 if(!mix.a.some(b=>!b.length))mix.a.push([]);original=mix.a;reset()
 }
 function reset(){undo=[];picked=-1;busy=false;data=copy194(original);draw()}
 function draw(){
 hint.textContent=vt('Puzzle ','Puzle ')+(api.score+1)+' · '+undo.length+vt(' pours',' vertidos')
 stage.replaceChildren()
 data.forEach((cup,i)=>{
 let b=chip30(stage,'',()=>pour(i),picked===i);b.setAttribute('aria-label',vt('Bottle ','Botella ')+(i+1)+' · '+cup.map(c=>c+1).join(' '))
 if(l<2&&picked>=0&&picked!==i&&cup.length<4&&(!cup.length||cup.at(-1)===data[picked].at(-1)))b.classList.add('valid36')
 for(let c of cup){let layer=node30('span',b,'',symbols?'●◆▲★✿■♥☀♣☾'[c]:'');layer.style.backgroundColor=ink[c]}
 })
 }
 function pour(i){
 if(busy||!api.live)return
 let into=data[i],from=data[picked],c=from?.at(-1)
 if(picked===i){picked=-1;draw();return}
 if(!from){if(!into.length){hint.textContent=vt('Pick a color first','Elige primero un color');return}if(!deadline){deadline=performance.now()+budget*1000;clock()}picked=i;draw();hint.textContent=l<2?vt('Tap a glowing bottle','Toca una botella iluminada'):vt('Choose a destination','Elige el destino');return}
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
 if(data.every(v=>!v.length||v.length===4&&new Set(v).size===1)){deadline=0;api.score++;hint.textContent=vt('✓ Sorted!','✓ ¡Listo!');api.later(next,650)}else busy=false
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
 buy.className='primary';buy.disabled=kit.coins<price;host.append(pack);pack.open=true;pack.querySelector('summary').insertAdjacentHTML('afterend',dress24(fullLook37({...s.prefs.avatar,headphones:false,bow:false,glasses:'None',hat:'None',pin:'None',scarf:'None'},drop.bundle.find(hero35)),drop.bundle))
 }else if(drop.bundle.length){
 let box=node30('section',host,'pack248')
 box.innerHTML='<strong>'+vt('Weekly bundle','Paquete semanal')+'</strong>'+dress24(fullLook37({...s.prefs.avatar,headphones:false,bow:false,glasses:'None',hat:'None',pin:'None',scarf:'None'},drop.bundle.find(hero35)),drop.bundle)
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
function dual37(a,w){return w.some(i=>[2,7,25,26,45].includes(i))||/wave|wavy|layer|long|bun|curl|braid|pony|wolf|half|claw/i.test(a.hair||'')}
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
function edge38(which){
 const glint=(x,y,r)=>st37(x,y,r,spark37)
 const wisps='<path d="M6 69Q14 58 36 59C51 28 85 45 90 58Q115 55 130 69Z M144 46Q151 39 159 40Q170 23 191 44Z" fill="#fff" opacity=".32"/>'
 let motifs={
 bow:st37(104,48,.41,bow37,-13)+st37(34,65,.22,bow37,20)+glint(71,57,.23)+glint(149,45,.31),
 moon:'<path d="M113 18a24 24 0 1 0 22 37 25 25 0 0 1-22-37" fill="#ffedb6"/>'+glint(50,36,.37)+glint(155,23,.29)+glint(74,60,.24),
 bloom:st37(106,54,.82,Array.from({length:6},(_,j)=>st37(0,0,1,'<ellipse cy="-12" rx="7" ry="11" fill="#ff98bd88"/>',60*j)).join('')+'<circle r="6" fill="#ffe49b"/>')+glint(60,68,.3),
 cherry:st37(54,19,.34,'<g color="#826442" fill="#ba365d">'+decorIcons.cherry+'</g>')+glint(136,54,.36),
 cloud:wisps,star:glint(50,65,.35)+glint(107,46,.57)+glint(140,64,.23),
 wave:'<path d="M5 57Q52 87 95 62T198 40M2 69Q50 94 105 70T195 55" fill="none" stroke="#fff6" stroke-width="2"/>',
 crown:'<path d="M78 32l16 13 9-23 12 23 17-16-8 32H86Z" fill="#ffdf93" />'+glint(63,43,.33)
 }
 return tile37('<g opacity=".74">'+motifs[which]+'</g>',200,88)+' 62% 100% / min(36%, 190px) auto no-repeat'
}
function paper37(i){
 let light=s.prefs.mode==='light',base=light?'#fffaf6':'#141221'
 const pattern=['bow','moon','cherry','cloud'][i-36]
 const colors=[
 'linear-gradient(137deg,#ffe4ed,#eeaac9 60%,#f68cae)',
 'radial-gradient(ellipse at 80% 102%,#8176ba,transparent 55%),linear-gradient(155deg,#13162e,#272459 72%,#464176)',
 'linear-gradient(155deg,#ffefe5,#ffbdaf 63%,#eb8092)',
 'linear-gradient(174deg,#9183c6,#ed9bc4 55%,#ffba91 82%,#ffdcaa)'][i-36]
 return edge38(pattern)+',linear-gradient(102deg,'+base+'fa 0%,'+base+'dc 36%,'+base+'00 99%),'+colors
}
function bannerTile37(id){return '<svg viewBox="0 0 150 106" style="border-radius:12px;background:'+paper37(id)+'"></svg>'}
function premiumPicker37(){
 let ids=kit24().owned.filter(isBanner37)
 return ids.length?'<b>'+vt('Purchased','Compras')+'</b><div class="tones198 premium37">'+ids.map(i=>'<button type="button" aria-pressed="'+kit24().wear.includes(i)+'" onclick="wearPaper37('+i+')"><span style="background:'+paper37(i)+'"></span>'+vt(...catalogue24[i].slice(0,2))+'</button>').join('')+'</div>':''
}
function wearPaper37(id){let k=kit24();if(!k.owned.includes(id))return;k.wear=fit24(k,id);k.styleTime253=Date.now();s.arcade24=k;save();theme()}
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
 let n=order212.indexOf(i),base=s.prefs.mode==='light'?'#fffaf9':'#15121b',color=backgrounds212[n]
 let motif=['cloud','bloom','star','wave','moon','cloud','bloom','bow','wave','star','cloud','crown'][n]
 return edge38(motif)+',radial-gradient(ellipse at 95% 80%,'+medals212[n]+'50,transparent 51%),linear-gradient(125deg,'+base+' 10%,color-mix(in srgb,'+color+' 18%,'+base+') 49%,'+color+'aa),linear-gradient('+base+','+base+')'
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
 document.querySelector('.social40')?.classList.toggle('unread37',local30('alerts',[]).some(x=>x.kind==='circle'&&!x.read))
 const unread=!local30('privacy38',false)||(week38()&&!local30('weekRead39',false))||local30('alerts',[]).some(x=>!x.read)
 for(let b of document.querySelectorAll('.bell23,#bell211')){b.classList.toggle('unread37',unread);b.setAttribute('aria-label',vt('Notifications','Avisos')+(unread?vt(' · New',' · Nuevas'):''))}
}
function week38(now=Date.now()){
 if(!local30('edition41',false)){put30('edition41',true);put30('weekStart39',now);put30('weekRead39',false)}
 let start=local30('weekStart39',0)
 if(!start){start=now;put30('weekStart39',start)}
 return now-start<7*86400000
}
function announce37(p){
 if(!week38())return
 let box=node30('article',p,'card30 news37')
 node30('strong',box,'',vt('What’s new this week','Novedades de la semana'))
 node30('p',box,'',vt('Try full-body outfits in Avatar → Clothing. Open the cloud in Arcade to see gifts, challenges and shared hours.','Prueba conjuntos de cuerpo entero en Avatar → Ropa. Abre la nube en Juegos para ver regalos, retos y horarios compartidos.'))
 if(!local30('weekRead39',false))button194(box,vt('Mark as read','Marcar como leído'),e=>{put30('weekRead39',true);e.currentTarget.remove();dot37()})
}
style36.textContent+='body .plan29{flex-wrap:wrap}body .plan29>div{flex:1 1 136px;overflow-wrap:anywhere}body .plan29 button{padding:7px 9px;margin:0;min-height:39px}'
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
 node30('p',box,'',vt('Approved friends see your name, ID, look, game and mystery collections, and selected game badge. Send gifts or challenges. Only free times you choose and confirm can be shared.','Tus amigos aprobados ven tu nombre, ID, estilo, colecciones de juegos y misterio e insignia elegida. Envía regalos o retos. Solo se comparten horarios libres que elijas y confirmes.'))
 node30('p',box,'',vt('Locations, discovery stories, hours, spiritual progress and milestone badges, studies, visits, addresses, notes, calendar, busy times, balances and records stay private. Your bell shows personal alerts, gifts and requests.','Tu ubicación, historias de descubrimiento, horas, progreso e insignias de metas espirituales, estudios, visitas, direcciones, notas, agenda, horas ocupadas, saldos y registros son privados. Tu campana muestra avisos, regalos y solicitudes personales.'))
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
 button194(box,vt('View Collection','Ver colección'),()=>{d.close();book30(2)})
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
 const badge=$('badge198');if(badge)h.append(badge)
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

// Only catalog IDs cross the friend boundary. Personal memories stay on this device.
const stories38=[
 ['A thoughtful word can travel farther than we do. Imagine a little rose tucked inside a letter.','Una palabra amable puede viajar más lejos que nosotros. Imagina una rosa guardada en una carta.'],
 ['A fresh start. Brush a mint leaf between your fingers and its scent lingers long after you let go.','Un nuevo comienzo. Al rozar una hoja de menta, su aroma permanece en tus dedos.'],
 ['A little warmth can change a whole morning. A single ray through the clouds turns tiny drops into points of light.','Un poquito de calidez cambia toda una mañana. Un rayo entre las nubes convierte las gotas en puntitos de luz.'],
 ['Quiet growth. Some flowers wait for dusk to open, just when the garden seems to be falling asleep.','Crecimiento en silencio. Algunas flores esperan el anochecer para abrirse, justo cuando el jardín parece dormirse.'],
 ['A new perspective. Above the clouds, a road that once seemed endless becomes a single fine line.','Otra perspectiva. Desde las nubes, un camino que parecía interminable se vuelve una línea finita.'],
 ['Small acts count. One candle can light another without losing its own flame.','Los pequeños gestos cuentan. Una vela puede encender otra sin perder su propia llama.'],
 ['The joy of coming back. Imagine a familiar path with a new flower beside it each time you pass.','La alegría de volver. Imagina una flor nueva junto al mismo camino cada vez que pasas.'],
 ['A gentle reminder to reflect kindness. The Moon shines with light it receives from the Sun.','Un recordatorio de reflejar la bondad. La Luna brilla gracias a la luz que recibe del Sol.'],
 ['A rare meeting of paths. Two travelers leave bright trails across the same velvet sky.','Un encuentro especial. Dos viajeros dejan huellas luminosas en el mismo cielo de terciopelo.'],
 ['An unexpected gift. For a moment at sunset, the edge of a passing cloud looks like gold.','Un regalo inesperado. Por un instante al atardecer, el borde de una nube parece de oro.'],
 ['Care in the little details. A small bow turns an ordinary package into a gift meant just for you.','Cariño en los detalles. Un pequeño lazo convierte un paquete sencillo en un regalo solo para ti.'],
 ['A moment to breathe. As the sky darkens, the brightest stars appear one by one.','Una pausa para respirar. Al oscurecer, las estrellas más brillantes aparecen una por una.']
]
const games38=[
[13,'🎹','Golden Keys','Teclas doradas',3,'A steady rhythm, one note at a time.','Un ritmo constante, nota a nota.'],
[18,'🍒','Cherry Collector','Coleccionista de cerezas',0,'Quick turns and a sweet reward.','Giros rápidos y una dulce recompensa.'],
[19,'🗝️','Maze Master','As de laberintos',2,'A patient explorer finds a way.','Quien explora con paciencia encuentra la salida.'],
[20,'🅿️','Parking Pro','Estacionamiento experto',2,'A keepsake from the original garage.','Un recuerdo del garaje original.'],
[21,'🏙️','Above the Clouds','Sobre las nubes',2,'Balance makes a city rise.','Con equilibrio se levanta una ciudad.'],
[22,'🎨','Pastel Perfection','Perfección pastel',1,'A little order from a swirl of colors.','Un poco de orden entre tantos colores.'],
[23,'🌟','Golden Word','Palabra dorada',4,'A moment of word magic.','Un instante de magia con palabras.'],
[24,'🧭','Arcade Explorer','Exploración total',4,'Curiosity across the arcade.','Curiosidad por todos los juegos.'],
[25,'❄️','Winter glow','Brillo de invierno',3,'A keepsake from the winter arcade.','Un recuerdo de los juegos de invierno.']]
function shelf38(p,data){
 if(!data.collection)return
 const {games=[],mysteries=[]}=data.collection
 const fold=node30('details',p,'shelf38')
 node30('summary',fold,'',vt('Collectibles','Coleccionables'))
 function card(art,name,tier,info){
 const b=node30('article',fold,'row38')
 let pic=node30('span',b);pic.innerHTML=art
 let col=node30('div',b);node30('b',col,'',name)
 node30('small',col,'',vt(['Common','Uncommon','Rare','Epic','Legendary','Mythical'],['Común','Poco común','Rara','Épica','Legendaria','Mítica'])[tier])
 node30('p',col,'',info)
 }
 for(let [i,art,en,es,n,a,b] of games38)if(games.includes(i))card(art,vt(en,es),n,vt(a,b))
 stories38.forEach((story,i)=>{if(mysteries.includes(i))card(gem212(i),name22(100+i),tiers222[i],vt(...story))})
 if(!fold.querySelector('article'))node30('p',fold,'',vt('No discoveries yet.','Aún no hay descubrimientos.'))
}
function localMemory38(i,day){
 const state=local30('memories38',{})
 if(state.place&&!state.days?.[day])put30('memories38',{...state,days:{...state.days,[day]:{i,place:state.place}}})
}
function story38(d,i,demo=false){
 let box=node30('section',d,'memory38')
 d.querySelector('.cancel17').before(box)
 node30('p',box,'',vt(...stories38[i]))
 if(demo)return

 const event=history23().filter(x=>x.id===i).sort((a,b)=>b.date.localeCompare(a.date))[0]
 if(!event)return
 const day=event.date,entry=local30('memories38',{}).days?.[day]
 let stamp=new Date(day+'T12:00:00').toLocaleDateString(vt('en-US','es-US'),{dateStyle:'long'})
 const place=entry?.i===i?entry.place?.filter(Boolean).reverse().join(', '):''
 node30('small',box,'',vt('Only you · ','Solo tú · ')+stamp)
 if(place)node30('small',box,'',place)
 fact40(box,day,i)
 let memo=node30('details',box);node30('summary',memo,'',entry?.note?vt('My memory','Mi recuerdo'):vt('Add a memory','Añadir un recuerdo'))
  if(!local30('memories38',{}).place)action32(memo,vt('Add a place for future discoveries · optional','Añadir un lugar para futuros hallazgos · opcional'),()=>privacySettings38(true))
 let field=field32(memo,vt('A memory of the day','Un recuerdo del día'),'text',entry?.i===i?entry.note||'':'')
 field.placeholder=vt('Weather, a local event or a small moment…','El clima, un evento local o un momento…');field.maxLength=180
 field.onchange=()=>{if(!d.isConnected||!won212().includes(i))return;let s1=local30('memories38',{});put30('memories38',{...s1,days:{...s1.days,[day]:{...s1.days?.[day],i,note:field.value.trim()}}})}
 node30('small',memo,'',vt('Saved only in this browser.','Solo se guarda en este navegador.'))
}
style36.textContent+=`
.shelf38 summary,.privacy38 summary{cursor:pointer;padding:12px 0;font-weight:700;color:var(--head30)}
.row38{display:flex;align-items:center;gap:10px;text-align:left;padding:12px 0;border-bottom:1px solid var(--line30)}
.row38 span{font-size:32px;min-width:54px;text-align:center}.row38 small,.memory38 small{display:block;color:var(--head30)}
.row38 p,.memory38 p,.privacy38 p{font-size:.94rem;line-height:1.45;margin:6px 0}
.memory38,.privacy38{text-align:left}.privacy38 input,.memory38 input{width:100%;min-width:0}.privacy38{overflow-wrap:anywhere}
`

style36.textContent+=`
body main header.hero{position:relative}
body main header.hero :is(#badge198,#gamePin37){position:absolute!important;right:10px!important;top:10px!important;box-sizing:border-box!important;width:36px!important;height:36px!important;min-width:36px!important;min-height:36px!important;padding:3px!important;margin:0!important;display:grid;place-items:center;z-index:3;line-height:1}
body main header.hero #gamePin37{top:53px!important}
body main header.hero #gamePin37[hidden]{display:none}
body main header.hero #badge198 svg{width:25px!important;height:25px!important}
body .tones198 button:disabled{opacity:1;color:var(--head30)}
body .tones198 button span{height:auto;aspect-ratio:1.35}
`
const privacyTitle38=()=>vt('Your privacy matters','Tu privacidad importa')
function privacyText38(p){
 for(let pair of [
 ['Pioneer Cloud is your personal space. Your ministry hours, Bible studies, return visits, notes, and personal calendar are not visible to your friends or other users.','Pioneer Cloud es tu espacio personal. Tus horas de predicación, cursos bíblicos, revisitas, notas y calendario personal no son visibles para tus amigos ni para otros usuarios.'],
 ['Through Cloud Circle, your friends can admire your avatar and discovered game and mystery collectibles, exchange gifts, and enjoy friendly arcade challenges with you. Your personal ministry records and discovery stories remain private.','A través de Cloud Circle, tus amigos pueden ver tu avatar y tus coleccionables de juegos y misterio, intercambiar regalos y disfrutar de desafíos amistosos contigo. Tus registros de predicación e historias personales permanecen privados.'],
 ['As the creator of Pioneer Cloud, I do not access or monitor your private ministry records. Administrative access is used to maintain the application and assist with account-related issues.','Como creadora de Pioneer Cloud, no consulto ni superviso tus registros privados de predicación. El acceso administrativo se utiliza para mantener la aplicación y ayudar con problemas relacionados con las cuentas.'],
 ['Adding your country, state, and city for personalized mystery discoveries is completely optional. This information is not shared with your friends.','Añadir tu país, estado o provincia y ciudad para personalizar tus descubrimientos misteriosos es completamente opcional. Esta información no se comparte con tus amigos.']
 ])node30('p',p,'',vt(...pair))
 node30('b',p,'',vt('Your ministry. Your memories. Your private space.','Tu ministerio. Tus recuerdos. Tu espacio privado.'))
}
function privacyNews38(p){
 if(local30('privacy38',false))return
 let box=node30('article',p,'card30 privacy38'),body=node30('details',box)
 node30('summary',body,'',privacyTitle38());privacyText38(body)
 node30('small',box,'',vt('Friends see your finds. The stories behind them stay yours.','Tus amigos ven tus hallazgos. Las historias son solo tuyas.'))
 button194(box,vt('Dismiss','Cerrar'),()=>{put30('privacy38',true);box.remove();dot37()})
}
function privacySettings38(direct=false){
 let [d,p]=sheet32(direct?vt('Country & region','País y región'):vt('Privacy','Privacidad'));p.classList.add('privacy38')
 let info=node30('details',p);node30('summary',info,'',privacyTitle38());privacyText38(info)
 node30('p',info,'',vt('Your account controls access to synced records. Privileged database administrators may technically be able to access stored data. Keep downloaded backups private.','Tu cuenta controla el acceso a tus datos sincronizados. Los administradores de la base de datos pueden tener acceso técnico a los datos. Protege tus copias descargadas.'))
 let loc=node30('details',p);node30('summary',loc,'',vt('Location & memories','Ubicación y recuerdos'))
 node30('p',loc,'',vt('Optional. Saved only in this browser for new discoveries. No GPS or outside services. Anyone using this browser profile may be able to read local data.','Opcional. Se guarda solo en este navegador para nuevos hallazgos. Sin GPS ni servicios externos. Quien use este perfil del navegador podría leer datos locales.'))
 let keys=vt(['Country','State, province or region','City'],['País','Estado, provincia o región','Ciudad'])
 if(direct){info.hidden=true;loc.open=true}
 let fields=locations39(loc,keys)
 let msg=node30('small',loc);msg.role='status'
 function write(state){let ok=put30('memories38',state);msg.textContent=ok?vt('Saved','Guardado'):vt('Could not save on this device.','No se pudo guardar en este dispositivo.');return ok}
 button194(loc,vt('Save location','Guardar ubicación'),()=>{let place=fields.map(x=>x.value.trim());let iso39=place[0];place[0]=iso39?fields[0].selectedOptions[0].text:'';write({...local30('memories38',{}),iso39,place:place.some(Boolean)?place:null})})
 action32(loc,vt('Remove saved location','Eliminar ubicación guardada'),()=>{let state=local30('memories38',{});delete state.place;delete state.iso39;if(write(state)){fields.forEach(x=>x.value='');fields[0].onchange()}})
 action32(loc,vt('Clear past locations & memory notes','Borrar ubicaciones y recuerdos anteriores'),()=>{if(!confirm(vt('Remove saved places and personal notes from past discoveries in this browser? You keep every collectible.','¿Borrar lugares y notas personales de hallazgos anteriores en este navegador? Conservarás todos los coleccionables.')))return;let state=local30('memories38',{});delete state.days;write(state)})
 if(direct)return;const group=node30('details',p);node30('summary',group,'',vt('What friends see','Lo que ven tus amigos'))
 node30('p',group,'',vt('Accepted friends see your display name, Cloud ID, look, chosen banner and decorations, game and mystery discoveries. Only the free times you explicitly send go to the friends you choose. You can revoke access.','Tus amigos aceptados ven tu nombre, ID, estilo, portada y adornos elegidos y hallazgos de juegos y misterio. Solo compartes horarios libres si los envías a amigos que elijas. Puedes revocar el acceso.'))
 if(user19){
 action32(group,vt('Profile decorations','Adornos del perfil'),()=>{d.close();circle32('settings')})
 action32(group,vt('Manage shared availability','Gestionar disponibilidad compartida'),()=>{d.close();circle32('shares')})
 }
}

function ears38(a){
 const r=({Tiny:3.2,Small:4.4,Normal:5.5,Large:6.5})[a.ears38]||5.5
 const dx=a.look==='Male'?30:a.shape30==='Heart'?28:a.shape30==='Soft round'?32:30
 return [-1,1].map(sign=>'<g class="ear38" transform="translate('+(70+sign*dx)+' 69) scale('+sign+' 1)"><ellipse rx="'+(r+1)+'" ry="'+(r+2.6)+'" fill="'+a.skin+'"/><path d="M1 -2 Q'+(r+1)+' -5 '+(r-1)+' 2L2 3" stroke="#9a4e46" opacity=".42" fill="none" stroke-linecap="round" stroke-width="1.3"/></g>').join('')
}
function preview39(i){
 const v={...s.prefs.avatar,...(i>=46?{body41:'Full'}:{})}
 if(i==null||hero35(i))return fullLook37(v,i)
 return {...v,mask37:0,crown37:0,glasses:'None',hat:'None',headphones:false,pin:'None',bow:false,earrings:'None',scarf:'None',chain30:'None'}
}
function lobes39(a){
 let d=(a.look==='Male'?30:a.shape30==='Heart'?28:a.shape30==='Soft round'?32:30)+2.5
 return [70-d,70+d].map(x=>[x,({Tiny:73,Small:74,Normal:75,Large:76})[a.ears38]||75])
}
function mouth39(m){
 const shape={Calm:'M66 81Q70 82 74 81',Grin:'M61 79Q70 81 79 79C77 90 63 90 61 79Z','Little smile':'M66 80Q70 84 74 80',Smirk:'M64 82Q72 85 77 78M76 78L78 79',Delighted:'M63 79Q70 82 77 79Q70 94 63 79Z',Pout:'M66 83Q70 79 74 83'}[m]||'M63 79C66 85 74 85 77 79'
 return '<path d="'+shape+'" stroke="#442632" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="'+(m==='Grin'?'#fff9ef':m==='Delighted'?'#ef8292':'none')+'"/>'
}
style36.textContent+='.premium37 button[aria-pressed=true]{outline:3px solid var(--primary);outline-offset:-3px}.privacy38 select{width:100%;max-width:100%}'

function locations39(loc,keys){
 const saved=local30('memories38',{}).place||[],lang=vt('en','es')
 let select=i=>node30('select',node30('label',loc,'',keys[i])),country=select(0),state=select(1),city=field32(loc,keys[2],'text',saved[2]||'')
 city.maxLength=60;city.autocomplete='off'
 let regions=new Intl.DisplayNames([lang],{type:'region'}),names=Object.keys(subdivisions39).map(code=>[regions.of(code),code]).sort((a,b)=>a[0].localeCompare(b[0],lang))
 country.add(new Option('—',''))
 for(let [name,code] of names)country.add(new Option(name,code))
 let old=local30('memories38',{}).iso39||names.find(x=>x[0]===saved[0]||x[1]===saved[0])?.[1]
 if(!old&&saved[0])country.add(new Option(saved[0],saved[0]))
 country.value=old||saved[0]||''
 function options(old){
 state.replaceChildren(new Option('—',''))
 let list=[...(subdivisions39[country.value]||[])].sort((a,b)=>a.localeCompare(b,lang))
 if(old&&!list.includes(old))list.unshift(old)
 for(let n of list)state.add(new Option(n,n))
 state.disabled=!list.length;state.value=old||''
 }
 options(saved[1]);country.onchange=()=>{options();city.value=''}
 return [country,state,city]
}
/* ISO 3166 subdivisions from wooorm/iso-3166
(The MIT License)

Copyright (c) 2020 Titus Wormer <tituswormer@gmail.com>

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
'Software'), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
const subdivisions39=JSON.parse("{\"AD\":[\"Canillo\",\"Encamp\",\"La Massana\",\"Ordino\",\"Sant Julià de Lòria\",\"Andorra la Vella\",\"Escaldes-Engordany\"],\"AE\":[\"‘Ajmān\",\"Abū Z̧aby\",\"Dubayy\",\"Al Fujayrah\",\"Ra’s al Khaymah\",\"Ash Shāriqah\",\"Umm al Qaywayn\"],\"AF\":[\"Balkh\",\"Bāmyān\",\"Bādghīs\",\"Badakhshān\",\"Baghlān\",\"Dāykundī\",\"Farāh\",\"Fāryāb\",\"Ghaznī\",\"Ghōr\",\"Helmand\",\"Herāt\",\"Jowzjān\",\"Kābul\",\"Kandahār\",\"Kāpīsā\",\"Kunduz\",\"Khōst\",\"Kunaṟ\",\"Laghmān\",\"Lōgar\",\"Nangarhār\",\"Nīmrōz\",\"Nūristān\",\"Panjshayr\",\"Parwān\",\"Paktiyā\",\"Paktīkā\",\"Samangān\",\"Sar-e Pul\",\"Takhār\",\"Uruzgān\",\"Wardak\",\"Zābul\"],\"AG\":[\"Saint George\",\"Saint John\",\"Saint Mary\",\"Saint Paul\",\"Saint Peter\",\"Saint Philip\",\"Barbuda\",\"Redonda\"],\"AI\":[],\"AL\":[\"Berat\",\"Durrës\",\"Elbasan\",\"Fier\",\"Gjirokastër\",\"Korçë\",\"Kukës\",\"Lezhë\",\"Dibër\",\"Shkodër\",\"Tiranë\",\"Vlorë\"],\"AM\":[\"Aragac̣otn\",\"Ararat\",\"Armavir\",\"Erevan\",\"Geġark'unik'\",\"Kotayk'\",\"Loṙi\",\"Širak\",\"Syunik'\",\"Tavuš\",\"Vayoć Jor\"],\"AO\":[\"Bengo\",\"Benguela\",\"Bié\",\"Cabinda\",\"Cuando Cubango\",\"Cunene\",\"Cuanza-Norte\",\"Cuanza-Sul\",\"Huambo\",\"Huíla\",\"Lunda-Norte\",\"Lunda-Sul\",\"Luanda\",\"Malange\",\"Moxico\",\"Namibe\",\"Uíge\",\"Zaire\"],\"AQ\":[],\"AR\":[\"Salta\",\"Buenos Aires\",\"Ciudad Autónoma de Buenos Aires\",\"San Luis\",\"Entre Ríos\",\"La Rioja\",\"Santiago del Estero\",\"Chaco\",\"San Juan\",\"Catamarca\",\"La Pampa\",\"Mendoza\",\"Misiones\",\"Formosa\",\"Neuquén\",\"Río Negro\",\"Santa Fe\",\"Tucumán\",\"Chubut\",\"Tierra del Fuego\",\"Corrientes\",\"Córdoba\",\"Jujuy\",\"Santa Cruz\"],\"AS\":[],\"AT\":[\"Burgenland\",\"Kärnten\",\"Niederösterreich\",\"Oberösterreich\",\"Salzburg\",\"Steiermark\",\"Tirol\",\"Vorarlberg\",\"Wien\"],\"AU\":[\"Australian Capital Territory\",\"New South Wales\",\"Northern Territory\",\"Queensland\",\"South Australia\",\"Tasmania\",\"Victoria\",\"Western Australia\"],\"AW\":[],\"AX\":[],\"AZ\":[\"Abşeron\",\"Ağstafa\",\"Ağcabədi\",\"Ağdam\",\"Ağdaş\",\"Ağsu\",\"Astara\",\"Bakı\",\"Babək\",\"Balakən\",\"Bərdə\",\"Beyləqan\",\"Biləsuvar\",\"Cəbrayıl\",\"Cəlilabad\",\"Culfa\",\"Daşkəsən\",\"Füzuli\",\"Gəncə\",\"Gədəbəy\",\"Goranboy\",\"Göyçay\",\"Göygöl\",\"Hacıqabul\",\"İmişli\",\"İsmayıllı\",\"Kəlbəcər\",\"Kǝngǝrli\",\"Kürdəmir\",\"Lənkəran\",\"Laçın\",\"Lerik\",\"Masallı\",\"Mingəçevir\",\"Naftalan\",\"Neftçala\",\"Naxçıvan\",\"Oğuz\",\"Ordubad\",\"Qəbələ\",\"Qax\",\"Qazax\",\"Quba\",\"Qubadlı\",\"Qobustan\",\"Qusar\",\"Şəki\",\"Sabirabad\",\"Sədərək\",\"Şahbuz\",\"Salyan\",\"Şərur\",\"Saatlı\",\"Şabran\",\"Siyəzən\",\"Şəmkir\",\"Sumqayıt\",\"Şamaxı\",\"Samux\",\"Şirvan\",\"Şuşa\",\"Tərtər\",\"Tovuz\",\"Ucar\",\"Xankəndi\",\"Xaçmaz\",\"Xocalı\",\"Xızı\",\"Xocavənd\",\"Yardımlı\",\"Yevlax\",\"Zəngilan\",\"Zaqatala\",\"Zərdab\"],\"BA\":[\"Federacija Bosne i Hercegovine\",\"Brčko Distrikt\",\"Republika Srpska\"],\"BB\":[\"Christ Church\",\"Saint Andrew\",\"Saint George\",\"Saint James\",\"Saint John\",\"Saint Joseph\",\"Saint Lucy\",\"Saint Michael\",\"Saint Peter\",\"Saint Philip\",\"Saint Thomas\"],\"BD\":[\"Bandarban\",\"Barguna\",\"Bogura\",\"Brahmanbaria\",\"Bagerhat\",\"Barishal\",\"Bhola\",\"Cumilla\",\"Chandpur\",\"Chattogram\",\"Cox's Bazar\",\"Chuadanga\",\"Dhaka\",\"Dinajpur\",\"Faridpur\",\"Feni\",\"Gopalganj\",\"Gazipur\",\"Gaibandha\",\"Habiganj\",\"Jamalpur\",\"Jashore\",\"Jhenaidah\",\"Joypurhat\",\"Jhalakathi\",\"Kishoreganj\",\"Khulna\",\"Kurigram\",\"Khagrachhari\",\"Kushtia\",\"Lakshmipur\",\"Lalmonirhat\",\"Manikganj\",\"Mymensingh\",\"Munshiganj\",\"Madaripur\",\"Magura\",\"Moulvibazar\",\"Meherpur\",\"Narayanganj\",\"Netrakona\",\"Narsingdi\",\"Narail\",\"Natore\",\"Chapai Nawabganj\",\"Nilphamari\",\"Noakhali\",\"Naogaon\",\"Pabna\",\"Pirojpur\",\"Patuakhali\",\"Panchagarh\",\"Rajbari\",\"Rajshahi\",\"Rangpur\",\"Rangamati\",\"Sherpur\",\"Satkhira\",\"Sirajganj\",\"Sylhet\",\"Sunamganj\",\"Shariatpur\",\"Tangail\",\"Thakurgaon\"],\"BE\":[\"Brussels Hoofdstedelijk Gewest\",\"Antwerpen\",\"Vlaams-Brabant\",\"Vlaams Gewest\",\"Limburg\",\"Oost-Vlaanderen\",\"West-Vlaanderen\",\"Waals Gewest\",\"Brabant wallon\",\"Hainaut\",\"Liège\",\"Luxembourg\",\"Namur\"],\"BF\":[\"Boucle du Mouhoun\",\"Cascades\",\"Centre\",\"Centre-Est\",\"Centre-Nord\",\"Centre-Ouest\",\"Centre-Sud\",\"Est\",\"Hauts-Bassins\",\"Nord\",\"Plateau-Central\",\"Sahel\",\"Sud-Ouest\",\"Balé\",\"Bam\",\"Banwa\",\"Bazèga\",\"Bougouriba\",\"Boulgou\",\"Boulkiemdé\",\"Comoé\",\"Ganzourgou\",\"Gnagna\",\"Gourma\",\"Houet\",\"Ioba\",\"Kadiogo\",\"Kénédougou\",\"Komondjari\",\"Kompienga\",\"Koulpélogo\",\"Kossi\",\"Kouritenga\",\"Kourwéogo\",\"Léraba\",\"Loroum\",\"Mouhoun\",\"Namentenga\",\"Nahouri\",\"Nayala\",\"Noumbiel\",\"Oubritenga\",\"Oudalan\",\"Passoré\",\"Poni\",\"Séno\",\"Sissili\",\"Sanmatenga\",\"Sanguié\",\"Soum\",\"Sourou\",\"Tapoa\",\"Tuy\",\"Yagha\",\"Yatenga\",\"Ziro\",\"Zondoma\",\"Zoundwéogo\"],\"BG\":[\"Blagoevgrad\",\"Burgas\",\"Varna\",\"Veliko Tarnovo\",\"Vidin\",\"Vratsa\",\"Gabrovo\",\"Dobrich\",\"Kardzhali\",\"Kyustendil\",\"Lovech\",\"Montana\",\"Pazardzhik\",\"Pernik\",\"Pleven\",\"Plovdiv\",\"Razgrad\",\"Ruse\",\"Silistra\",\"Sliven\",\"Smolyan\",\"Sofia (stolitsa)\",\"Sofia\",\"Stara Zagora\",\"Targovishte\",\"Haskovo\",\"Shumen\",\"Yambol\"],\"BH\":[\"Al ‘Āşimah\",\"Al Janūbīyah\",\"Al Muḩarraq\",\"Ash Shamālīyah\"],\"BI\":[\"Bubanza\",\"Bujumbura Rural\",\"Bujumbura Mairie\",\"Bururi\",\"Cankuzo\",\"Cibitoke\",\"Gitega\",\"Kirundo\",\"Karuzi\",\"Kayanza\",\"Makamba\",\"Muramvya\",\"Mwaro\",\"Muyinga\",\"Ngozi\",\"Rumonge\",\"Rutana\",\"Ruyigi\"],\"BJ\":[\"Atacora\",\"Alibori\",\"Atlantique\",\"Borgou\",\"Collines\",\"Donga\",\"Couffo\",\"Littoral\",\"Mono\",\"Ouémé\",\"Plateau\",\"Zou\"],\"BL\":[],\"BM\":[],\"BN\":[\"Belait\",\"Brunei-Muara\",\"Temburong\",\"Tutong\"],\"BO\":[\"El Beni\",\"Cochabamba\",\"Chuquisaca\",\"La Paz\",\"Pando\",\"Oruro\",\"Potosí\",\"Santa Cruz\",\"Tarija\"],\"BQ\":[\"Bonaire\",\"Saba\",\"Sint Eustatius\"],\"BR\":[\"Acre\",\"Alagoas\",\"Amazonas\",\"Amapá\",\"Bahia\",\"Ceará\",\"Distrito Federal\",\"Espírito Santo\",\"Goiás\",\"Maranhão\",\"Minas Gerais\",\"Mato Grosso do Sul\",\"Mato Grosso\",\"Pará\",\"Paraíba\",\"Pernambuco\",\"Piauí\",\"Paraná\",\"Rio de Janeiro\",\"Rio Grande do Norte\",\"Rondônia\",\"Roraima\",\"Rio Grande do Sul\",\"Santa Catarina\",\"Sergipe\",\"São Paulo\",\"Tocantins\"],\"BS\":[\"Acklins\",\"Bimini\",\"Black Point\",\"Berry Islands\",\"Central Eleuthera\",\"Cat Island\",\"Crooked Island and Long Cay\",\"Central Abaco\",\"Central Andros\",\"East Grand Bahama\",\"Exuma\",\"City of Freeport\",\"Grand Cay\",\"Harbour Island\",\"Hope Town\",\"Inagua\",\"Long Island\",\"Mangrove Cay\",\"Mayaguana\",\"Moore's Island\",\"North Eleuthera\",\"North Abaco\",\"New Providence\",\"North Andros\",\"Rum Cay\",\"Ragged Island\",\"South Andros\",\"South Eleuthera\",\"South Abaco\",\"San Salvador\",\"Spanish Wells\",\"West Grand Bahama\"],\"BT\":[\"Paro\",\"Chhukha\",\"Haa\",\"Samtse\",\"Thimphu\",\"Tsirang\",\"Dagana\",\"Punakha\",\"Wangdue Phodrang\",\"Sarpang\",\"Trongsa\",\"Bumthang\",\"Zhemgang\",\"Trashigang\",\"Monggar\",\"Pema Gatshel\",\"Lhuentse\",\"Samdrup Jongkhar\",\"Gasa\",\"Trashi Yangtse\"],\"BV\":[],\"BW\":[\"Central\",\"Chobe\",\"Francistown\",\"Gaborone\",\"Ghanzi\",\"Jwaneng\",\"Kgalagadi\",\"Kgatleng\",\"Kweneng\",\"Lobatse\",\"North East\",\"North West\",\"South East\",\"Southern\",\"Selibe Phikwe\",\"Sowa Town\"],\"BY\":[\"Brestskaya voblasts'\",\"Horad Minsk\",\"Homyel'skaya voblasts'\",\"Hrodzyenskaya voblasts'\",\"Mahilyowskaya voblasts'\",\"Minskaya voblasts'\",\"Vitsyebskaya voblasts'\"],\"BZ\":[\"Belize\",\"Cayo\",\"Corozal\",\"Orange Walk\",\"Stann Creek\",\"Toledo\"],\"CA\":[\"Alberta\",\"British Columbia\",\"Manitoba\",\"New Brunswick\",\"Newfoundland and Labrador\",\"Nova Scotia\",\"Northwest Territories\",\"Nunavut\",\"Ontario\",\"Prince Edward Island\",\"Quebec\",\"Saskatchewan\",\"Yukon\"],\"CC\":[],\"CD\":[\"Kongo Central\",\"Bas-Uélé\",\"Équateur\",\"Haut-Katanga\",\"Haut-Lomami\",\"Haut-Uélé\",\"Ituri\",\"Kasaï Central\",\"Kasaï Oriental\",\"Kwango\",\"Kwilu\",\"Kinshasa\",\"Kasaï\",\"Lomami\",\"Lualaba\",\"Maniema\",\"Mai-Ndombe\",\"Mongala\",\"Nord-Kivu\",\"Nord-Ubangi\",\"Sankuru\",\"Sud-Kivu\",\"Sud-Ubangi\",\"Tanganyika\",\"Tshopo\",\"Tshuapa\"],\"CF\":[\"Ouham\",\"Bamingui-Bangoran\",\"Bangui\",\"Basse-Kotto\",\"Haute-Kotto\",\"Haut-Mbomou\",\"Haute-Sangha / Mambéré-Kadéï\",\"Gribingui\",\"Kémo-Gribingui\",\"Lobaye\",\"Mbomou\",\"Ombella-Mpoko\",\"Nana-Mambéré\",\"Ouham-Pendé\",\"Sangha\",\"Ouaka\",\"Vakaga\"],\"CG\":[\"Bouenza\",\"Pool\",\"Sangha\",\"Plateaux\",\"Cuvette-Ouest\",\"Pointe-Noire\",\"Lékoumou\",\"Kouilou\",\"Likouala\",\"Cuvette\",\"Niari\",\"Brazzaville\"],\"CH\":[\"Aargau\",\"Appenzell Innerrhoden\",\"Appenzell Ausserrhoden\",\"Bern\",\"Basel-Landschaft\",\"Basel-Stadt\",\"Fribourg\",\"Genève\",\"Glarus\",\"Graubünden\",\"Jura\",\"Luzern\",\"Neuchâtel\",\"Nidwalden\",\"Obwalden\",\"Sankt Gallen\",\"Schaffhausen\",\"Solothurn\",\"Schwyz\",\"Thurgau\",\"Ticino\",\"Uri\",\"Vaud\",\"Valais\",\"Zug\",\"Zürich\"],\"CI\":[\"Abidjan\",\"Bas-Sassandra\",\"Comoé\",\"Denguélé\",\"Gôh-Djiboua\",\"Lacs\",\"Lagunes\",\"Montagnes\",\"Sassandra-Marahoué\",\"Savanes\",\"Vallée du Bandama\",\"Woroba\",\"Yamoussoukro\",\"Zanzan\"],\"CK\":[],\"CL\":[\"Aisén del General Carlos Ibañez del Campo\",\"Antofagasta\",\"Arica y Parinacota\",\"La Araucanía\",\"Atacama\",\"Biobío\",\"Coquimbo\",\"Libertador General Bernardo O'Higgins\",\"Los Lagos\",\"Los Ríos\",\"Magallanes\",\"Maule\",\"Ñuble\",\"Región Metropolitana de Santiago\",\"Tarapacá\",\"Valparaíso\"],\"CM\":[\"Adamaoua\",\"Centre\",\"Far North\",\"East\",\"Littoral\",\"North\",\"North-West\",\"West\",\"South\",\"South-West\"],\"CN\":[\"Anhui Sheng\",\"Beijing Shi\",\"Chongqing Shi\",\"Fujian Sheng\",\"Guangdong Sheng\",\"Gansu Sheng\",\"Guangxi Zhuangzu Zizhiqu\",\"Guizhou Sheng\",\"Henan Sheng\",\"Hubei Sheng\",\"Hebei Sheng\",\"Hainan Sheng\",\"Hong Kong SAR\",\"Heilongjiang Sheng\",\"Hunan Sheng\",\"Jilin Sheng\",\"Jiangsu Sheng\",\"Jiangxi Sheng\",\"Liaoning Sheng\",\"Macao SAR\",\"Nei Mongol Zizhiqu\",\"Ningxia Huizu Zizhiqu\",\"Qinghai Sheng\",\"Sichuan Sheng\",\"Shandong Sheng\",\"Shanghai Shi\",\"Shaanxi Sheng\",\"Shanxi Sheng\",\"Tianjin Shi\",\"Taiwan Sheng\",\"Xinjiang Uygur Zizhiqu\",\"Xizang Zizhiqu\",\"Yunnan Sheng\",\"Zhejiang Sheng\"],\"CO\":[\"Amazonas\",\"Antioquia\",\"Arauca\",\"Atlántico\",\"Bolívar\",\"Boyacá\",\"Caldas\",\"Caquetá\",\"Casanare\",\"Cauca\",\"Cesar\",\"Chocó\",\"Córdoba\",\"Cundinamarca\",\"Distrito Capital de Bogotá\",\"Guainía\",\"Guaviare\",\"Huila\",\"La Guajira\",\"Magdalena\",\"Meta\",\"Nariño\",\"Norte de Santander\",\"Putumayo\",\"Quindío\",\"Risaralda\",\"Santander\",\"San Andrés, Providencia y Santa Catalina\",\"Sucre\",\"Tolima\",\"Valle del Cauca\",\"Vaupés\",\"Vichada\"],\"CR\":[\"Alajuela\",\"Cartago\",\"Guanacaste\",\"Heredia\",\"Limón\",\"Puntarenas\",\"San José\"],\"CU\":[\"Pinar del Río\",\"La Habana\",\"Matanzas\",\"Villa Clara\",\"Cienfuegos\",\"Sancti Spíritus\",\"Ciego de Ávila\",\"Camagüey\",\"Las Tunas\",\"Holguín\",\"Granma\",\"Santiago de Cuba\",\"Guantánamo\",\"Artemisa\",\"Mayabeque\",\"Isla de la Juventud\"],\"CV\":[\"Ilhas de Barlavento\",\"Brava\",\"Boa Vista\",\"Santa Catarina\",\"Santa Catarina do Fogo\",\"Santa Cruz\",\"Maio\",\"Mosteiros\",\"Paul\",\"Porto Novo\",\"Praia\",\"Ribeira Brava\",\"Ribeira Grande\",\"Ribeira Grande de Santiago\",\"Ilhas de Sotavento\",\"São Domingos\",\"São Filipe\",\"Sal\",\"São Miguel\",\"São Lourenço dos Órgãos\",\"São Salvador do Mundo\",\"São Vicente\",\"Tarrafal\",\"Tarrafal de São Nicolau\"],\"CW\":[],\"CX\":[],\"CY\":[\"Lefkosia\",\"Lemesos\",\"Larnaka\",\"Ammochostos\",\"Pafos\",\"Keryneia\"],\"CZ\":[\"Praha, Hlavní město\",\"Středočeský kraj\",\"Benešov\",\"Beroun\",\"Kladno\",\"Kolín\",\"Kutná Hora\",\"Mělník\",\"Mladá Boleslav\",\"Nymburk\",\"Praha-východ\",\"Praha-západ\",\"Příbram\",\"Rakovník\",\"Jihočeský kraj\",\"České Budějovice\",\"Český Krumlov\",\"Jindřichův Hradec\",\"Písek\",\"Prachatice\",\"Strakonice\",\"Tábor\",\"Plzeňský kraj\",\"Domažlice\",\"Klatovy\",\"Plzeň-město\",\"Plzeň-jih\",\"Plzeň-sever\",\"Rokycany\",\"Tachov\",\"Karlovarský kraj\",\"Cheb\",\"Karlovy Vary\",\"Sokolov\",\"Ústecký kraj\",\"Děčín\",\"Chomutov\",\"Litoměřice\",\"Louny\",\"Most\",\"Teplice\",\"Ústí nad Labem\",\"Liberecký kraj\",\"Česká Lípa\",\"Jablonec nad Nisou\",\"Liberec\",\"Semily\",\"Královéhradecký kraj\",\"Hradec Králové\",\"Jičín\",\"Náchod\",\"Rychnov nad Kněžnou\",\"Trutnov\",\"Pardubický kraj\",\"Chrudim\",\"Pardubice\",\"Svitavy\",\"Ústí nad Orlicí\",\"Kraj Vysočina\",\"Havlíčkův Brod\",\"Jihlava\",\"Pelhřimov\",\"Třebíč\",\"Žďár nad Sázavou\",\"Jihomoravský kraj\",\"Blansko\",\"Brno-město\",\"Brno-venkov\",\"Břeclav\",\"Hodonín\",\"Vyškov\",\"Znojmo\",\"Olomoucký kraj\",\"Jeseník\",\"Olomouc\",\"Prostějov\",\"Přerov\",\"Šumperk\",\"Zlínský kraj\",\"Kroměříž\",\"Uherské Hradiště\",\"Vsetín\",\"Zlín\",\"Moravskoslezský kraj\",\"Bruntál\",\"Frýdek-Místek\",\"Karviná\",\"Nový Jičín\",\"Opava\",\"Ostrava-město\"],\"DE\":[\"Brandenburg\",\"Berlin\",\"Baden-Württemberg\",\"Bayern\",\"Bremen\",\"Hessen\",\"Hamburg\",\"Mecklenburg-Vorpommern\",\"Niedersachsen\",\"Nordrhein-Westfalen\",\"Rheinland-Pfalz\",\"Schleswig-Holstein\",\"Saarland\",\"Sachsen\",\"Sachsen-Anhalt\",\"Thüringen\"],\"DJ\":[\"Arta\",\"Ali Sabieh\",\"Dikhil\",\"Djibouti\",\"Obock\",\"Tadjourah\"],\"DK\":[\"København\",\"Frederiksborg\",\"Roskilde\",\"Vestsjælland\",\"Storstrøm\",\"Bornholm\",\"Fyn\",\"Sønderjylland\",\"Ribe\",\"Vejle\",\"Ringkøbing\",\"Århus\",\"Viborg\",\"Nordjylland\",\"Frederiksberg\",\"Region Nordjylland\",\"Region Midjylland\",\"Region Syddanmark\",\"Region Hovedstaden\",\"Region Sjælland\"],\"DM\":[\"Saint Andrew\",\"Saint David\",\"Saint George\",\"Saint John\",\"Saint Joseph\",\"Saint Luke\",\"Saint Mark\",\"Saint Patrick\",\"Saint Paul\",\"Saint Peter\"],\"DO\":[\"Distrito Nacional (Santo Domingo)\",\"Azua\",\"Baoruco\",\"Barahona\",\"Dajabón\",\"Duarte\",\"Elías Piña\",\"El Seibo\",\"Espaillat\",\"Independencia\",\"La Altagracia\",\"La Romana\",\"La Vega\",\"María Trinidad Sánchez\",\"Monte Cristi\",\"Pedernales\",\"Peravia\",\"Puerto Plata\",\"Hermanas Mirabal\",\"Samaná\",\"San Cristóbal\",\"San Juan\",\"San Pedro de Macorís\",\"Sánchez Ramírez\",\"Santiago\",\"Santiago Rodríguez\",\"Valverde\",\"Monseñor Nouel\",\"Monte Plata\",\"Hato Mayor\",\"San José de Ocoa\",\"Santo Domingo\",\"Cibao Nordeste\",\"Cibao Noroeste\",\"Cibao Norte\",\"Cibao Sur\",\"El Valle\",\"Enriquillo\",\"Higuamo\",\"Ozama\",\"Valdesia\",\"Yuma\"],\"DZ\":[\"Adrar\",\"Chlef\",\"Laghouat\",\"Oum el Bouaghi\",\"Batna\",\"Béjaïa\",\"Biskra\",\"Béchar\",\"Blida\",\"Bouira\",\"Tamanrasset\",\"Tébessa\",\"Tlemcen\",\"Tiaret\",\"Tizi Ouzou\",\"Alger\",\"Djelfa\",\"Jijel\",\"Sétif\",\"Saïda\",\"Skikda\",\"Sidi Bel Abbès\",\"Annaba\",\"Guelma\",\"Constantine\",\"Médéa\",\"Mostaganem\",\"M'sila\",\"Mascara\",\"Ouargla\",\"Oran\",\"El Bayadh\",\"Illizi\",\"Bordj Bou Arréridj\",\"Boumerdès\",\"El Tarf\",\"Tindouf\",\"Tissemsilt\",\"El Oued\",\"Khenchela\",\"Souk Ahras\",\"Tipaza\",\"Mila\",\"Aïn Defla\",\"Naama\",\"Aïn Témouchent\",\"Ghardaïa\",\"Relizane\",\"Timimoun\",\"Bordj Badji Mokhtar\",\"Ouled Djellal\",\"Béni Abbès\",\"In Salah\",\"In Guezzam\",\"Touggourt\",\"Djanet\",\"El Meghaier\",\"El Meniaa\"],\"EC\":[\"Azuay\",\"Bolívar\",\"Carchi\",\"Orellana\",\"Esmeraldas\",\"Cañar\",\"Guayas\",\"Chimborazo\",\"Imbabura\",\"Loja\",\"Manabí\",\"Napo\",\"El Oro\",\"Pichincha\",\"Los Ríos\",\"Morona Santiago\",\"Santo Domingo de los Tsáchilas\",\"Santa Elena\",\"Tungurahua\",\"Sucumbíos\",\"Galápagos\",\"Cotopaxi\",\"Pastaza\",\"Zamora Chinchipe\"],\"EE\":[\"Alutaguse\",\"Anija\",\"Antsla\",\"Elva\",\"Haapsalu\",\"Haljala\",\"Harku\",\"Hiiumaa\",\"Häädemeeste\",\"Jõelähtme\",\"Jõgeva\",\"Jõhvi\",\"Järva\",\"Kadrina\",\"Kambja\",\"Kanepi\",\"Kastre\",\"Kehtna\",\"Keila\",\"Kihnu\",\"Kiili\",\"Kohila\",\"Kohtla-Järve\",\"Kose\",\"Kuusalu\",\"Harjumaa\",\"Loksa\",\"Lääneranna\",\"Lääne-Harju\",\"Luunja\",\"Lääne-Nigula\",\"Lüganuse\",\"Maardu\",\"Ida-Virumaa\",\"Muhu\",\"Mulgi\",\"Mustvee\",\"Jõgevamaa\",\"Märjamaa\",\"Narva\",\"Narva-Jõesuu\",\"Järvamaa\",\"Nõo\",\"Otepää\",\"Läänemaa\",\"Paide\",\"Peipsiääre\",\"Lääne-Virumaa\",\"Põhja-Sakala\",\"Põltsamaa\",\"Põlva\",\"Pärnu\",\"Põhja-Pärnumaa\",\"Põlvamaa\",\"Raasiku\",\"Rae\",\"Rakvere\",\"Rapla\",\"Pärnumaa\",\"Ruhnu\",\"Rõuge\",\"Räpina\",\"Raplamaa\",\"Saarde\",\"Saaremaa\",\"Saku\",\"Saue\",\"Setomaa\",\"Sillamäe\",\"Tallinn\",\"Tartumaa\",\"Tapa\",\"Tartu\",\"Toila\",\"Tori\",\"Valgamaa\",\"Tõrva\",\"Türi\",\"Viljandimaa\",\"Valga\",\"Võrumaa\",\"Viimsi\",\"Viljandi\",\"Vinni\",\"Viru-Nigula\",\"Vormsi\",\"Võru\",\"Väike-Maarja\"],\"EG\":[\"Al Iskandarīyah\",\"Aswān\",\"Asyūţ\",\"Al Baḩr al Aḩmar\",\"Al Buḩayrah\",\"Banī Suwayf\",\"Al Qāhirah\",\"Ad Daqahlīyah\",\"Dumyāţ\",\"Al Fayyūm\",\"Al Gharbīyah\",\"Al Jīzah\",\"Al Ismā'īlīyah\",\"Janūb Sīnā'\",\"Al Qalyūbīyah\",\"Kafr ash Shaykh\",\"Qinā\",\"Al Uqşur\",\"Al Minyā\",\"Al Minūfīyah\",\"Maţrūḩ\",\"Būr Sa‘īd\",\"Sūhāj\",\"Ash Sharqīyah\",\"Shamāl Sīnā'\",\"As Suways\",\"Al Wādī al Jadīd\"],\"EH\":[],\"ER\":[\"Ansabā\",\"Janūbī al Baḩrī al Aḩmar\",\"Al Janūbī\",\"Qāsh-Barkah\",\"Al Awsaţ\",\"Shimālī al Baḩrī al Aḩmar\"],\"ES\":[\"Alicante\",\"Albacete\",\"Almería\",\"Andalucía\",\"Aragón\",\"Asturias, Principado de\",\"Ávila\",\"Barcelona\",\"Badajoz\",\"Bizkaia\",\"Burgos\",\"A Coruña\",\"Cádiz\",\"Cantabria\",\"Cáceres\",\"Ceuta\",\"Castilla y León\",\"Castilla-La Mancha\",\"Canarias\",\"Córdoba\",\"Ciudad Real\",\"Castellón\",\"Catalunya\",\"Cuenca\",\"Extremadura\",\"Galicia\",\"Las Palmas\",\"Girona\",\"Granada\",\"Guadalajara\",\"Huelva\",\"Huesca\",\"Illes Balears\",\"Jaén\",\"Lleida\",\"León\",\"La Rioja\",\"Lugo\",\"Madrid\",\"Málaga\",\"Murcia, Región de\",\"Madrid, Comunidad de\",\"Melilla\",\"Murcia\",\"Navarra\",\"Navarra, Comunidad Foral de\",\"Asturias\",\"Ourense\",\"Palencia\",\"Pontevedra\",\"País Vasco\",\"Salamanca\",\"Sevilla\",\"Segovia\",\"Soria\",\"Gipuzkoa\",\"Tarragona\",\"Teruel\",\"Santa Cruz de Tenerife\",\"Toledo\",\"Valencia\",\"Valladolid\",\"Valenciana, Comunidad\",\"Álava\",\"Zaragoza\",\"Zamora\"],\"ET\":[\"Ādīs Ābeba\",\"Āfar\",\"Āmara\",\"Bīnshangul Gumuz\",\"Dirē Dawa\",\"Gambēla Hizboch\",\"Hārerī Hizb\",\"Oromīya\",\"Sīdama\",\"YeDebub Bihēroch Bihēreseboch na Hizboch\",\"Sumalē\",\"YeDebub M‘irab Ītyop’iya Hizboch\",\"Tigray\"],\"FI\":[\"Ahvenanmaan maakunta\",\"Etelä-Karjala\",\"Etelä-Pohjanmaa\",\"Etelä-Savo\",\"Kainuu\",\"Kanta-Häme\",\"Keski-Pohjanmaa\",\"Keski-Suomi\",\"Kymenlaakso\",\"Lappi\",\"Pirkanmaa\",\"Pohjanmaa\",\"Pohjois-Karjala\",\"Pohjois-Pohjanmaa\",\"Pohjois-Savo\",\"Päijät-Häme\",\"Satakunta\",\"Uusimaa\",\"Varsinais-Suomi\"],\"FJ\":[\"Ba\",\"Bua\",\"Cakaudrove\",\"Kadavu\",\"Lau\",\"Lomaiviti\",\"Macuata\",\"Nadroga and Navosa\",\"Naitasiri\",\"Namosi\",\"Ra\",\"Rewa\",\"Serua\",\"Tailevu\",\"Central\",\"Eastern\",\"Northern\",\"Rotuma\",\"Western\"],\"FK\":[],\"FM\":[\"Kosrae\",\"Pohnpei\",\"Chuuk\",\"Yap\"],\"FO\":[],\"FR\":[\"Ain\",\"Aisne\",\"Allier\",\"Alpes-de-Haute-Provence\",\"Hautes-Alpes\",\"Alpes-Maritimes\",\"Ardèche\",\"Ardennes\",\"Ariège\",\"Aube\",\"Aude\",\"Aveyron\",\"Bouches-du-Rhône\",\"Calvados\",\"Cantal\",\"Charente\",\"Charente-Maritime\",\"Cher\",\"Corrèze\",\"Corse\",\"Côte-d'Or\",\"Côtes-d'Armor\",\"Creuse\",\"Dordogne\",\"Doubs\",\"Drôme\",\"Eure\",\"Eure-et-Loir\",\"Finistère\",\"Corse-du-Sud\",\"Haute-Corse\",\"Gard\",\"Haute-Garonne\",\"Gers\",\"Gironde\",\"Hérault\",\"Ille-et-Vilaine\",\"Indre\",\"Indre-et-Loire\",\"Isère\",\"Jura\",\"Landes\",\"Loir-et-Cher\",\"Loire\",\"Haute-Loire\",\"Loire-Atlantique\",\"Loiret\",\"Lot\",\"Lot-et-Garonne\",\"Lozère\",\"Maine-et-Loire\",\"Manche\",\"Marne\",\"Haute-Marne\",\"Mayenne\",\"Meurthe-et-Moselle\",\"Meuse\",\"Morbihan\",\"Moselle\",\"Nièvre\",\"Nord\",\"Oise\",\"Orne\",\"Pas-de-Calais\",\"Puy-de-Dôme\",\"Pyrénées-Atlantiques\",\"Hautes-Pyrénées\",\"Pyrénées-Orientales\",\"Bas-Rhin\",\"Haut-Rhin\",\"Rhône\",\"Métropole de Lyon\",\"Alsace\",\"Haute-Saône\",\"Saône-et-Loire\",\"Sarthe\",\"Savoie\",\"Haute-Savoie\",\"Paris\",\"Seine-Maritime\",\"Seine-et-Marne\",\"Yvelines\",\"Deux-Sèvres\",\"Somme\",\"Tarn\",\"Tarn-et-Garonne\",\"Var\",\"Vaucluse\",\"Vendée\",\"Vienne\",\"Haute-Vienne\",\"Vosges\",\"Yonne\",\"Territoire de Belfort\",\"Essonne\",\"Hauts-de-Seine\",\"Seine-Saint-Denis\",\"Val-de-Marne\",\"Val-d'Oise\",\"Guadeloupe\",\"Martinique\",\"Guyane (française)\",\"La Réunion\",\"Mayotte\",\"Auvergne-Rhône-Alpes\",\"Bourgogne-Franche-Comté\",\"Saint-Barthélemy\",\"Bretagne\",\"Clipperton\",\"Centre-Val de Loire\",\"Grand Est\",\"Hauts-de-France\",\"Île-de-France\",\"Saint-Martin\",\"Nouvelle-Aquitaine\",\"Nouvelle-Calédonie\",\"Normandie\",\"Occitanie\",\"Provence-Alpes-Côte-d’Azur\",\"Pays-de-la-Loire\",\"Polynésie française\",\"Saint-Pierre-et-Miquelon\",\"Terres australes françaises\",\"Wallis-et-Futuna\"],\"GA\":[\"Estuaire\",\"Haut-Ogooué\",\"Moyen-Ogooué\",\"Ngounié\",\"Nyanga\",\"Ogooué-Ivindo\",\"Ogooué-Lolo\",\"Ogooué-Maritime\",\"Woleu-Ntem\"],\"GB\":[\"Armagh City, Banbridge and Craigavon\",\"Aberdeenshire\",\"Aberdeen City\",\"Argyll and Bute\",\"Isle of Anglesey\",\"Ards and North Down\",\"Antrim and Newtownabbey\",\"Angus\",\"Bath and North East Somerset\",\"Blackburn with Darwen\",\"Bournemouth, Christchurch and Poole\",\"Bedford\",\"Barking and Dagenham\",\"Brent\",\"Bexley\",\"Belfast City\",\"Bridgend\",\"Blaenau Gwent\",\"Birmingham\",\"Buckinghamshire\",\"Barnet\",\"Brighton and Hove\",\"Barnsley\",\"Bolton\",\"Blackpool\",\"Bracknell Forest\",\"Bradford\",\"Bromley\",\"Bristol, City of\",\"Bury\",\"Cambridgeshire\",\"Caerphilly\",\"Central Bedfordshire\",\"Causeway Coast and Glens\",\"Ceredigion\",\"Cheshire East\",\"Cheshire West and Chester\",\"Calderdale\",\"Clackmannanshire\",\"Cumbria\",\"Camden\",\"Carmarthenshire\",\"Cornwall\",\"Coventry\",\"Cardiff\",\"Croydon\",\"Conwy\",\"Darlington\",\"Derbyshire\",\"Denbighshire\",\"Derby\",\"Devon\",\"Dumfries and Galloway\",\"Doncaster\",\"Dundee City\",\"Dorset\",\"Derry and Strabane\",\"Dudley\",\"Durham, County\",\"Ealing\",\"England and Wales\",\"East Ayrshire\",\"Edinburgh, City of\",\"East Dunbartonshire\",\"East Lothian\",\"Eilean Siar\",\"Enfield\",\"England\",\"East Renfrewshire\",\"East Riding of Yorkshire\",\"Essex\",\"East Sussex\",\"Falkirk\",\"Fife\",\"Flintshire\",\"Fermanagh and Omagh\",\"Gateshead\",\"Great Britain\",\"Glasgow City\",\"Gloucestershire\",\"Greenwich\",\"Gwynedd\",\"Halton\",\"Hampshire\",\"Havering\",\"Hackney\",\"Herefordshire\",\"Hillingdon\",\"Highland\",\"Hammersmith and Fulham\",\"Hounslow\",\"Hartlepool\",\"Hertfordshire\",\"Harrow\",\"Haringey\",\"Isles of Scilly\",\"Isle of Wight\",\"Islington\",\"Inverclyde\",\"Kensington and Chelsea\",\"Kent\",\"Kingston upon Hull\",\"Kirklees\",\"Kingston upon Thames\",\"Knowsley\",\"Lancashire\",\"Lisburn and Castlereagh\",\"Lambeth\",\"Leicester\",\"Leeds\",\"Leicestershire\",\"Lewisham\",\"Lincolnshire\",\"Liverpool\",\"London, City of\",\"Luton\",\"Manchester\",\"Middlesbrough\",\"Medway\",\"Mid and East Antrim\",\"Milton Keynes\",\"Midlothian\",\"Monmouthshire\",\"Merton\",\"Moray\",\"Merthyr Tydfil\",\"Mid-Ulster\",\"North Ayrshire\",\"Northumberland\",\"North East Lincolnshire\",\"Newcastle upon Tyne\",\"Norfolk\",\"Nottingham\",\"Northern Ireland\",\"North Lanarkshire\",\"North Lincolnshire\",\"Newry, Mourne and Down\",\"North Northamptonshire\",\"North Somerset\",\"Neath Port Talbot\",\"Nottinghamshire\",\"North Tyneside\",\"Newham\",\"Newport\",\"North Yorkshire\",\"Oldham\",\"Orkney Islands\",\"Oxfordshire\",\"Pembrokeshire\",\"Perth and Kinross\",\"Plymouth\",\"Portsmouth\",\"Powys\",\"Peterborough\",\"Redcar and Cleveland\",\"Rochdale\",\"Rhondda Cynon Taff\",\"Redbridge\",\"Reading\",\"Renfrewshire\",\"Richmond upon Thames\",\"Rotherham\",\"Rutland\",\"Sandwell\",\"South Ayrshire\",\"Scottish Borders\",\"Scotland\",\"Suffolk\",\"Sefton\",\"South Gloucestershire\",\"Sheffield\",\"St. Helens\",\"Shropshire\",\"Stockport\",\"Salford\",\"Slough\",\"South Lanarkshire\",\"Sunderland\",\"Solihull\",\"Somerset\",\"Southend-on-Sea\",\"Surrey\",\"Stoke-on-Trent\",\"Stirling\",\"Southampton\",\"Sutton\",\"Staffordshire\",\"Stockton-on-Tees\",\"South Tyneside\",\"Swansea\",\"Swindon\",\"Southwark\",\"Tameside\",\"Telford and Wrekin\",\"Thurrock\",\"Torbay\",\"Torfaen\",\"Trafford\",\"Tower Hamlets\",\"United Kingdom\",\"Vale of Glamorgan, The\",\"Warwickshire\",\"West Berkshire\",\"West Dunbartonshire\",\"Waltham Forest\",\"Wigan\",\"Wiltshire\",\"Wakefield\",\"Walsall\",\"West Lothian\",\"Wales\",\"Wolverhampton\",\"Wandsworth\",\"West Northamptonshire\",\"Windsor and Maidenhead\",\"Wokingham\",\"Worcestershire\",\"Wirral\",\"Warrington\",\"Wrexham\",\"Westminster\",\"West Sussex\",\"York\",\"Shetland Islands\"],\"GD\":[\"Saint Andrew\",\"Saint David\",\"Saint George\",\"Saint John\",\"Saint Mark\",\"Saint Patrick\",\"Southern Grenadine Islands\"],\"GE\":[\"Abkhazia\",\"Adjara\",\"Guria\",\"Imereti\",\"K'akheti\",\"Kvemo Kartli\",\"Mtskheta-Mtianeti\",\"Rach'a-Lechkhumi-Kvemo Svaneti\",\"Samtskhe-Javakheti\",\"Shida Kartli\",\"Samegrelo-Zemo Svaneti\",\"Tbilisi\"],\"GF\":[],\"GG\":[],\"GH\":[\"Greater Accra\",\"Ahafo\",\"Ashanti\",\"Brong-Ahafo\",\"Bono East\",\"Bono\",\"Central\",\"Eastern\",\"North East\",\"Northern\",\"Oti\",\"Savannah\",\"Volta\",\"Upper East\",\"Upper West\",\"Western North\",\"Western\"],\"GI\":[],\"GL\":[\"Avannaata Kommunia\",\"Kommune Kujalleq\",\"Qeqqata Kommunia\",\"Kommune Qeqertalik\",\"Kommuneqarfik Sermersooq\"],\"GM\":[\"Banjul\",\"Lower River\",\"Central River\",\"North Bank\",\"Upper River\",\"Western\"],\"GN\":[\"Boké\",\"Beyla\",\"Boffa\",\"Conakry\",\"Coyah\",\"Kindia\",\"Dabola\",\"Dinguiraye\",\"Dalaba\",\"Dubréka\",\"Faranah\",\"Forécariah\",\"Fria\",\"Gaoual\",\"Guékédou\",\"Kankan\",\"Koubia\",\"Kérouané\",\"Koundara\",\"Kouroussa\",\"Kissidougou\",\"Labé\",\"Lélouma\",\"Lola\",\"Mamou\",\"Macenta\",\"Mandiana\",\"Mali\",\"Nzérékoré\",\"Pita\",\"Siguiri\",\"Télimélé\",\"Tougué\",\"Yomou\"],\"GP\":[],\"GQ\":[\"Annobón\",\"Bioko Norte\",\"Bioko Sur\",\"Región Continental\",\"Centro Sur\",\"Djibloho\",\"Región Insular\",\"Kié-Ntem\",\"Litoral\",\"Wele-Nzas\"],\"GR\":[\"Ágion Óros\",\"Anatolikí Makedonía kai\",\"Kentrikí Makedonía\",\"Dytikí Makedonía\",\"Ípeiros\",\"Thessalía\",\"Ionía Nísia\",\"Dytikí Elláda\",\"Stereá Elláda\",\"Attikí\",\"Pelopónnisos\",\"Vóreio Aigaío\",\"Nótio Aigaío\",\"Kríti\"],\"GS\":[],\"GT\":[\"Guatemala\",\"El Progreso\",\"Sacatepéquez\",\"Chimaltenango\",\"Escuintla\",\"Santa Rosa\",\"Sololá\",\"Totonicapán\",\"Quetzaltenango\",\"Suchitepéquez\",\"Retalhuleu\",\"San Marcos\",\"Huehuetenango\",\"Quiché\",\"Baja Verapaz\",\"Alta Verapaz\",\"Petén\",\"Izabal\",\"Zacapa\",\"Chiquimula\",\"Jalapa\",\"Jutiapa\"],\"GU\":[],\"GW\":[\"Bafatá\",\"Bolama / Bijagós\",\"Biombo\",\"Bissau\",\"Cacheu\",\"Gabú\",\"Leste\",\"Norte\",\"Oio\",\"Quinara\",\"Sul\",\"Tombali\"],\"GY\":[\"Barima-Waini\",\"Cuyuni-Mazaruni\",\"Demerara-Mahaica\",\"East Berbice-Corentyne\",\"Essequibo Islands-West Demerara\",\"Mahaica-Berbice\",\"Pomeroon-Supenaam\",\"Potaro-Siparuni\",\"Upper Demerara-Berbice\",\"Upper Takutu-Upper Essequibo\"],\"HK\":[],\"HM\":[],\"HN\":[\"Atlántida\",\"Choluteca\",\"Colón\",\"Comayagua\",\"Copán\",\"Cortés\",\"El Paraíso\",\"Francisco Morazán\",\"Gracias a Dios\",\"Islas de la Bahía\",\"Intibucá\",\"Lempira\",\"La Paz\",\"Ocotepeque\",\"Olancho\",\"Santa Bárbara\",\"Valle\",\"Yoro\"],\"HR\":[\"Zagrebačka županija\",\"Krapinsko-zagorska županija\",\"Sisačko-moslavačka županija\",\"Karlovačka županija\",\"Varaždinska županija\",\"Koprivničko-križevačka županija\",\"Bjelovarsko-bilogorska županija\",\"Primorsko-goranska županija\",\"Ličko-senjska županija\",\"Virovitičko-podravska županija\",\"Požeško-slavonska županija\",\"Brodsko-posavska županija\",\"Zadarska županija\",\"Osječko-baranjska županija\",\"Šibensko-kninska županija\",\"Vukovarsko-srijemska županija\",\"Splitsko-dalmatinska županija\",\"Istarska županija\",\"Dubrovačko-neretvanska županija\",\"Međimurska županija\",\"Grad Zagreb\"],\"HT\":[\"Artibonite\",\"Centre\",\"Grande’Anse\",\"Nord\",\"Nord-Est\",\"Nippes\",\"Nord-Ouest\",\"Ouest\",\"Sud\",\"Sud-Est\"],\"HU\":[\"Baranya\",\"Békéscsaba\",\"Békés\",\"Bács-Kiskun\",\"Budapest\",\"Borsod-Abaúj-Zemplén\",\"Csongrád-Csanád\",\"Debrecen\",\"Dunaújváros\",\"Eger\",\"Érd\",\"Fejér\",\"Győr-Moson-Sopron\",\"Győr\",\"Hajdú-Bihar\",\"Heves\",\"Hódmezővásárhely\",\"Jász-Nagykun-Szolnok\",\"Komárom-Esztergom\",\"Kecskemét\",\"Kaposvár\",\"Miskolc\",\"Nagykanizsa\",\"Nógrád\",\"Nyíregyháza\",\"Pest\",\"Pécs\",\"Szeged\",\"Székesfehérvár\",\"Szombathely\",\"Szolnok\",\"Sopron\",\"Somogy\",\"Szekszárd\",\"Salgótarján\",\"Szabolcs-Szatmár-Bereg\",\"Tatabánya\",\"Tolna\",\"Vas\",\"Veszprém\",\"Zala\",\"Zalaegerszeg\"],\"ID\":[\"Aceh\",\"Bali\",\"Kepulauan Bangka Belitung\",\"Bengkulu\",\"Banten\",\"Gorontalo\",\"Jambi\",\"Jawa Barat\",\"Jawa Timur\",\"Jakarta Raya\",\"Jawa Tengah\",\"Jawa\",\"Kalimantan\",\"Kalimantan Barat\",\"Kalimantan Timur\",\"Kepulauan Riau\",\"Kalimantan Selatan\",\"Kalimantan Tengah\",\"Kalimantan Utara\",\"Lampung\",\"Maluku\",\"Maluku Utara\",\"Nusa Tenggara Barat\",\"Nusa Tenggara Timur\",\"Nusa Tenggara\",\"Papua\",\"Papua Barat\",\"Papua Barat Daya\",\"Papua Pengunungan\",\"Papua Selatan\",\"Papua Tengah\",\"Riau\",\"Sulawesi Utara\",\"Sumatera Barat\",\"Sulawesi Tenggara\",\"Sulawesi\",\"Sumatera\",\"Sulawesi Selatan\",\"Sulawesi Barat\",\"Sumatera Selatan\",\"Sulawesi Tengah\",\"Sumatera Utara\",\"Yogyakarta\"],\"IE\":[\"Connaught\",\"Clare\",\"Cavan\",\"Cork\",\"Carlow\",\"Dublin\",\"Donegal\",\"Galway\",\"Kildare\",\"Kilkenny\",\"Kerry\",\"Leinster\",\"Longford\",\"Louth\",\"Limerick\",\"Leitrim\",\"Laois\",\"Munster\",\"Meath\",\"Monaghan\",\"Mayo\",\"Offaly\",\"Roscommon\",\"Sligo\",\"Tipperary\",\"Ulster\",\"Waterford\",\"Westmeath\",\"Wicklow\",\"Wexford\"],\"IL\":[\"HaDarom\",\"H̱efa\",\"Yerushalayim\",\"HaMerkaz\",\"Tel Aviv\",\"HaTsafon\"],\"IM\":[],\"IN\":[\"Andaman and Nicobar Islands\",\"Andhra Pradesh\",\"Arunāchal Pradesh\",\"Assam\",\"Bihār\",\"Chhattīsgarh\",\"Chandigarh\",\"Dādra and Nagar Haveli and Damān and Diu\",\"Delhi\",\"Goa\",\"Gujarāt\",\"Himāchal Pradesh\",\"Haryāna\",\"Jhārkhand\",\"Jammu and Kashmīr\",\"Karnātaka\",\"Kerala\",\"Ladākh\",\"Lakshadweep\",\"Mahārāshtra\",\"Meghālaya\",\"Manipur\",\"Madhya Pradesh\",\"Mizoram\",\"Nāgāland\",\"Odisha\",\"Punjab\",\"Puducherry (Pondicherry)\",\"Rājasthān\",\"Sikkim\",\"Tamil Nādu\",\"Tripura\",\"Telangāna\",\"Uttarākhand\",\"Uttar Pradesh\",\"West Bengal\"],\"IO\":[],\"IQ\":[\"Al Anbār\",\"Arbīl\",\"Al Başrah\",\"Bābil\",\"Baghdād\",\"Dahūk\",\"Diyālá\",\"Dhī Qār\",\"Karbalā’\",\"Kirkūk\",\"Iqlīm Kūrdistān\",\"Maysān\",\"Al Muthanná\",\"An Najaf\",\"Nīnawá\",\"Al Qādisīyah\",\"Şalāḩ ad Dīn\",\"As Sulaymānīyah\",\"Wāsiţ\"],\"IR\":[\"Markazī\",\"Gīlān\",\"Māzandarān\",\"Āz̄ārbāyjān-e Shārqī\",\"Āz̄ārbāyjān-e Ghārbī\",\"Kermānshāh\",\"Khūzestān\",\"Fārs\",\"Kermān\",\"Khorāsān-e Raẕavī\",\"Eşfahān\",\"Sīstān va Balūchestān\",\"Kordestān\",\"Hamadān\",\"Chahār Maḩāl va Bakhtīārī\",\"Lorestān\",\"Īlām\",\"Kohgīlūyeh va Bowyer Aḩmad\",\"Būshehr\",\"Zanjān\",\"Semnān\",\"Yazd\",\"Hormozgān\",\"Tehrān\",\"Ardabīl\",\"Qom\",\"Qazvīn\",\"Golestān\",\"Khorāsān-e Shomālī\",\"Khorāsān-e Jonūbī\",\"Alborz\"],\"IS\":[\"Höfuðborgarsvæði\",\"Suðurnes\",\"Vesturland\",\"Vestfirðir\",\"Norðurland vestra\",\"Norðurland eystra\",\"Austurland\",\"Suðurland\",\"Akraneskaupstaður\",\"Akureyrarbær\",\"Árneshreppur\",\"Ásahreppur\",\"Bláskógabyggð\",\"Borgarbyggð\",\"Bolungarvíkurkaupstaður\",\"Dalabyggð\",\"Dalvíkurbyggð\",\"Eyja- og Miklaholtshreppur\",\"Eyjafjarðarsveit\",\"Fjarðabyggð\",\"Fjallabyggð\",\"Flóahreppur\",\"Fljótsdalshreppur\",\"Garðabær\",\"Grímsnes- og Grafningshreppur\",\"Grindavíkurbær\",\"Grundarfjarðarbær\",\"Grýtubakkahreppur\",\"Hafnarfjarðarkaupstaður\",\"Hörgársveit\",\"Hrunamannahreppur\",\"Húnabyggð\",\"Húnaþing vestra\",\"Hvalfjarðarsveit\",\"Hveragerðisbær\",\"Ísafjarðarbær\",\"Kaldrananeshreppur\",\"Kjósarhreppur\",\"Kópavogsbær\",\"Langanesbyggð\",\"Mosfellsbær\",\"Múlaþing\",\"Mýrdalshreppur\",\"Norðurþing\",\"Rangárþing eystra\",\"Rangárþing ytra\",\"Reykhólahreppur\",\"Reykjanesbær\",\"Reykjavíkurborg\",\"Svalbarðsstrandarhreppur\",\"Suðurnesjabær\",\"Súðavíkurhreppur\",\"Seltjarnarnesbær\",\"Sveitarfélagið Árborg\",\"Sveitarfélagið Hornafjörður\",\"Skaftárhreppur\",\"Skagabyggð\",\"Skorradalshreppur\",\"Skagafjörður\",\"Snæfellsbær\",\"Skeiða- og Gnúpverjahreppur\",\"Sveitarfélagið Ölfus\",\"Sveitarfélagið Skagaströnd\",\"Strandabyggð\",\"Stykkishólmsbær\",\"Sveitarfélagið Vogar\",\"Tálknafjarðarhreppur\",\"Þingeyjarsveit\",\"Tjörneshreppur\",\"Vestmannaeyjabær\",\"Vesturbyggð\",\"Vopnafjarðarhreppur\"],\"IT\":[\"Piemonte\",\"Valle d'Aosta, Vallée d'Aoste\",\"Lombardia\",\"Trentino-Alto Adige, Trentino-Südtirol\",\"Veneto\",\"Friuli Venezia Giulia\",\"Liguria\",\"Emilia-Romagna\",\"Toscana\",\"Umbria\",\"Marche\",\"Lazio\",\"Abruzzo\",\"Molise\",\"Campania\",\"Puglia\",\"Basilicata\",\"Calabria\",\"Sicilia\",\"Sardegna\",\"Agrigento\",\"Alessandria\",\"Ancona\",\"Ascoli Piceno\",\"L'Aquila\",\"Arezzo\",\"Asti\",\"Avellino\",\"Bari\",\"Bergamo\",\"Biella\",\"Belluno\",\"Benevento\",\"Bologna\",\"Brindisi\",\"Brescia\",\"Barletta-Andria-Trani\",\"Bolzano, Bozen\",\"Cagliari\",\"Campobasso\",\"Caserta\",\"Chieti\",\"Caltanissetta\",\"Cuneo\",\"Como\",\"Cremona\",\"Cosenza\",\"Catania\",\"Catanzaro\",\"Enna\",\"Forlì-Cesena\",\"Ferrara\",\"Foggia\",\"Firenze\",\"Fermo\",\"Frosinone\",\"Genova\",\"Gorizia\",\"Grosseto\",\"Imperia\",\"Isernia\",\"Crotone\",\"Lecco\",\"Lecce\",\"Livorno\",\"Lodi\",\"Latina\",\"Lucca\",\"Monza e Brianza\",\"Macerata\",\"Messina\",\"Milano\",\"Mantova\",\"Modena\",\"Massa-Carrara\",\"Matera\",\"Napoli\",\"Novara\",\"Nuoro\",\"Oristano\",\"Palermo\",\"Piacenza\",\"Padova\",\"Pescara\",\"Perugia\",\"Pisa\",\"Pordenone\",\"Prato\",\"Parma\",\"Pistoia\",\"Pesaro e Urbino\",\"Pavia\",\"Potenza\",\"Ravenna\",\"Reggio Calabria\",\"Reggio Emilia\",\"Ragusa\",\"Rieti\",\"Roma\",\"Rimini\",\"Rovigo\",\"Salerno\",\"Siena\",\"Sondrio\",\"La Spezia\",\"Siracusa\",\"Sassari\",\"Sud Sardegna\",\"Savona\",\"Taranto\",\"Teramo\",\"Trento\",\"Torino\",\"Trapani\",\"Terni\",\"Trieste\",\"Treviso\",\"Udine\",\"Varese\",\"Verbano-Cusio-Ossola\",\"Vercelli\",\"Venezia\",\"Vicenza\",\"Verona\",\"Viterbo\",\"Vibo Valentia\"],\"JE\":[],\"JM\":[\"Kingston\",\"Saint Andrew\",\"Saint Thomas\",\"Portland\",\"Saint Mary\",\"Saint Ann\",\"Trelawny\",\"Saint James\",\"Hanover\",\"Westmoreland\",\"Saint Elizabeth\",\"Manchester\",\"Clarendon\",\"Saint Catherine\"],\"JO\":[\"‘Ajlūn\",\"Al ‘A̅şimah\",\"Al ‘Aqabah\",\"Aţ Ţafīlah\",\"Az Zarqā’\",\"Al Balqā’\",\"Irbid\",\"Jarash\",\"Al Karak\",\"Al Mafraq\",\"Mādabā\",\"Ma‘ān\"],\"JP\":[\"Hokkaidô\",\"Aomori\",\"Iwate\",\"Miyagi\",\"Akita\",\"Yamagata\",\"Hukusima\",\"Ibaraki\",\"Totigi\",\"Gunma\",\"Saitama\",\"Tiba\",\"Tôkyô\",\"Kanagawa\",\"Niigata\",\"Toyama\",\"Isikawa\",\"Hukui\",\"Yamanasi\",\"Nagano\",\"Gihu\",\"Sizuoka\",\"Aiti\",\"Mie\",\"Siga\",\"Kyôto\",\"Ôsaka\",\"Hyôgo\",\"Nara\",\"Wakayama\",\"Tottori\",\"Simane\",\"Okayama\",\"Hirosima\",\"Yamaguti\",\"Tokusima\",\"Kagawa\",\"Ehime\",\"Kôti\",\"Hukuoka\",\"Saga\",\"Nagasaki\",\"Kumamoto\",\"Ôita\",\"Miyazaki\",\"Kagosima\",\"Okinawa\"],\"KE\":[\"Baringo\",\"Bomet\",\"Bungoma\",\"Busia\",\"Elgeyo/Marakwet\",\"Embu\",\"Garissa\",\"Homa Bay\",\"Isiolo\",\"Kajiado\",\"Kakamega\",\"Kericho\",\"Kiambu\",\"Kilifi\",\"Kirinyaga\",\"Kisii\",\"Kisumu\",\"Kitui\",\"Kwale\",\"Laikipia\",\"Lamu\",\"Machakos\",\"Makueni\",\"Mandera\",\"Marsabit\",\"Meru\",\"Migori\",\"Mombasa\",\"Murang'a\",\"Nairobi City\",\"Nakuru\",\"Nandi\",\"Narok\",\"Nyamira\",\"Nyandarua\",\"Nyeri\",\"Samburu\",\"Siaya\",\"Taita/Taveta\",\"Tana River\",\"Tharaka-Nithi\",\"Trans Nzoia\",\"Turkana\",\"Uasin Gishu\",\"Vihiga\",\"Wajir\",\"West Pokot\"],\"KG\":[\"Batken\",\"Chüy\",\"Bishkek Shaary\",\"Osh Shaary\",\"Jalal-Abad\",\"Naryn\",\"Osh\",\"Talas\",\"Ysyk-Köl\"],\"KH\":[\"Banteay Mean Choăy\",\"Kracheh\",\"Mondol Kiri\",\"Phnom Penh\",\"Preah Vihear\",\"Prey Veaeng\",\"Pousaat\",\"Rotanak Kiri\",\"Siem Reab\",\"Preah Sihanouk\",\"Stueng Traeng\",\"Baat Dambang\",\"Svaay Rieng\",\"Taakaev\",\"Otdar Mean Chey\",\"Kaeb\",\"Pailin\",\"Tbong Khmum\",\"Kampong Chaam\",\"Kampong Chhnang\",\"Kampong Spueu\",\"Kampong Thum\",\"Kampot\",\"Kandaal\",\"Kaoh Kong\"],\"KI\":[\"Gilbert Islands\",\"Line Islands\",\"Phoenix Islands\"],\"KM\":[\"Anjouan\",\"Grande Comore\",\"Mohéli\"],\"KN\":[\"Christ Church Nichola Town\",\"Saint Anne Sandy Point\",\"Saint George Basseterre\",\"Saint George Gingerland\",\"Saint James Windward\",\"Saint John Capisterre\",\"Saint John Figtree\",\"Saint Mary Cayon\",\"Saint Paul Capisterre\",\"Saint Paul Charlestown\",\"Saint Peter Basseterre\",\"Saint Thomas Lowland\",\"Saint Thomas Middle Island\",\"Trinity Palmetto Point\",\"Saint Kitts\",\"Nevis\"],\"KP\":[\"P'yǒngyang\",\"P'yǒngan-namdo\",\"P'yǒngan-bukto\",\"Chagang-do\",\"Hwanghae-namdo\",\"Hwanghae-bukto\",\"Kangwǒn-do\",\"Hamgyǒng-namdo\",\"Hamgyǒng-bukto\",\"Ryanggang-do\",\"Rasǒn\",\"Namp’o\",\"Kaesŏng\"],\"KR\":[\"Seoul-teukbyeolsi\",\"Busan-gwangyeoksi\",\"Daegu-gwangyeoksi\",\"Incheon-gwangyeoksi\",\"Gwangju-gwangyeoksi\",\"Daejeon-gwangyeoksi\",\"Ulsan-gwangyeoksi\",\"Gyeonggi-do\",\"Gangwon-teukbyeoljachido\",\"Chungcheongbuk-do\",\"Chungcheongnam-do\",\"Jeollabuk-do\",\"Jeollanam-do\",\"Gyeongsangbuk-do\",\"Gyeongsangnam-do\",\"Jeju-teukbyeoljachido\",\"Sejong\"],\"KW\":[\"Al Aḩmadī\",\"Al Farwānīyah\",\"Ḩawallī\",\"Al Jahrā’\",\"Al ‘Āşimah\",\"Mubārak al Kabīr\"],\"KY\":[],\"KZ\":[\"Abay\",\"Aqmola oblysy\",\"Aqtöbe oblysy\",\"Almaty\",\"Atyraū\",\"Batys Qazaqstan oblysy\",\"Zhambyl oblysy\",\"Zhetisū oblysy\",\"Qaraghandy oblysy\",\"Qostanay oblysy\",\"Qyzylorda oblysy\",\"Mangghystaū oblysy\",\"Pavlodar oblysy\",\"Soltüstik Qazaqstan oblysy\",\"Türkistan oblysy\",\"Ulytaū\",\"Shyghys Qazaqstan oblysy\",\"Astana\",\"Shymkent\"],\"LA\":[\"Attapu\",\"Bokèo\",\"Bolikhamxai\",\"Champasak\",\"Houaphan\",\"Khammouan\",\"Louang Namtha\",\"Louangphabang\",\"Oudômxai\",\"Phôngsali\",\"Salavan\",\"Savannakhét\",\"Viangchan\",\"Xaignabouli\",\"Xékong\",\"Xiangkhouang\",\"Xaisômboun\"],\"LB\":[\"Aakkâr\",\"Liban-Nord\",\"Beyrouth\",\"Baalbek-Hermel\",\"Béqaa\",\"Liban-Sud\",\"Mont-Liban\",\"Nabatîyé\"],\"LC\":[\"Anse la Raye\",\"Castries\",\"Choiseul\",\"Dennery\",\"Gros Islet\",\"Laborie\",\"Micoud\",\"Soufrière\",\"Vieux Fort\",\"Canaries\"],\"LI\":[\"Balzers\",\"Eschen\",\"Gamprin\",\"Mauren\",\"Planken\",\"Ruggell\",\"Schaan\",\"Schellenberg\",\"Triesen\",\"Triesenberg\",\"Vaduz\"],\"LK\":[\"Basnāhira paḷāta\",\"Kŏḷamba\",\"Gampaha\",\"Kalutara\",\"Madhyama paḷāta\",\"Mahanuvara\",\"Mātale\",\"Nuvara Ĕliya\",\"Dakuṇu paḷāta\",\"Gālla\",\"Mātara\",\"Hambantŏṭa\",\"Uturu paḷāta\",\"Yāpanaya\",\"Kilinŏchchi\",\"Mannārama\",\"Vavuniyāva\",\"Mulativ\",\"Næ̆gĕnahira paḷāta\",\"Maḍakalapuva\",\"Ampāra\",\"Trikuṇāmalaya\",\"Vayamba paḷāta\",\"Kuruṇægala\",\"Puttalama\",\"Uturumæ̆da paḷāta\",\"Anurādhapura\",\"Pŏḷŏnnaruva\",\"Ūva paḷāta\",\"Badulla\",\"Mŏṇarāgala\",\"Sabaragamuva paḷāta\",\"Ratnapura\",\"Kægalla\"],\"LR\":[\"Bong\",\"Bomi\",\"Grand Cape Mount\",\"Grand Bassa\",\"Grand Gedeh\",\"Grand Kru\",\"Gbarpolu\",\"Lofa\",\"Margibi\",\"Montserrado\",\"Maryland\",\"Nimba\",\"River Gee\",\"River Cess\",\"Sinoe\"],\"LS\":[\"Maseru\",\"Botha-Bothe\",\"Leribe\",\"Berea\",\"Mafeteng\",\"Mohale's Hoek\",\"Quthing\",\"Qacha's Nek\",\"Mokhotlong\",\"Thaba-Tseka\"],\"LT\":[\"Akmenė\",\"Alytaus miestas\",\"Alytus\",\"Anykščiai\",\"Birštonas\",\"Biržai\",\"Druskininkai\",\"Elektrėnai\",\"Ignalina\",\"Jonava\",\"Joniškis\",\"Jurbarkas\",\"Kaišiadorys\",\"Kalvarija\",\"Kauno miestas\",\"Kaunas\",\"Kazlų Rūdos\",\"Kėdainiai\",\"Kelmė\",\"Klaipėdos miestas\",\"Klaipėda\",\"Kretinga\",\"Kupiškis\",\"Lazdijai\",\"Marijampolė\",\"Mažeikiai\",\"Molėtai\",\"Neringa\",\"Pagėgiai\",\"Pakruojis\",\"Palangos miestas\",\"Panevėžio miestas\",\"Panevėžys\",\"Pasvalys\",\"Plungė\",\"Prienai\",\"Radviliškis\",\"Raseiniai\",\"Rietavas\",\"Rokiškis\",\"Šakiai\",\"Šalčininkai\",\"Šiaulių miestas\",\"Šiauliai\",\"Šilalė\",\"Šilutė\",\"Širvintos\",\"Skuodas\",\"Švenčionys\",\"Tauragė\",\"Telšiai\",\"Trakai\",\"Ukmergė\",\"Utena\",\"Varėna\",\"Vilkaviškis\",\"Vilniaus miestas\",\"Vilnius\",\"Visaginas\",\"Zarasai\",\"Alytaus apskritis\",\"Klaipėdos apskritis\",\"Kauno apskritis\",\"Marijampolės apskritis\",\"Panevėžio apskritis\",\"Šiaulių apskritis\",\"Tauragės apskritis\",\"Telšių apskritis\",\"Utenos apskritis\",\"Vilniaus apskritis\"],\"LU\":[\"Capellen\",\"Clervaux\",\"Diekirch (de, lb)\",\"Diekirch\",\"Echternach\",\"Esch-sur-Alzette\",\"Grevenmacher (de, lb)\",\"Grevenmacher\",\"Luxembourg\",\"Mersch\",\"Redange\",\"Remich\",\"Vianden\",\"Wiltz\"],\"LV\":[\"Aizkraukles novads\",\"Alūksnes novads\",\"Ādažu novads\",\"Balvu novads\",\"Bauskas novads\",\"Cēsu novads\",\"Dobeles novads\",\"Gulbenes novads\",\"Jelgavas novads\",\"Jēkabpils novads\",\"Krāslavas novads\",\"Kuldīgas novads\",\"Ķekavas novads\",\"Limbažu novads\",\"Līvānu novads\",\"Ludzas novads\",\"Madonas novads\",\"Mārupes novads\",\"Ogres novads\",\"Olaines novads\",\"Preiļu novads\",\"Rēzeknes novads\",\"Ropažu novads\",\"Salaspils novads\",\"Saldus novads\",\"Saulkrastu novads\",\"Siguldas novads\",\"Smiltenes novads\",\"Talsu novads\",\"Tukuma novads\",\"Valkas novads\",\"Varakļānu novads\",\"Ventspils novads\",\"Augšdaugavas novads\",\"Dienvidkurzemes Novads\",\"Valmieras Novads\",\"Daugavpils\",\"Jelgava\",\"Jūrmala\",\"Liepāja\",\"Rēzekne\",\"Rīga\",\"Ventspils\"],\"LY\":[\"Banghāzī\",\"Al Buţnān\",\"Darnah\",\"Ghāt\",\"Al Jabal al Akhḑar\",\"Al Jabal al Gharbī\",\"Al Jafārah\",\"Al Jufrah\",\"Al Kufrah\",\"Al Marqab\",\"Mişrātah\",\"Al Marj\",\"Murzuq\",\"Nālūt\",\"An Nuqāţ al Khams\",\"Sabhā\",\"Surt\",\"Ţarābulus\",\"Al Wāḩāt\",\"Wādī al Ḩayāt\",\"Wādī ash Shāţi’\",\"Az Zāwiyah\"],\"MA\":[\"Tanger-Tétouan-Al Hoceïma\",\"L'Oriental\",\"Fès-Meknès\",\"Rabat-Salé-Kénitra\",\"Béni Mellal-Khénifra\",\"Casablanca-Settat\",\"Marrakech-Safi\",\"Drâa-Tafilalet\",\"Souss-Massa\",\"Guelmim-Oued Noun (EH-partial)\",\"Laâyoune-Sakia El Hamra (EH-partial)\",\"Dakhla-Oued Ed-Dahab (EH)\",\"Agadir-Ida-Ou-Tanane\",\"Aousserd (EH)\",\"Assa-Zag (EH-partial)\",\"Azilal\",\"Béni Mellal\",\"Berkane\",\"Benslimane\",\"Boujdour (EH)\",\"Boulemane\",\"Berrechid\",\"Casablanca\",\"Chefchaouen\",\"Chichaoua\",\"Chtouka-Ait Baha\",\"Driouch\",\"Errachidia\",\"Essaouira\",\"Es-Semara (EH-partial)\",\"Fahs-Anjra\",\"Fès\",\"Figuig\",\"Fquih Ben Salah\",\"Guelmim\",\"Guercif\",\"El Hajeb\",\"Al Haouz\",\"Al Hoceïma\",\"Ifrane\",\"Inezgane-Ait Melloul\",\"El Jadida\",\"Jerada\",\"Kénitra\",\"El Kelâa des Sraghna\",\"Khémisset\",\"Khénifra\",\"Khouribga\",\"Laâyoune (EH)\",\"Larache\",\"Marrakech\",\"M’diq-Fnideq\",\"Médiouna\",\"Meknès\",\"Midelt\",\"Mohammadia\",\"Moulay Yacoub\",\"Nador\",\"Nouaceur\",\"Ouarzazate\",\"Oued Ed-Dahab (EH)\",\"Oujda-Angad\",\"Ouezzane\",\"Rabat\",\"Rehamna\",\"Safi\",\"Salé\",\"Sefrou\",\"Settat\",\"Sidi Bennour\",\"Sidi Ifni\",\"Sidi Kacem\",\"Sidi Slimane\",\"Skhirate-Témara\",\"Tarfaya (EH-partial)\",\"Taourirt\",\"Taounate\",\"Taroudannt\",\"Tata\",\"Taza\",\"Tétouan\",\"Tinghir\",\"Tiznit\",\"Tanger-Assilah\",\"Tan-Tan (EH-partial)\",\"Youssoufia\",\"Zagora\"],\"MC\":[\"La Colle\",\"La Condamine\",\"Fontvieille\",\"La Gare\",\"Jardin Exotique\",\"Larvotto\",\"Malbousquet\",\"Monte-Carlo\",\"Moneghetti\",\"Monaco-Ville\",\"Moulins\",\"Port-Hercule\",\"Sainte-Dévote\",\"La Source\",\"Spélugues\",\"Saint-Roman\",\"Vallon de la Rousse\"],\"MD\":[\"Anenii Noi\",\"Bălți\",\"Bender\",\"Briceni\",\"Basarabeasca\",\"Cahul\",\"Călărași\",\"Cimișlia\",\"Criuleni\",\"Căușeni\",\"Cantemir\",\"Chișinău\",\"Dondușeni\",\"Drochia\",\"Dubăsari\",\"Edineț\",\"Fălești\",\"Florești\",\"Găgăuzia, Unitatea teritorială autonomă (UTAG)\",\"Glodeni\",\"Hîncești\",\"Ialoveni\",\"Leova\",\"Nisporeni\",\"Ocnița\",\"Orhei\",\"Rezina\",\"Rîșcani\",\"Șoldănești\",\"Sîngerei\",\"Stînga Nistrului, unitatea teritorială din\",\"Soroca\",\"Strășeni\",\"Ștefan Vodă\",\"Taraclia\",\"Telenești\",\"Ungheni\"],\"ME\":[\"Andrijevica\",\"Bar\",\"Berane\",\"Bijelo Polje\",\"Budva\",\"Cetinje\",\"Danilovgrad\",\"Herceg-Novi\",\"Kolašin\",\"Kotor\",\"Mojkovac\",\"Nikšić\",\"Plav\",\"Pljevlja\",\"Plužine\",\"Podgorica\",\"Rožaje\",\"Šavnik\",\"Tivat\",\"Ulcinj\",\"Žabljak\",\"Gusinje\",\"Petnjica\",\"Tuzi\",\"Zeta\"],\"MF\":[],\"MG\":[\"Toamasina\",\"Antsiranana\",\"Fianarantsoa\",\"Mahajanga\",\"Antananarivo\",\"Toliara\"],\"MH\":[\"Ailuk\",\"Ailinglaplap\",\"Arno\",\"Aur\",\"Ebon\",\"Enewetak & Ujelang\",\"Jabat\",\"Jaluit\",\"Bikini & Kili\",\"Kwajalein\",\"Ralik chain\",\"Lae\",\"Lib\",\"Likiep\",\"Majuro\",\"Maloelap\",\"Mejit\",\"Mili\",\"Namdrik\",\"Namu\",\"Rongelap\",\"Ratak chain\",\"Ujae\",\"Utrik\",\"Wotho\",\"Wotje\"],\"MK\":[\"Veles\",\"Gradsko\",\"Demir Kapija\",\"Kavadarci\",\"Lozovo\",\"Negotino\",\"Rosoman\",\"Sveti Nikole\",\"Čaška\",\"Berovo\",\"Vinica\",\"Delčevo\",\"Zrnovci\",\"Karbinci\",\"Kočani\",\"Makedonska Kamenica\",\"Pehčevo\",\"Probištip\",\"Češinovo-Obleševo\",\"Štip\",\"Vevčani\",\"Debar\",\"Debrca\",\"Kičevo\",\"Makedonski Brod\",\"Ohrid\",\"Plasnica\",\"Struga\",\"Centar Župa\",\"Bogdanci\",\"Bosilovo\",\"Valandovo\",\"Vasilevo\",\"Gevgelija\",\"Dojran\",\"Konče\",\"Novo Selo\",\"Radoviš\",\"Strumica\",\"Bitola\",\"Demir Hisar\",\"Dolneni\",\"Krivogaštani\",\"Kruševo\",\"Mogila\",\"Novaci\",\"Prilep\",\"Resen\",\"Bogovinje\",\"Brvenica\",\"Vrapčište\",\"Gostivar\",\"Želino\",\"Jegunovce\",\"Mavrovo i Rostuše\",\"Tearce\",\"Tetovo\",\"Kratovo\",\"Kriva Palanka\",\"Kumanovo\",\"Lipkovo\",\"Rankovce\",\"Staro Nagoričane\",\"Aerodrom\",\"Aračinovo\",\"Butel\",\"Gazi Baba\",\"Gjorče Petrov\",\"Zelenikovo\",\"Ilinden\",\"Karpoš\",\"Kisela Voda\",\"Petrovec\",\"Saraj\",\"Sopište\",\"Studeničani\",\"Centar\",\"Čair\",\"Čučer-Sandevo\",\"Šuto Orizari\"],\"ML\":[\"Kayes\",\"Taoudénit\",\"Koulikoro\",\"Sikasso\",\"Ségou\",\"Mopti\",\"Tombouctou\",\"Gao\",\"Kidal\",\"Ménaka\",\"Bamako\"],\"MM\":[\"Sagaing\",\"Bago\",\"Magway\",\"Mandalay\",\"Tanintharyi\",\"Yangon\",\"Ayeyarwady\",\"Kachin\",\"Kayah\",\"Kayin\",\"Chin\",\"Mon\",\"Rakhine\",\"Shan\",\"Nay Pyi Taw\"],\"MN\":[\"Orhon\",\"Darhan uul\",\"Hentiy\",\"Hövsgöl\",\"Hovd\",\"Uvs\",\"Töv\",\"Selenge\",\"Sühbaatar\",\"Ömnögovĭ\",\"Övörhangay\",\"Dzavhan\",\"Dundgovĭ\",\"Dornod\",\"Dornogovĭ\",\"Govĭ-Sümber\",\"Govĭ-Altay\",\"Bulgan\",\"Bayanhongor\",\"Bayan-Ölgiy\",\"Arhangay\",\"Ulaanbaatar\"],\"MO\":[],\"MP\":[],\"MQ\":[],\"MR\":[\"Hodh ech Chargui\",\"Hodh el Gharbi\",\"Assaba\",\"Gorgol\",\"Brakna\",\"Trarza\",\"Adrar\",\"Dakhlet Nouâdhibou\",\"Tagant\",\"Guidimaka\",\"Tiris Zemmour\",\"Inchiri\",\"Nuwākshūţ al Gharbīyah\",\"Nuwākshūţ ash Shamālīyah\",\"Nuwākshūţ al Janūbīyah\"],\"MS\":[],\"MT\":[\"Attard\",\"Balzan\",\"Birgu\",\"Birkirkara\",\"Birżebbuġa\",\"Bormla\",\"Dingli\",\"Fgura\",\"Floriana\",\"Fontana\",\"Gudja\",\"Gżira\",\"Għajnsielem\",\"Għarb\",\"Għargħur\",\"Għasri\",\"Għaxaq\",\"Ħamrun\",\"Iklin\",\"Isla\",\"Kalkara\",\"Kerċem\",\"Kirkop\",\"Lija\",\"Luqa\",\"Marsa\",\"Marsaskala\",\"Marsaxlokk\",\"Mdina\",\"Mellieħa\",\"Mġarr\",\"Mosta\",\"Mqabba\",\"Msida\",\"Mtarfa\",\"Munxar\",\"Nadur\",\"Naxxar\",\"Paola\",\"Pembroke\",\"Pietà\",\"Qala\",\"Qormi\",\"Qrendi\",\"Rabat Għawdex\",\"Rabat Malta\",\"Safi\",\"San Ġiljan\",\"San Ġwann\",\"San Lawrenz\",\"San Pawl il-Baħar\",\"Sannat\",\"Santa Luċija\",\"Santa Venera\",\"Siġġiewi\",\"Sliema\",\"Swieqi\",\"Ta' Xbiex\",\"Tarxien\",\"Valletta\",\"Xagħra\",\"Xewkija\",\"Xgħajra\",\"Żabbar\",\"Żebbuġ Għawdex\",\"Żebbuġ Malta\",\"Żejtun\",\"Żurrieq\"],\"MU\":[\"Agalega Islands\",\"Black River\",\"Cargados Carajos Shoals\",\"Flacq\",\"Grand Port\",\"Moka\",\"Pamplemousses\",\"Port Louis\",\"Plaines Wilhems\",\"Rodrigues Island\",\"Rivière du Rempart\",\"Savanne\"],\"MV\":[\"Ariatholhu Dhekunuburi\",\"Addu\",\"Ariatholhu Uthuruburi\",\"Faadhippolhu\",\"Felidheatholhu\",\"Hahdhunmathi\",\"Thiladhunmathee Uthuruburi\",\"Kolhumadulu\",\"Mulakatholhu\",\"Maalhosmadulu Uthuruburi\",\"Nilandheatholhu Uthuruburi\",\"Nilandheatholhu Dhekunuburi\",\"Maalhosmadulu Dhekunuburi\",\"Thiladhunmathee Dhekunuburi\",\"Miladhunmadulu Uthuruburi\",\"Miladhunmadulu Dhekunuburi\",\"Maaleatholhu\",\"Huvadhuatholhu Uthuruburi\",\"Huvadhuatholhu Dhekunuburi\",\"Fuvammulah\",\"Maale\"],\"MW\":[\"Balaka\",\"Blantyre\",\"Chapakati\",\"Chikwawa\",\"Chiradzulu\",\"Chitipa\",\"Dedza\",\"Dowa\",\"Karonga\",\"Kasungu\",\"Lilongwe\",\"Likoma\",\"Mchinji\",\"Mangochi\",\"Machinga\",\"Mulanje\",\"Mwanza\",\"Mzimba\",\"Chakumpoto\",\"Nkhata Bay\",\"Neno\",\"Ntchisi\",\"Nkhotakota\",\"Nsanje\",\"Ntcheu\",\"Phalombe\",\"Rumphi\",\"Chakumwera\",\"Salima\",\"Thyolo\",\"Zomba\"],\"MX\":[\"Aguascalientes\",\"Baja California\",\"Baja California Sur\",\"Campeche\",\"Chihuahua\",\"Chiapas\",\"Ciudad de México\",\"Coahuila de Zaragoza\",\"Colima\",\"Durango\",\"Guerrero\",\"Guanajuato\",\"Hidalgo\",\"Jalisco\",\"México\",\"Michoacán de Ocampo\",\"Morelos\",\"Nayarit\",\"Nuevo León\",\"Oaxaca\",\"Puebla\",\"Querétaro\",\"Quintana Roo\",\"Sinaloa\",\"San Luis Potosí\",\"Sonora\",\"Tabasco\",\"Tamaulipas\",\"Tlaxcala\",\"Veracruz de Ignacio de la Llave\",\"Yucatán\",\"Zacatecas\"],\"MY\":[\"Johor\",\"Kedah\",\"Kelantan\",\"Melaka\",\"Negeri Sembilan\",\"Pahang\",\"Pulau Pinang\",\"Perak\",\"Perlis\",\"Selangor\",\"Terengganu\",\"Sabah\",\"Sarawak\",\"Wilayah Persekutuan Kuala Lumpur\",\"Wilayah Persekutuan Labuan\",\"Wilayah Persekutuan Putrajaya\"],\"MZ\":[\"Niassa\",\"Manica\",\"Gaza\",\"Inhambane\",\"Maputo\",\"Nampula\",\"Cabo Delgado\",\"Zambézia\",\"Sofala\",\"Tete\"],\"NA\":[\"Zambezi\",\"Erongo\",\"Hardap\",\"//Karas\",\"Kavango East\",\"Khomas\",\"Kunene\",\"Kavango West\",\"Otjozondjupa\",\"Omaheke\",\"Oshana\",\"Omusati\",\"Oshikoto\",\"Ohangwena\"],\"NC\":[],\"NE\":[\"Agadez\",\"Diffa\",\"Dosso\",\"Maradi\",\"Tahoua\",\"Tillabéri\",\"Zinder\",\"Niamey\"],\"NF\":[],\"NG\":[\"Abia\",\"Adamawa\",\"Akwa Ibom\",\"Anambra\",\"Bauchi\",\"Benue\",\"Borno\",\"Bayelsa\",\"Cross River\",\"Delta\",\"Ebonyi\",\"Edo\",\"Ekiti\",\"Enugu\",\"Abuja Federal Capital Territory\",\"Gombe\",\"Imo\",\"Jigawa\",\"Kaduna\",\"Kebbi\",\"Kano\",\"Kogi\",\"Katsina\",\"Kwara\",\"Lagos\",\"Nasarawa\",\"Niger\",\"Ogun\",\"Ondo\",\"Osun\",\"Oyo\",\"Plateau\",\"Rivers\",\"Sokoto\",\"Taraba\",\"Yobe\",\"Zamfara\"],\"NI\":[\"Costa Caribe Norte\",\"Costa Caribe Sur\",\"Boaco\",\"Carazo\",\"Chinandega\",\"Chontales\",\"Estelí\",\"Granada\",\"Jinotega\",\"León\",\"Madriz\",\"Managua\",\"Masaya\",\"Matagalpa\",\"Nueva Segovia\",\"Rivas\",\"Río San Juan\"],\"NL\":[\"Aruba\",\"Bonaire\",\"Saba\",\"Sint Eustatius\",\"Curaçao\",\"Drenthe\",\"Flevoland\",\"Fryslân\",\"Gelderland\",\"Groningen\",\"Limburg\",\"Noord-Brabant\",\"Noord-Holland\",\"Overijssel\",\"Sint Maarten\",\"Utrecht\",\"Zeeland\",\"Zuid-Holland\"],\"NO\":[\"Oslo\",\"Rogaland\",\"Møre og Romsdal\",\"Nordland\",\"Svalbard\",\"Jan Mayen\",\"Viken\",\"Innlandet\",\"Vestfold og Telemark\",\"Agder\",\"Vestland\",\"Trøndelag\",\"Troms og Finnmark\"],\"NP\":[\"Koshī\",\"Madhesh\",\"Bāgmatī\",\"Gaṇḍakī\",\"Lumbinī\",\"Karṇālī\",\"Sudūrpashchim\"],\"NR\":[\"Aiwo\",\"Anabar\",\"Anetan\",\"Anibare\",\"Baitsi\",\"Boe\",\"Buada\",\"Denigomodu\",\"Ewa\",\"Ijuw\",\"Meneng\",\"Nibok\",\"Uaboe\",\"Yaren\"],\"NU\":[],\"NZ\":[\"Auckland\",\"Bay of Plenty\",\"Canterbury\",\"Chatham Islands Territory\",\"Gisborne\",\"Hawke's Bay\",\"Marlborough\",\"Manawatū-Whanganui\",\"Nelson\",\"Northland\",\"Otago\",\"Southland\",\"Tasman\",\"Taranaki\",\"Greater Wellington\",\"Waikato\",\"West Coast\"],\"OM\":[\"Janūb al Bāţinah\",\"Shamāl al Bāţinah\",\"Al Buraymī\",\"Ad Dākhilīyah\",\"Masqaţ\",\"Musandam\",\"Janūb ash Sharqīyah\",\"Shamāl ash Sharqīyah\",\"Al Wusţá\",\"Az̧ Z̧āhirah\",\"Z̧ufār\"],\"PA\":[\"Bocas del Toro\",\"Panamá Oeste\",\"Coclé\",\"Colón\",\"Chiriquí\",\"Darién\",\"Herrera\",\"Los Santos\",\"Panamá\",\"Veraguas\",\"Emberá\",\"Guna Yala\",\"Ngäbe-Buglé\",\"Naso Tjër Di\"],\"PE\":[\"Amazonas\",\"Ancash\",\"Apurímac\",\"Arequipa\",\"Ayacucho\",\"Cajamarca\",\"El Callao\",\"Cusco\",\"Huánuco\",\"Huancavelica\",\"Ica\",\"Junín\",\"La Libertad\",\"Lambayeque\",\"Lima\",\"Municipalidad Metropolitana de Lima\",\"Loreto\",\"Madre de Dios\",\"Moquegua\",\"Pasco\",\"Piura\",\"Puno\",\"San Martín\",\"Tacna\",\"Tumbes\",\"Ucayali\"],\"PF\":[],\"PG\":[\"Chimbu\",\"Central\",\"East New Britain\",\"Eastern Highlands\",\"Enga\",\"East Sepik\",\"Gulf\",\"Hela\",\"Jiwaka\",\"Milne Bay\",\"Morobe\",\"Madang\",\"Manus\",\"National Capital District (Port Moresby)\",\"New Ireland\",\"Northern\",\"Bougainville\",\"West Sepik\",\"Southern Highlands\",\"West New Britain\",\"Western Highlands\",\"Western\"],\"PH\":[\"National Capital Region\",\"Ilocos\",\"Cagayan Valley\",\"Central Luzon\",\"Bicol\",\"Western Visayas\",\"Central Visayas\",\"Eastern Visayas\",\"Zamboanga Peninsula\",\"Northern Mindanao\",\"Davao\",\"Soccsksargen\",\"Caraga\",\"Autonomous Region in Muslim Mindanao\",\"Cordillera Administrative Region\",\"Calabarzon\",\"Mimaropa\",\"Abra\",\"Agusan del Norte\",\"Agusan del Sur\",\"Aklan\",\"Albay\",\"Antique\",\"Apayao\",\"Aurora\",\"Bataan\",\"Basilan\",\"Benguet\",\"Biliran\",\"Bohol\",\"Batangas\",\"Batanes\",\"Bukidnon\",\"Bulacan\",\"Cagayan\",\"Camiguin\",\"Camarines Norte\",\"Capiz\",\"Camarines Sur\",\"Catanduanes\",\"Cavite\",\"Cebu\",\"Davao de Oro\",\"Davao Oriental\",\"Davao del Sur\",\"Davao del Norte\",\"Dinagat Islands\",\"Davao Occidental\",\"Eastern Samar\",\"Guimaras\",\"Ifugao\",\"Iloilo\",\"Ilocos Norte\",\"Ilocos Sur\",\"Isabela\",\"Kalinga\",\"Laguna\",\"Lanao del Norte\",\"Lanao del Sur\",\"Leyte\",\"La Union\",\"Marinduque\",\"Masbate\",\"Mindoro Occidental\",\"Mindoro Oriental\",\"Maguindanao del Norte\",\"Maguindanao del Sur\",\"Mountain Province\",\"Misamis Occidental\",\"Misamis Oriental\",\"Cotabato\",\"Negros Occidental\",\"Negros Oriental\",\"Northern Samar\",\"Nueva Ecija\",\"Nueva Vizcaya\",\"Pampanga\",\"Pangasinan\",\"Palawan\",\"Quezon\",\"Quirino\",\"Rizal\",\"Romblon\",\"Sarangani\",\"South Cotabato\",\"Siquijor\",\"Southern Leyte\",\"Sulu\",\"Sorsogon\",\"Sultan Kudarat\",\"Surigao del Norte\",\"Surigao del Sur\",\"Tarlac\",\"Tawi-Tawi\",\"Samar\",\"Zamboanga del Norte\",\"Zamboanga del Sur\",\"Zambales\",\"Zamboanga Sibugay\"],\"PK\":[\"Balōchistān\",\"Gilgit-Baltistān\",\"Islāmābād\",\"Āzād Jammūñ o Kashmīr\",\"Khaībar Pakhtūnkhwā\",\"Panjāb\",\"Sindh\",\"Federally Administered Tribal Areas\"],\"PL\":[\"Dolnośląskie\",\"Kujawsko-Pomorskie\",\"Lubelskie\",\"Lubuskie\",\"Łódzkie\",\"Małopolskie\",\"Mazowieckie\",\"Opolskie\",\"Podkarpackie\",\"Podlaskie\",\"Pomorskie\",\"Śląskie\",\"Świętokrzyskie\",\"Warmińsko-Mazurskie\",\"Wielkopolskie\",\"Zachodniopomorskie\"],\"PM\":[],\"PN\":[],\"PR\":[],\"PS\":[\"Bayt Laḩm\",\"Dayr al Balaḩ\",\"Ghazzah\",\"Al Khalīl\",\"Al Quds\",\"Janīn\",\"Arīḩā wal Aghwār\",\"Khān Yūnis\",\"Nāblus\",\"Shamāl Ghazzah\",\"Qalqīlyah\",\"Rām Allāh wal Bīrah\",\"Rafaḩ\",\"Salfīt\",\"Ţūbās\",\"Ţūlkarm\"],\"PT\":[\"Aveiro\",\"Beja\",\"Braga\",\"Bragança\",\"Castelo Branco\",\"Coimbra\",\"Évora\",\"Faro\",\"Guarda\",\"Leiria\",\"Lisboa\",\"Portalegre\",\"Porto\",\"Santarém\",\"Setúbal\",\"Viana do Castelo\",\"Vila Real\",\"Viseu\",\"Região Autónoma dos Açores\",\"Região Autónoma da Madeira\"],\"PW\":[\"Aimeliik\",\"Airai\",\"Angaur\",\"Hatohobei\",\"Kayangel\",\"Koror\",\"Melekeok\",\"Ngaraard\",\"Ngarchelong\",\"Ngardmau\",\"Ngatpang\",\"Ngchesar\",\"Ngeremlengui\",\"Ngiwal\",\"Peleliu\",\"Sonsorol\"],\"PY\":[\"Concepción\",\"Alto Paraná\",\"Central\",\"Ñeembucú\",\"Amambay\",\"Canindeyú\",\"Presidente Hayes\",\"Alto Paraguay\",\"Boquerón\",\"San Pedro\",\"Cordillera\",\"Guairá\",\"Caaguazú\",\"Caazapá\",\"Itapúa\",\"Misiones\",\"Paraguarí\",\"Asunción\"],\"QA\":[\"Ad Dawḩah\",\"Al Khawr wa adh Dhakhīrah\",\"Ash Shamāl\",\"Ar Rayyān\",\"Ash Shīḩānīyah\",\"Umm Şalāl\",\"Al Wakrah\",\"Az̧ Z̧a‘āyin\"],\"RE\":[],\"RO\":[\"Alba\",\"Argeș\",\"Arad\",\"București\",\"Bacău\",\"Bihor\",\"Bistrița-Năsăud\",\"Brăila\",\"Botoșani\",\"Brașov\",\"Buzău\",\"Cluj\",\"Călărași\",\"Caraș-Severin\",\"Constanța\",\"Covasna\",\"Dâmbovița\",\"Dolj\",\"Gorj\",\"Galați\",\"Giurgiu\",\"Hunedoara\",\"Harghita\",\"Ilfov\",\"Ialomița\",\"Iași\",\"Mehedinți\",\"Maramureș\",\"Mureș\",\"Neamț\",\"Olt\",\"Prahova\",\"Sibiu\",\"Sălaj\",\"Satu Mare\",\"Suceava\",\"Tulcea\",\"Timiș\",\"Teleorman\",\"Vâlcea\",\"Vrancea\",\"Vaslui\"],\"RS\":[\"Beograd\",\"Severnobački okrug\",\"Srednjebanatski okrug\",\"Severnobanatski okrug\",\"Južnobanatski okrug\",\"Zapadnobački okrug\",\"Južnobački okrug\",\"Sremski okrug\",\"Mačvanski okrug\",\"Kolubarski okrug\",\"Podunavski okrug\",\"Braničevski okrug\",\"Šumadijski okrug\",\"Pomoravski okrug\",\"Borski okrug\",\"Zaječarski okrug\",\"Zlatiborski okrug\",\"Moravički okrug\",\"Raški okrug\",\"Rasinski okrug\",\"Nišavski okrug\",\"Toplički okrug\",\"Pirotski okrug\",\"Jablanički okrug\",\"Pčinjski okrug\",\"Kosovski okrug\",\"Pećki okrug\",\"Prizrenski okrug\",\"Kosovsko-Mitrovački okrug\",\"Kosovsko-Pomoravski okrug\",\"Kosovo-Metohija\",\"Vojvodina\"],\"RU\":[\"Adygeya, Respublika\",\"Altay, Respublika\",\"Altayskiy kray\",\"Amurskaya oblast'\",\"Arkhangel'skaya oblast'\",\"Astrakhanskaya oblast'\",\"Bashkortostan, Respublika\",\"Belgorodskaya oblast'\",\"Bryanskaya oblast'\",\"Buryatiya, Respublika\",\"Chechenskaya Respublika\",\"Chelyabinskaya oblast'\",\"Chukotskiy avtonomnyy okrug\",\"Chuvashskaya Respublika\",\"Dagestan, Respublika\",\"Ingushetiya, Respublika\",\"Irkutskaya oblast'\",\"Ivanovskaya oblast'\",\"Kamchatskiy kray\",\"Kabardino-\",\"Karachayevo-Cherkesskaya\",\"Krasnodarskiy kray\",\"Kemerovskaya oblast'\",\"Kaliningradskaya oblast'\",\"Kurganskaya oblast'\",\"Khabarovskiy kray\",\"Khanty-\",\"Kirovskaya oblast'\",\"Khakasiya, Respublika\",\"Kalmykiya, Respublika\",\"Kaluzhskaya oblast'\",\"Komi, Respublika\",\"Kostromskaya oblast'\",\"Kareliya, Respublika\",\"Kurskaya oblast'\",\"Krasnoyarskiy kray\",\"Leningradskaya\",\"Lipetskaya oblast'\",\"Magadanskaya oblast'\",\"Mariy El, Respublika\",\"Mordoviya, Respublika\",\"Moskovskaya oblast'\",\"Moskva\",\"Murmanskaya oblast'\",\"Nenetskiy\",\"Novgorodskaya oblast'\",\"Nizhegorodskaya oblast'\",\"Novosibirskaya\",\"Omskaya oblast'\",\"Orenburgskaya oblast'\",\"Orlovskaya oblast'\",\"Permskiy kray\",\"Penzenskaya oblast'\",\"Primorskiy kray\",\"Pskovskaya oblast'\",\"Rostovskaya oblast'\",\"Ryazanskaya oblast'\",\"Saha, Respublika\",\"Sakhalinskaya oblast'\",\"Samarskaya oblast'\",\"Saratovskaya oblast'\",\"Severnaya Osetiya, Respublika\",\"Smolenskaya oblast'\",\"Sankt-Peterburg\",\"Stavropol'skiy kray\",\"Sverdlovskaya oblast'\",\"Tatarstan, Respublika\",\"Tambovskaya oblast'\",\"Tomskaya oblast'\",\"Tul'skaya oblast'\",\"Tverskaya oblast'\",\"Tyva, Respublika\",\"Tyumenskaya oblast'\",\"Udmurtskaya Respublika\",\"Ul'yanovskaya oblast'\",\"Volgogradskaya\",\"Vladimirskaya\",\"Vologodskaya oblast'\",\"Voronezhskaya oblast'\",\"Yamalo-\",\"Yaroslavskaya oblast'\",\"Yevreyskaya avtonomnaya oblast'\",\"Zabaykal'skiy kray\"],\"RW\":[\"City of Kigali\",\"Eastern\",\"Northern\",\"Western\",\"Southern\"],\"SA\":[\"Ar Riyāḑ\",\"Makkah al Mukarramah\",\"Al Madīnah al Munawwarah\",\"Ash Sharqīyah\",\"Al Qaşīm\",\"Ḩā'il\",\"Tabūk\",\"Al Ḩudūd ash Shamālīyah\",\"Jāzān\",\"Najrān\",\"Al Bāḩah\",\"Al Jawf\",\"'Asīr\"],\"SB\":[\"Central\",\"Choiseul\",\"Capital Territory (Honiara)\",\"Guadalcanal\",\"Isabel\",\"Makira-Ulawa\",\"Malaita\",\"Rennell and Bellona\",\"Temotu\",\"Western\"],\"SC\":[\"Anse aux Pins\",\"Anse Boileau\",\"Anse Etoile\",\"Au Cap\",\"Anse Royale\",\"Baie Lazare\",\"Baie Sainte Anne\",\"Beau Vallon\",\"Bel Air\",\"Bel Ombre\",\"Cascade\",\"Glacis\",\"Grand Anse Mahe\",\"Grand Anse Praslin\",\"La Digue\",\"English River\",\"Mont Buxton\",\"Mont Fleuri\",\"Plaisance\",\"Pointe Larue\",\"Port Glaud\",\"Saint Louis\",\"Takamaka\",\"Les Mamelles\",\"Roche Caiman\",\"Ile Perseverance I\",\"Ile Perseverance II\"],\"SD\":[\"Wasaţ Dārfūr\",\"Sharq Dārfūr\",\"Shamāl Dārfūr\",\"Janūb Dārfūr\",\"Gharb Dārfūr\",\"Al Qaḑārif\",\"Gharb Kurdufān\",\"Al Jazīrah\",\"Kassalā\",\"Al Kharţūm\",\"Shamāl Kurdufān\",\"Janūb Kurdufān\",\"An Nīl al Azraq\",\"Ash Shamālīyah\",\"Nahr an Nīl\",\"An Nīl al Abyaḑ\",\"Al Baḩr al Aḩmar\",\"Sinnār\"],\"SE\":[\"Stockholms län\",\"Västerbottens län\",\"Norrbottens län\",\"Uppsala län\",\"Södermanlands län\",\"Östergötlands län\",\"Jönköpings län\",\"Kronobergs län\",\"Kalmar län\",\"Gotlands län\",\"Blekinge län\",\"Skåne län\",\"Hallands län\",\"Västra Götalands län\",\"Värmlands län\",\"Örebro län\",\"Västmanlands län\",\"Dalarnas län\",\"Gävleborgs län\",\"Västernorrlands län\",\"Jämtlands län\"],\"SG\":[\"Central Singapore\",\"North East\",\"North West\",\"South East\",\"South West\"],\"SH\":[\"Ascension\",\"Saint Helena\",\"Tristan da Cunha\"],\"SI\":[\"Ajdovščina\",\"Beltinci\",\"Bled\",\"Bohinj\",\"Borovnica\",\"Bovec\",\"Brda\",\"Brezovica\",\"Brežice\",\"Tišina\",\"Celje\",\"Cerklje na Gorenjskem\",\"Cerknica\",\"Cerkno\",\"Črenšovci\",\"Črna na Koroškem\",\"Črnomelj\",\"Destrnik\",\"Divača\",\"Dobrepolje\",\"Dobrova-Polhov Gradec\",\"Dol pri Ljubljani\",\"Domžale\",\"Dornava\",\"Dravograd\",\"Duplek\",\"Gorenja vas-Poljane\",\"Gorišnica\",\"Gornja Radgona\",\"Gornji Grad\",\"Gornji Petrovci\",\"Grosuplje\",\"Šalovci\",\"Hrastnik\",\"Hrpelje-Kozina\",\"Idrija\",\"Ig\",\"Ilirska Bistrica\",\"Ivančna Gorica\",\"Izola\",\"Jesenice\",\"Juršinci\",\"Kamnik\",\"Kanal ob Soči\",\"Kidričevo\",\"Kobarid\",\"Kobilje\",\"Kočevje\",\"Komen\",\"Koper\",\"Kozje\",\"Kranj\",\"Kranjska Gora\",\"Krško\",\"Kungota\",\"Kuzma\",\"Laško\",\"Lenart\",\"Lendava\",\"Litija\",\"Ljubljana\",\"Ljubno\",\"Ljutomer\",\"Logatec\",\"Loška dolina\",\"Loški Potok\",\"Luče\",\"Lukovica\",\"Majšperk\",\"Maribor\",\"Medvode\",\"Mengeš\",\"Metlika\",\"Mežica\",\"Miren-Kostanjevica\",\"Mislinja\",\"Moravče\",\"Moravske Toplice\",\"Mozirje\",\"Murska Sobota\",\"Muta\",\"Naklo\",\"Nazarje\",\"Nova Gorica\",\"Novo Mesto\",\"Odranci\",\"Ormož\",\"Osilnica\",\"Pesnica\",\"Piran\",\"Pivka\",\"Podčetrtek\",\"Podvelka\",\"Postojna\",\"Preddvor\",\"Ptuj\",\"Puconci\",\"Rače-Fram\",\"Radeče\",\"Radenci\",\"Radlje ob Dravi\",\"Radovljica\",\"Ravne na Koroškem\",\"Ribnica\",\"Rogašovci\",\"Rogaška Slatina\",\"Rogatec\",\"Ruše\",\"Semič\",\"Sevnica\",\"Sežana\",\"Slovenj Gradec\",\"Slovenska Bistrica\",\"Slovenske Konjice\",\"Starše\",\"Sveti Jurij ob Ščavnici\",\"Šenčur\",\"Šentilj\",\"Šentjernej\",\"Šentjur\",\"Škocjan\",\"Škofja Loka\",\"Škofljica\",\"Šmarje pri Jelšah\",\"Šmartno ob Paki\",\"Šoštanj\",\"Štore\",\"Tolmin\",\"Trbovlje\",\"Trebnje\",\"Tržič\",\"Turnišče\",\"Velenje\",\"Velike Lašče\",\"Videm\",\"Vipava\",\"Vitanje\",\"Vodice\",\"Vojnik\",\"Vrhnika\",\"Vuzenica\",\"Zagorje ob Savi\",\"Zavrč\",\"Zreče\",\"Železniki\",\"Žiri\",\"Benedikt\",\"Bistrica ob Sotli\",\"Bloke\",\"Braslovče\",\"Cankova\",\"Cerkvenjak\",\"Dobje\",\"Dobrna\",\"Dobrovnik\",\"Dolenjske Toplice\",\"Grad\",\"Hajdina\",\"Hoče-Slivnica\",\"Hodoš\",\"Horjul\",\"Jezersko\",\"Komenda\",\"Kostel\",\"Križevci\",\"Lovrenc na Pohorju\",\"Markovci\",\"Miklavž na Dravskem polju\",\"Mirna Peč\",\"Oplotnica\",\"Podlehnik\",\"Polzela\",\"Prebold\",\"Prevalje\",\"Razkrižje\",\"Ribnica na Pohorju\",\"Selnica ob Dravi\",\"Sodražica\",\"Solčava\",\"Sveta Ana\",\"Sveti Andraž v Slovenskih goricah\",\"Šempeter-Vrtojba\",\"Tabor\",\"Trnovska Vas\",\"Trzin\",\"Velika Polana\",\"Veržej\",\"Vransko\",\"Žalec\",\"Žetale\",\"Žirovnica\",\"Žužemberk\",\"Šmartno pri Litiji\",\"Apače\",\"Cirkulane\",\"Kostanjevica na Krki\",\"Makole\",\"Mokronog-Trebelno\",\"Poljčane\",\"Renče-Vogrsko\",\"Središče ob Dravi\",\"Straža\",\"Sveta Trojica v Slovenskih goricah\",\"Sveti Tomaž\",\"Šmarješke Toplice\",\"Gorje\",\"Log-Dragomer\",\"Rečica ob Savinji\",\"Sveti Jurij v Slovenskih goricah\",\"Šentrupert\",\"Mirna\",\"Ankaran\"],\"SJ\":[],\"SK\":[\"Banskobystrický kraj\",\"Bratislavský kraj\",\"Košický kraj\",\"Nitriansky kraj\",\"Prešovský kraj\",\"Trnavský kraj\",\"Trenčiansky kraj\",\"Žilinský kraj\"],\"SL\":[\"Eastern\",\"Northern\",\"North Western\",\"Southern\",\"Western Area (Freetown)\"],\"SM\":[\"Acquaviva\",\"Chiesanuova\",\"Domagnano\",\"Faetano\",\"Fiorentino\",\"Borgo Maggiore\",\"Città di San Marino\",\"Montegiardino\",\"Serravalle\"],\"SN\":[\"Diourbel\",\"Dakar\",\"Fatick\",\"Kaffrine\",\"Kolda\",\"Kédougou\",\"Kaolack\",\"Louga\",\"Matam\",\"Sédhiou\",\"Saint-Louis\",\"Tambacounda\",\"Thiès\",\"Ziguinchor\"],\"SO\":[\"Awdal\",\"Bakool\",\"Banaadir\",\"Bari\",\"Bay\",\"Galguduud\",\"Gedo\",\"Hiiraan\",\"Jubbada Dhexe\",\"Jubbada Hoose\",\"Mudug\",\"Nugaal\",\"Sanaag\",\"Shabeellaha Dhexe\",\"Shabeellaha Hoose\",\"Sool\",\"Togdheer\",\"Woqooyi Galbeed\"],\"SR\":[\"Brokopondo\",\"Commewijne\",\"Coronie\",\"Marowijne\",\"Nickerie\",\"Paramaribo\",\"Para\",\"Saramacca\",\"Sipaliwini\",\"Wanica\"],\"SS\":[\"Northern Bahr el Ghazal\",\"Western Bahr el Ghazal\",\"Central Equatoria\",\"Eastern Equatoria\",\"Western Equatoria\",\"Jonglei\",\"Lakes\",\"Upper Nile\",\"Unity\",\"Warrap\"],\"ST\":[\"Água Grande\",\"Cantagalo\",\"Caué\",\"Lembá\",\"Lobata\",\"Mé-Zóchi\",\"Príncipe\"],\"SV\":[\"Ahuachapán\",\"Cabañas\",\"Chalatenango\",\"Cuscatlán\",\"La Libertad\",\"Morazán\",\"La Paz\",\"Santa Ana\",\"San Miguel\",\"Sonsonate\",\"San Salvador\",\"San Vicente\",\"La Unión\",\"Usulután\"],\"SX\":[],\"SY\":[\"Dimashq\",\"Dar'ā\",\"Dayr az Zawr\",\"Al Ḩasakah\",\"Ḩimş\",\"Ḩalab\",\"Ḩamāh\",\"Idlib\",\"Al Lādhiqīyah\",\"Al Qunayţirah\",\"Ar Raqqah\",\"Rīf Dimashq\",\"As Suwaydā'\",\"Ţarţūs\"],\"SZ\":[\"Hhohho\",\"Lubombo\",\"Manzini\",\"Shiselweni\"],\"TC\":[],\"TD\":[\"Al Baţḩā’\",\"Baḩr al Ghazāl\",\"Būrkū\",\"Shārī Bāqirmī\",\"Inīdī ash Sharqī\",\"Inīdī al Gharbī\",\"Qīrā\",\"Ḩajjar Lamīs\",\"Kānim\",\"Al Buḩayrah\",\"Lūghūn al Gharbī\",\"Lūghūn ash Sharqī\",\"Māndūl\",\"Shārī al Awsaţ\",\"Māyū Kībbī ash Sharqī\",\"Māyū Kībbī al Gharbī\",\"Madīnat Injamīnā\",\"Waddāy\",\"Salāmāt\",\"Sīlā\",\"Tānjīlī\",\"Tibastī\",\"Wādī Fīrā’\"],\"TF\":[],\"TG\":[\"Centrale\",\"Kara\",\"Maritime (Région)\",\"Plateaux\",\"Savanes\"],\"TH\":[\"Krung Thep Maha Nakhon\",\"Samut Prakan\",\"Nonthaburi\",\"Pathum Thani\",\"Phra Nakhon Si Ayutthaya\",\"Ang Thong\",\"Lop Buri\",\"Sing Buri\",\"Chai Nat\",\"Saraburi\",\"Chon Buri\",\"Rayong\",\"Chanthaburi\",\"Trat\",\"Chachoengsao\",\"Prachin Buri\",\"Nakhon Nayok\",\"Sa Kaeo\",\"Nakhon Ratchasima\",\"Buri Ram\",\"Surin\",\"Si Sa Ket\",\"Ubon Ratchathani\",\"Yasothon\",\"Chaiyaphum\",\"Amnat Charoen\",\"Bueng Kan\",\"Nong Bua Lam Phu\",\"Khon Kaen\",\"Udon Thani\",\"Loei\",\"Nong Khai\",\"Maha Sarakham\",\"Roi Et\",\"Kalasin\",\"Sakon Nakhon\",\"Nakhon Phanom\",\"Mukdahan\",\"Chiang Mai\",\"Lamphun\",\"Lampang\",\"Uttaradit\",\"Phrae\",\"Nan\",\"Phayao\",\"Chiang Rai\",\"Mae Hong Son\",\"Nakhon Sawan\",\"Uthai Thani\",\"Kamphaeng Phet\",\"Tak\",\"Sukhothai\",\"Phitsanulok\",\"Phichit\",\"Phetchabun\",\"Ratchaburi\",\"Kanchanaburi\",\"Suphan Buri\",\"Nakhon Pathom\",\"Samut Sakhon\",\"Samut Songkhram\",\"Phetchaburi\",\"Prachuap Khiri Khan\",\"Nakhon Si Thammarat\",\"Krabi\",\"Phangnga\",\"Phuket\",\"Surat Thani\",\"Ranong\",\"Chumphon\",\"Songkhla\",\"Satun\",\"Trang\",\"Phatthalung\",\"Pattani\",\"Yala\",\"Narathiwat\",\"Phatthaya\"],\"TJ\":[\"Dushanbe\",\"Kŭhistoni Badakhshon\",\"Khatlon\",\"nohiyahoi tobei jumhurí\",\"Sughd\"],\"TK\":[],\"TL\":[\"Aileu\",\"Ainaro\",\"Baucau\",\"Bobonaro\",\"Cova Lima\",\"Díli\",\"Ermera\",\"Lautém\",\"Liquiça\",\"Manufahi\",\"Manatuto\",\"Oé-Cusse Ambeno\",\"Viqueque\"],\"TM\":[\"Ahal\",\"Balkan\",\"Daşoguz\",\"Lebap\",\"Mary\",\"Aşgabat\"],\"TN\":[\"Tunis\",\"L'Ariana\",\"Ben Arous\",\"La Manouba\",\"Nabeul\",\"Zaghouan\",\"Bizerte\",\"Béja\",\"Jendouba\",\"Le Kef\",\"Siliana\",\"Kairouan\",\"Kasserine\",\"Sidi Bouzid\",\"Sousse\",\"Monastir\",\"Mahdia\",\"Sfax\",\"Gafsa\",\"Tozeur\",\"Kébili\",\"Gabès\",\"Médenine\",\"Tataouine\"],\"TO\":[\"'Eua\",\"Ha'apai\",\"Niuas\",\"Tongatapu\",\"Vava'u\"],\"TR\":[\"Adana\",\"Adıyaman\",\"Afyonkarahisar\",\"Ağrı\",\"Amasya\",\"Ankara\",\"Antalya\",\"Artvin\",\"Aydın\",\"Balıkesir\",\"Bilecik\",\"Bingöl\",\"Bitlis\",\"Bolu\",\"Burdur\",\"Bursa\",\"Çanakkale\",\"Çankırı\",\"Çorum\",\"Denizli\",\"Diyarbakır\",\"Edirne\",\"Elazığ\",\"Erzincan\",\"Erzurum\",\"Eskişehir\",\"Gaziantep\",\"Giresun\",\"Gümüşhane\",\"Hakkâri\",\"Hatay\",\"Isparta\",\"Mersin\",\"İstanbul\",\"İzmir\",\"Kars\",\"Kastamonu\",\"Kayseri\",\"Kırklareli\",\"Kırşehir\",\"Kocaeli\",\"Konya\",\"Kütahya\",\"Malatya\",\"Manisa\",\"Kahramanmaraş\",\"Mardin\",\"Muğla\",\"Muş\",\"Nevşehir\",\"Niğde\",\"Ordu\",\"Rize\",\"Sakarya\",\"Samsun\",\"Siirt\",\"Sinop\",\"Sivas\",\"Tekirdağ\",\"Tokat\",\"Trabzon\",\"Tunceli\",\"Şanlıurfa\",\"Uşak\",\"Van\",\"Yozgat\",\"Zonguldak\",\"Aksaray\",\"Bayburt\",\"Karaman\",\"Kırıkkale\",\"Batman\",\"Şırnak\",\"Bartın\",\"Ardahan\",\"Iğdır\",\"Yalova\",\"Karabük\",\"Kilis\",\"Osmaniye\",\"Düzce\"],\"TT\":[\"Arima\",\"Chaguanas\",\"Couva-Tabaquite-Talparo\",\"Diego Martin\",\"Mayaro-Rio Claro\",\"Penal-Debe\",\"Port of Spain\",\"Princes Town\",\"Point Fortin\",\"San Fernando\",\"Sangre Grande\",\"Siparia\",\"San Juan-Laventille\",\"Tobago\",\"Tunapuna-Piarco\"],\"TV\":[\"Funafuti\",\"Niutao\",\"Nukufetau\",\"Nukulaelae\",\"Nanumea\",\"Nanumaga\",\"Nui\",\"Vaitupu\"],\"TW\":[\"Changhua\",\"Chiayi\",\"Hsinchu\",\"Hualien\",\"Yilan\",\"Keelung\",\"Kaohsiung\",\"Kinmen\",\"Lienchiang\",\"Miaoli\",\"Nantou\",\"New Taipei\",\"Penghu\",\"Pingtung\",\"Taoyuan\",\"Tainan\",\"Taipei\",\"Taitung\",\"Taichung\",\"Yunlin\"],\"TZ\":[\"Arusha\",\"Dar es Salaam\",\"Dodoma\",\"Iringa\",\"Kagera\",\"Kaskazini Pemba\",\"Kaskazini Unguja\",\"Kigoma\",\"Kilimanjaro\",\"Kusini Pemba\",\"Kusini Unguja\",\"Lindi\",\"Mara\",\"Mbeya\",\"Mjini Magharibi\",\"Morogoro\",\"Mtwara\",\"Mwanza\",\"Pwani\",\"Rukwa\",\"Ruvuma\",\"Shinyanga\",\"Singida\",\"Tabora\",\"Tanga\",\"Manyara\",\"Geita\",\"Katavi\",\"Njombe\",\"Simiyu\",\"Songwe\"],\"UA\":[\"Vinnytska oblast\",\"Volynska oblast\",\"Luhanska oblast\",\"Dnipropetrovska oblast\",\"Donetska oblast\",\"Zhytomyrska oblast\",\"Zakarpatska oblast\",\"Zaporizka oblast\",\"Ivano-Frankivska oblast\",\"Kyiv\",\"Kyivska oblast\",\"Kirovohradska oblast\",\"Sevastopol\",\"Avtonomna Respublika Krym\",\"Lvivska oblast\",\"Mykolaivska oblast\",\"Odeska oblast\",\"Poltavska oblast\",\"Rivnenska oblast\",\"Sumska oblast\",\"Ternopilska oblast\",\"Kharkivska oblast\",\"Khersonska oblast\",\"Khmelnytska oblast\",\"Cherkaska oblast\",\"Chernihivska oblast\",\"Chernivetska oblast\"],\"UG\":[\"Kalangala\",\"Kampala\",\"Kiboga\",\"Luwero\",\"Masaka\",\"Mpigi\",\"Mubende\",\"Mukono\",\"Nakasongola\",\"Rakai\",\"Sembabule\",\"Kayunga\",\"Wakiso\",\"Lyantonde\",\"Mityana\",\"Nakaseke\",\"Buikwe\",\"Bukomansibi\",\"Butambala\",\"Buvuma\",\"Gomba\",\"Kalungu\",\"Kyankwanzi\",\"Lwengo\",\"Kyotera\",\"Kasanda\",\"Bugiri\",\"Busia\",\"Iganga\",\"Jinja\",\"Kamuli\",\"Kapchorwa\",\"Katakwi\",\"Kumi\",\"Mbale\",\"Pallisa\",\"Soroti\",\"Tororo\",\"Kaberamaido\",\"Mayuge\",\"Sironko\",\"Amuria\",\"Budaka\",\"Bududa\",\"Bukedea\",\"Bukwo\",\"Butaleja\",\"Kaliro\",\"Manafwa\",\"Namutumba\",\"Bulambuli\",\"Buyende\",\"Kibuku\",\"Kween\",\"Luuka\",\"Namayingo\",\"Ngora\",\"Serere\",\"Butebo\",\"Namisindwa\",\"Bugweri\",\"Kapelebyong\",\"Kalaki\",\"Adjumani\",\"Apac\",\"Arua\",\"Gulu\",\"Kitgum\",\"Kotido\",\"Lira\",\"Moroto\",\"Moyo\",\"Nebbi\",\"Nakapiripirit\",\"Pader\",\"Yumbe\",\"Abim\",\"Amolatar\",\"Amuru\",\"Dokolo\",\"Kaabong\",\"Koboko\",\"Maracha\",\"Oyam\",\"Agago\",\"Alebtong\",\"Amudat\",\"Kole\",\"Lamwo\",\"Napak\",\"Nwoya\",\"Otuke\",\"Zombo\",\"Omoro\",\"Pakwach\",\"Kwania\",\"Nabilatuk\",\"Karenga\",\"Madi-Okollo\",\"Obongi\",\"Bundibugyo\",\"Bushenyi\",\"Hoima\",\"Kabale\",\"Kabarole\",\"Kasese\",\"Kibaale\",\"Kisoro\",\"Masindi\",\"Mbarara\",\"Ntungamo\",\"Rukungiri\",\"Kamwenge\",\"Kanungu\",\"Kyenjojo\",\"Buliisa\",\"Ibanda\",\"Isingiro\",\"Kiruhura\",\"Buhweju\",\"Kiryandongo\",\"Kyegegwa\",\"Mitooma\",\"Ntoroko\",\"Rubirizi\",\"Sheema\",\"Kagadi\",\"Kakumiro\",\"Rubanda\",\"Bunyangabu\",\"Rukiga\",\"Kikuube\",\"Kazo\",\"Kitagwenda\",\"Rwampara\",\"Central\",\"Eastern\",\"Northern\",\"Western\"],\"UM\":[\"Johnston Atoll\",\"Midway Islands\",\"Navassa Island\",\"Wake Island\",\"Baker Island\",\"Howland Island\",\"Jarvis Island\",\"Kingman Reef\",\"Palmyra Atoll\"],\"US\":[\"Alaska\",\"Alabama\",\"Arkansas\",\"American Samoa\",\"Arizona\",\"California\",\"Colorado\",\"Connecticut\",\"District of Columbia\",\"Delaware\",\"Florida\",\"Georgia\",\"Guam\",\"Hawaii\",\"Iowa\",\"Idaho\",\"Illinois\",\"Indiana\",\"Kansas\",\"Kentucky\",\"Louisiana\",\"Massachusetts\",\"Maryland\",\"Maine\",\"Michigan\",\"Minnesota\",\"Missouri\",\"Northern Mariana Islands\",\"Mississippi\",\"Montana\",\"North Carolina\",\"North Dakota\",\"Nebraska\",\"New Hampshire\",\"New Jersey\",\"New Mexico\",\"Nevada\",\"New York\",\"Ohio\",\"Oklahoma\",\"Oregon\",\"Pennsylvania\",\"Puerto Rico\",\"Rhode Island\",\"South Carolina\",\"South Dakota\",\"Tennessee\",\"Texas\",\"United States Minor Outlying Islands\",\"Utah\",\"Virginia\",\"United States Virgin Islands\",\"Vermont\",\"Washington\",\"Wisconsin\",\"West Virginia\",\"Wyoming\"],\"UY\":[\"Artigas\",\"Canelones\",\"Cerro Largo\",\"Colonia\",\"Durazno\",\"Florida\",\"Flores\",\"Lavalleja\",\"Maldonado\",\"Montevideo\",\"Paysandú\",\"Río Negro\",\"Rocha\",\"Rivera\",\"Salto\",\"San José\",\"Soriano\",\"Tacuarembó\",\"Treinta y Tres\"],\"UZ\":[\"Andijon\",\"Buxoro\",\"Farg‘ona\",\"Jizzax\",\"Namangan\",\"Navoiy\",\"Qashqadaryo\",\"Qoraqalpog‘iston Respublikasi\",\"Samarqand\",\"Sirdaryo\",\"Surxondaryo\",\"Toshkent\",\"Xorazm\"],\"VA\":[],\"VC\":[\"Charlotte\",\"Saint Andrew\",\"Saint David\",\"Saint George\",\"Saint Patrick\",\"Grenadines\"],\"VE\":[\"Distrito Capital\",\"Anzoátegui\",\"Apure\",\"Aragua\",\"Barinas\",\"Bolívar\",\"Carabobo\",\"Cojedes\",\"Falcón\",\"Guárico\",\"Lara\",\"Mérida\",\"Miranda\",\"Monagas\",\"Nueva Esparta\",\"Portuguesa\",\"Sucre\",\"Táchira\",\"Trujillo\",\"Yaracuy\",\"Zulia\",\"Dependencias Federales\",\"La Guaira\",\"Delta Amacuro\",\"Amazonas\"],\"VG\":[],\"VI\":[],\"VN\":[\"Lai Châu\",\"Lào Cai\",\"Hà Giang\",\"Cao Bằng\",\"Sơn La\",\"Yên Bái\",\"Tuyên Quang\",\"Lạng Sơn\",\"Quảng Ninh\",\"Hòa Bình\",\"Ninh Bình\",\"Thái Bình\",\"Thanh Hóa\",\"Nghệ An\",\"Hà Tĩnh\",\"Quảng Bình\",\"Quảng Trị\",\"Thừa Thiên-Huế\",\"Quảng Nam\",\"Kon Tum\",\"Quảng Ngãi\",\"Gia Lai\",\"Bình Định\",\"Phú Yên\",\"Đắk Lắk\",\"Khánh Hòa\",\"Lâm Đồng\",\"Ninh Thuận\",\"Tây Ninh\",\"Đồng Nai\",\"Bình Thuận\",\"Long An\",\"Bà Rịa - Vũng Tàu\",\"An Giang\",\"Đồng Tháp\",\"Tiền Giang\",\"Kiến Giang\",\"Vĩnh Long\",\"Bến Tre\",\"Trà Vinh\",\"Sóc Trăng\",\"Bắc Kạn\",\"Bắc Giang\",\"Bạc Liêu\",\"Bắc Ninh\",\"Bình Dương\",\"Bình Phước\",\"Cà Mau\",\"Hải Dương\",\"Hà Nam\",\"Hưng Yên\",\"Nam Định\",\"Phú Thọ\",\"Thái Nguyên\",\"Vĩnh Phúc\",\"Điện Biên\",\"Đắk Nông\",\"Hậu Giang\",\"Cần Thơ\",\"Đà Nẵng\",\"Hà Nội\",\"Hải Phòng\",\"Hồ Chí Minh\"],\"VU\":[\"Malampa\",\"Pénama\",\"Sanma\",\"Shéfa\",\"Taféa\",\"Torba\"],\"WF\":[\"Alo\",\"Sigave\",\"Uvea\"],\"WS\":[\"A'ana\",\"Aiga-i-le-Tai\",\"Atua\",\"Fa'asaleleaga\",\"Gaga'emauga\",\"Gagaifomauga\",\"Palauli\",\"Satupa'itea\",\"Tuamasaga\",\"Va'a-o-Fonoti\",\"Vaisigano\"],\"YE\":[\"Abyan\",\"‘Adan\",\"‘Amrān\",\"Al Bayḑā’\",\"Aḑ Ḑāli‘\",\"Dhamār\",\"Ḩaḑramawt\",\"Ḩajjah\",\"Al Ḩudaydah\",\"Ibb\",\"Al Jawf\",\"Laḩij\",\"Ma’rib\",\"Al Mahrah\",\"Al Maḩwīt\",\"Raymah\",\"Amānat al ‘Āşimah\",\"Şāʻdah\",\"Shabwah\",\"Şanʻā’\",\"Arkhabīl Suquţrá\",\"Tāʻizz\"],\"YT\":[],\"ZA\":[\"Eastern Cape\",\"Free State\",\"Gauteng\",\"Kwazulu-Natal\",\"Limpopo\",\"Mpumalanga\",\"Northern Cape\",\"North-West\",\"Western Cape\"],\"ZM\":[\"Western\",\"Central\",\"Eastern\",\"Luapula\",\"Northern\",\"North-Western\",\"Southern\",\"Copperbelt\",\"Lusaka\",\"Muchinga\"],\"ZW\":[\"Bulawayo\",\"Harare\",\"Manicaland\",\"Mashonaland Central\",\"Mashonaland East\",\"Midlands\",\"Matabeleland North\",\"Matabeleland South\",\"Masvingo\",\"Mashonaland West\"]}")

function context39(parent,ref){
 let notes={
 'Isaiah 55:10':['Rain and snow come down from the sky and water the ground so it can produce food.','La lluvia y la nieve caen del cielo y riegan la tierra para que produzca alimento.'],
 'Psalm 19:1':['The heavens show God’s glory and the sky displays his handiwork.','Los cielos muestran la gloria de Dios y el firmamento deja ver su obra.'],
 'Job 38:22':['God asks Job about the storehouses of snow and hail.','Dios le pregunta a Job sobre los depósitos de nieve y granizo.'],
 'Psalm 104:11':['Springs give water to the animals, and wild donkeys satisfy their thirst.','Los manantiales dan agua a los animales y los asnos salvajes calman su sed.'],
 'Job 38:7':['The morning stars sing together while the sons of God shout with joy.','Las estrellas de la mañana cantan juntas y los hijos de Dios gritan de alegría.'],
 'Psalm 104:19':['The moon marks appointed times, and the sun knows when to set.','La luna marca los tiempos señalados y el sol sabe cuándo ponerse.']}
 if(notes[ref])node30('p',parent,'',vt('Summary · ','Resumen · ')+vt(...notes[ref]))
}

style36.textContent+='.circle32 .tabs39{display:grid;grid-template-columns:1fr 1fr 1.2fr auto;gap:4px;margin:12px 0}.circle32 .tabs39 button{min-width:0;width:auto;padding:9px 4px;font-size:13px;overflow-wrap:anywhere}.tabs39 button[aria-pressed=true]{background:var(--primary);color:#201323}'

function colorArt39(){
 const group=(fill,v)=>'<g fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round">'+v+'</g>'
 const round=(cx,cy,r,fill)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'"/>'
 const pat=(d,fill,stroke='none',w=4)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
 const face=round(-14,0,4,'#502e3a')+round(14,0,4,'#502e3a')+round(-22,9,5,'#ffa1a2')+round(22,9,5,'#ffa1a2')+pat('M-5 7Q0 13 5 7','none','#582f3d',3)
 const bloom=Array.from({length:6},(_,i)=>st37(0,0,1,round(0,-21,15,'#ffaac2'),60*i)).join('')+round(0,0,14,'#ffdb74')
 const tree=pat('M-7 12V70H7V12','#a5645a')+pat('M0-76L-35-15H-22L-49 22H-29L-59 53Q0 69 59 53L29 22H49L22-15H35Z','#52b19b','#286964')+pat('M0-73L-30-19Q0-3 30-19Z','#c3f0cd')+pat('M-36 13Q0 28 36 13','none','#98dfb6',6)
 const star=pat('M0-58L18-20L58-14L29 15L36 55L0 35L-36 55L-29 15L-58-14L-18-20Z','#ffdc6b','#db8352',6)+st37(0,1,.88,face)
 const pink='#ff92b1',mint='#a5e3cd',cream='#fff0cf',lilac='#b5acf4'
 const teddy=group('#c88259',decorIcons.bear.replace('<circle cx="130"',round(150,117,25,'#ffe1bc')+round(109,108,9,pink)+round(191,108,9,pink)+'<circle cx="130"'))+st37(190,39,.48,bow37,25)
 const book=pat('M57 104Q105 91 150 116Q195 91 243 104V166Q195 154 150 177Q105 154 57 166Z',cream,'#9b647e',6)+pat('M150 116V174M77 122L126 130M77 140L126 148M173 130L223 121M173 148L223 139','none','#ca9b83',4)
 for(let [i,[k,v]] of Object.entries(ministryIcons).entries()){
 if(k in treats37||k==='letters36')continue
 const colors=[mint,pink,cream,lilac,'#9dcff7','#ffbc88']
 let n=i
 ministryIcons[k]=group(colors[i%6],v.replaceAll('currentColor','#684760').replace('<g fill="none"','<g fill="'+colors[i%6]+'"').replace(/<(path|rect|ellipse|circle) (?![^>]*fill=)/g,(_,a)=>'<'+a+' fill="'+colors[n++%6]+'" '))+st37(232,32,.56,bloom)
 }
 const friend=(skin,hair,shirt)=>pat('M-47 60Q-43 16 0 18Q43 16 47 60V75H-47Z',shirt,'#714962')+round(0,-9,44,hair)+round(0,-2,36,skin)+pat('M-36-11Q-22-55 13-39Q36-29 36-10Q9-14 5-26Q-6-11-36-11',hair)+face+pat('M-19 31L0 46L19 31','none',cream)
 Object.assign(decorIcons,{
 flower:st37(145,88,2,bloom)+st37(146,90,1,face),
 heart:group('#ff7ea0',decorIcons.heart)+st37(150,78,1.4,face),
 bear:teddy,seal:group('#badedc',decorIcons.seal),
 tulip:group(pink,decorIcons.tulip.replaceAll('currentColor','#71c69d'))+st37(151,80,.86,face),
 cherry:group('#e94367',decorIcons.cherry.replace('currentColor','#45916b').replace('r="40"/>','r="40" fill="#ff637b"/>'))+st37(164,29,.4,bow37),
 stars:st37(149,81,1.16,star,-9)+st37(229,121,.42,star,16)+st37(72,51,.34,star),
 sun:group('#ffc658',decorIcons.sun.replace('fill="none" stroke="currentColor"','fill="#ffdf80" stroke="#ffac52"'))+st37(150,90,1,face),
 pine:st37(103,110,.78,tree)+st37(180,84,1.15,tree)+st37(180,88,.95,face),
 mountains:round(194,51,35,'#ffd076')+pat('M80 155L180 42L264 155Z','#a58bd2')+pat('M27 155L111 24L210 155Z','#83b9e0')+pat('M76 79L111 24L151 77L123 69L108 82L96 69Z','#fff7f3')+st37(222,126,.53,tree)+st37(65,136,.39,tree),
 bow:st37(150,75,1.61,bow37,-9)})
 Object.assign(ministryIcons,{
 people:st37(95,88,1.08,friend('#f4bd94','#673a3c',pink),-6)+st37(201,88,1.08,friend('#bf7956','#382335',mint),6)+st37(224,49,.58,bloom),
 coffee:decorIcons.mocha37+st37(142,112,.95,face),coffeeHeart:decorIcons.mocha37+st37(207,52,.6,bow37),
 bearBible:st37(17,-8,.89,teddy)+book,openBible:book+st37(147,57,1.22,bloom),
 letter:pat('M49 36H245V160H49Z',cream,'#cb7b88',6)+pat('M49 36L147 109L245 36Z',pink,'#cb7b88',5)+st37(148,111,.85,bloom),
 bowBag:ministryIcons.bag+st37(146,91,.9,bow37)})
}
colorArt39()

function journey39(){
 const outfit=kit24().wear.filter(i=>!['bg','pet','banner'].includes(category246[i]))
 return dress24({...s.prefs.avatar,body41:'Portrait',bg:'none',reward244:null,snow30:false},outfit).replace(/<circle cx="70" cy="70" r="68"[^>]*>/,'')
}
for(const key of ['shell','dove']){
 const isShell=key==='shell'
 decorIcons[key]=decorIcons[key].replace('fill="none" stroke="currentColor"',isShell?'fill="#ffd3c5" stroke="#d58696"':'fill="#f7f6ff" stroke="#8499c1"')+(isShell?'<circle cx="159" cy="139" r="17" fill="#fff5ee" stroke="#efb9af" stroke-width="3"/>':'<circle cx="202" cy="69" r="5" fill="#343453"/><ellipse cx="258" cy="101" rx="17" ry="7" fill="#80c89b"/>')
}
decorIcons.cloud='<g fill="#ceeafa">'+decorIcons.cloud+'</g><path d="M108 96v5m70-5v5m-46 6q11 13 22 0" fill="none" stroke="#634c70" stroke-width="8" stroke-linecap="round"/><g fill="#ffa8be"><ellipse cx="95" cy="112" rx="12" ry="7"/><ellipse cx="191" cy="112" rx="12" ry="7"/></g>'

async function guest40(date,w,n){
 let token=local30('dayToken40',null)||crypto.randomUUID()
 put30('dayToken40',token)
 let {data,error}=await client19.rpc('pc_guest40',{token40:token,day40:date,word40:w,attempt40:n})
 if(error||!data)throw Error()
 return data
}
function welcome40(b){
 let key=storageKey+'-tour251',gen=generation
 function show(){
 if(gen!==generation||!b.isConnected||localStorage.getItem(key)||document.querySelector('.tip30,.welcome40'))return
 if(document.querySelector('dialog[open]')||document.hidden){setTimeout(show,550);return}
 let [d,p]=sheet32(vt('Welcome to Pioneer Cloud','Te damos la bienvenida')),done=()=>{localStorage.setItem(key,'1');b.remove()}
 d.classList.add('welcome40')
 node30('p',p,'',vt('Take a quick tour of your planner, avatar and friends?','¿Quieres conocer tu agenda, avatar y amigos?'))
 button194(p,vt('Start tour','Empezar guía'),()=>{done();d.close();tour30()}).className='primary'
 d.querySelector('.cancel17').textContent=vt('Skip','Omitir')
 d.addEventListener('close',done,{once:true})
 }
 setTimeout(show,380)
}
function discover40(i){
 let day=today22(),owner=storageKey
 alert32('collect','discovery-'+day,vt('New discovery · ','Nuevo hallazgo · ')+name22(100+i),'find:'+i)
 const open=()=>{if(owner!==storageKey||local30('seenFind40'+day,false))return
 if(document.hidden||document.querySelector('dialog[open],.tip30'))return setTimeout(open,700)
 reveal212([i]);put30('seenFind40'+day,true)}
 setTimeout(open,380)
}


catalogue24.push(['Peach wink','Guiño durazno',525,'face'],['Starlit eyes','Ojos de estrella',575,'face'],['Varsity club','Chaqueta universitaria',925,'top'],['Coastal flow','Ondas costeras',625,'hair'])
category246.push('mood30','eyes','clothing','hair')
const mens40={
 'Low taper':h=>hair40(h,'M38 60Q34 24 51 21Q80 8 101 29L101 60L95 48L92 38Q66 48 46 38L44 52Z','M45 32Q68 39 91 31M49 28Q65 32 80 25'),
 'Curtain part':h=>hair40(h,'M36 65Q19 9 68 17Q112 6 105 64Q91 52 91 44Q76 40 69 25Q64 45 44 50Z','M64 21Q52 43 37 42M74 21Q84 35 97 36'),
 'Curl fade':h=>hair40(h,'M38 57L35 32Q52 12 102 28V57L92 39H47Z','')+Array.from({length:13},(_,i)=>'<circle cx="'+(41+(i%7)*9.4+Math.floor(i/7)*5)+'" cy="'+(35-Math.floor(i/7)*11-6*Math.sin(i%7*.52))+'" r="8" fill="'+h+'" stroke="#ffffff22"/>').join(''),
 'Tousled fringe':h=>hair40(h,'M38 62L31 32L42 35L38 18L54 22L64 10L72 18L92 12L91 23L108 22L101 61L89 40L80 50L71 36L59 49L55 40L43 51Z','M49 26L52 35M62 22L58 34M77 26L85 35'),
 'Surfer layers':h=>hair40(h,'M35 44Q22 17 65 16Q91 5 105 38Q112 54 99 66L94 47Q78 45 68 30Q57 49 35 51Z','M58 22Q46 35 35 38M68 21Q83 35 98 32'),
 'Coastal flow':h=>hair40(h,'M31 59C19 25 44 10 66 16C89 2 115 21 108 57L96 47Q78 47 68 26Q64 45 28 51L42 41Z','M62 20Q51 39 30 41M52 20Q44 28 39 28M72 19Q94 36 102 31M75 25Q87 43 98 42')}
function hair40(h,d,line){return '<path d="'+d+'" fill="'+h+'"/><path d="'+line+'" fill="none" stroke="white" opacity=".22" stroke-width="2" stroke-linecap="round"/>'}
Object.assign(names30,{'Low taper':'Degradado bajo','Curtain part':'Raya al medio','Curl fade':'Rizos degradados','Tousled fringe':'Flequillo despeinado','Surfer layers':'Capas surferas','Polo':'Polo','Overshirt':'Sobrecamisa','Cable chain':'Cadena fina'})
function options40(key,values,a){
 let more=key==='hair'?Object.keys(mens40).filter(k=>k!=='Coastal flow'):key==='clothing'?['Polo','Overshirt','Track jacket','Henley','Mock neck']:key==='chain30'?['Cable chain','Silver curb']:[]
 let first=a.look==='Male'?key==='hair'?[...more.slice(0,4),'Fade','Buzz cut','Textured crop','Side part','Messy crop','Short curls',more[4],'Long']:key==='clothing'?[...more,'Sweater','Suit']:more:[]
 return [...new Set([...first,...values,...more])]
}
function hint40(p,keys,names,key){
 const group=node30('small',p,'nav40',vt('Change · ','Cambiar · ')+keys.filter(x=>x!==key).slice(0,3).map(x=>names[x]).join(' / ')+(keys.length>4?' …':''))
 group.style.cssText='display:block;text-align:left;margin:5px auto;grid-column:1/-1'
}
function premium40(a,w){
 if(w.includes(49))Object.assign(a,{clothing:'Shirt',shirt:'#a74569'})
 if(w.includes(50))Object.assign(a,{clothing:'Suit',shirt:'#203149'})
 if(w.includes(45))a.hair='Coastal flow'
 if(w.includes(44))Object.assign(a,{clothing:'Varsity',shirt:'#273959'})
 if(w.includes(42))a.mood30='Smirk'
}
function layers40(svg,art,a,w,h){
 let side=a.hair==='Shoulder flow'||a.hair==='Surfer layers'||a.hair==='Coastal flow'
 if(side)svg=svg.replace('<path class="neck38"',hair40(h,'M44 28Q30 36 31 67T21 94L34 91L30 105L55 90H86L111 104L105 90L119 94Q107 77 109 59Q110 29 90 23Z','M34 69Q39 88 29 93M106 67Q100 83 111 89')+'<path class="neck38"')
 if(a.headphones){
 const band='M35 65V45Q35 5 70 5Q105 5 105 45V65'
 const large=/Wolf|layer|curl|puff|Wav|flow/i.test(a.hair)||a.fringe40
 let phones='<path d="'+band+'" fill="none" stroke="#ebdafa" stroke-width="6.6"/>'
 svg=svg.replace(/<path d="M35 65V45[^>]+\/><rect x="28"[^>]+\/><rect x="100"[^>]+\/>/,m=>'<g class="phones40" transform="translate('+(large?'-6.3 0) scale(1.09 1)':'0 0)')+'">'+phones+m.replaceAll('y="52" width="12" height="26"','y="50" width="12" height="23" stroke="#f7dcff" stroke-width="1.3"')+'<path d="M32 55v10m72-10v10" stroke="#fff9" stroke-linecap="round" stroke-width="2"/></g>')
 }
 let cap=a.hat&&a.hat!=='None'
 let hair=a.fringe40||art
 if(cap)hair='<g transform="translate(0 8) scale(1 .89)">'+hair+'</g>'
 svg=svg.replace('<!--hair40-->',hair)
 if(cap||parts37(a,w).crown37)svg=svg.replace(/(<path d="M91 26Q[^>]+\/><circle cx="92"[^>]+\/>)/,'<g transform="translate(7 14) scale(.96)">$1</g>').replace('translate(41 40)','translate(39 48)')
 if(w.includes(42)||w.includes(43))svg=svg.replace(/<ellipse cx="(\d+)" cy="64"[^>]*\/>/g,(v,x)=>{
 if(w.includes(42)&&+x>70)return '<path d="M'+(+x-6)+' 65q6-7 12 0l3-2" stroke="#452638" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
 return w.includes(43)?'<g transform="translate('+x+' 64)"><ellipse rx="5" ry="6.2" fill="#35233f"/><path d="M-4 2Q0 9 4 2" fill="#ba82ca"/><path d="M-2-5L-1-3L1-2L-1-1L-2 1L-3-1L-5-2L-3-3Z" fill="white"/><circle cx="2" cy="1" r="1" fill="white"/></g>':v})
 let shirt=''
 if(w.includes(50))shirt='<path d="M44 106L70 140L96 106L82 103L70 112L58 103Z" fill="#faf3e5"/><path d="M42 106L55 105L70 140L46 119L52 116ZM98 106L85 105L70 140L94 119L88 116Z" fill="#416283"/><path fill="#863954" d="M60 110L80 119V110L60 119Z"/><path fill="#fff" d="M97 127l10-6 1 6Z"/>'
 if(w.includes(49))shirt='<path d="M36 107Q48 126 70 114Q92 126 104 107" fill="none" stroke="#ffc9ad" stroke-width="3"/><path d="M70 117Q57 108 58 124L70 120L82 124Q83 108 70 117" fill="#ffe7c4"/>'
 if(a.clothing==='Henley')shirt='<path d="M48 103Q70 126 92 103M70 115V134" fill="none" stroke="#fff9" stroke-width="3"/><path d="M70 118V133" stroke="#52383d" stroke-width="2" stroke-dasharray="2 4"/>'
 if(a.clothing==='Track jacket')shirt='<path d="M33 109L23 139M39 107L29 140M107 109L117 139M101 107L111 140M45 103L70 117L95 103M70 117V140" fill="none" stroke="#fff5df" stroke-width="3"/><path d="M87 123l13-5-7 7Z" fill="#ffa895"/>'
 if(a.clothing==='Mock neck')shirt='<path fill="'+a.shirt+'" d="M49 99Q70 106 91 99V113Q70 125 49 113Z"/><path d="M49 106Q70 113 91 106" stroke="#fff6" stroke-width="2" fill="none"/>'
 if(a.chain30==='Silver curb')shirt+='<path d="M46 104Q70 156 94 104" stroke="#81869f" stroke-width="5" fill="none"/><path d="M46 104Q70 156 94 104" stroke="#f0f6ff" stroke-width="4" stroke-dasharray="3 1.3" fill="none"/>'
 if(a.clothing==='Varsity')shirt='<path fill="#fff3db" d="M10 140Q12 115 38 106L31 140ZM130 140Q128 115 102 106L109 140Z"/><path d="M48 104Q70 131 92 104M70 118V140" stroke="#ffcf75" stroke-width="3" fill="none"/><path d="M93 118Q80 112 81 126Q81 135 93 130" stroke="#ffe6ba" stroke-width="4" fill="none"/><circle cx="75" cy="126" r="1.5" fill="white"/>'
 if(a.clothing==='Polo'||a.clothing==='Overshirt')shirt='<path d="M45 106L58 123L70 115L82 123L95 106L87 101L70 113L53 101Z" fill="#f6e9d9"/><path d="M70 116V140" stroke="#fff8"/><circle cx="73" cy="125" r="1.5" fill="white"/>'+(a.clothing==='Overshirt'?'<path fill="#f1ebda" d="M58 111L70 115L82 111L78 140H62Z"/><path d="M88 122H102V132L95 136L88 132Z" fill="#0002"/>':'')
 if(a.chain30==='Cable chain')shirt+='<path d="M47 103Q70 148 93 103" stroke="#fff1ba" stroke-width="3" stroke-dasharray="3 1" fill="none"/>'
 return svg.replace('</svg>',shirt+'</svg>')
}


const open40={plan:false,collect:false}
labels14.soccer40=['Soccer ball','Balón de fútbol']
ministryIcons.soccer40='<g stroke="#493956" stroke-width="4" stroke-linejoin="round"><circle cx="150" cy="102" r="78" fill="#fef9ff"/><path fill="#e6d5fa" stroke="none" d="M73 112Q159 194 225 86A77 77 0 0 1 73 112Z"/><path fill="#433753" d="M150 70L180 92L168 126H132L120 92ZM129 28L150 45L171 28Q149 21 129 28M78 76L99 86L93 116L73 124ZM222 76L201 86L207 116L227 124ZM104 164L110 141L136 158L128 177ZM196 164L190 141L164 158L172 177Z"/><path fill="none" d="M150 70V45M120 92L99 86M180 92L201 86M132 126L110 141M168 126L190 141"/></g><path fill="#ffb1cf" d="M52 32Q55 55 74 57Q55 59 52 82Q49 59 30 57Q49 55 52 32"/>'
decorIcons.cloud='<g stroke-linecap="round" stroke-linejoin="round"><path fill="#d1e6ff" stroke="#9eb4e8" stroke-width="5" d="M85 157C19 157 20 72 80 74C87 17 168 8 188 58Q232 42 236 87C291 95 267 167 215 156Q185 180 153 159Q114 181 85 157Z"/><path fill="#fffaff" stroke="none" d="M80 141C28 135 42 75 88 81C95 22 168 24 184 69Q222 52 227 95C269 96 265 150 213 141Q179 160 152 145Q112 166 80 141Z"/><path stroke="#593e60" stroke-width="8" d="M116 102v4m69-4v4"/><path fill="none" stroke="#593e60" stroke-width="4" d="M141 111q9 12 18 0"/><path stroke="#ffafc2" stroke-width="10" d="M98 119h12m79 0h12"/></g>'
function fact40(box,day,i){
 let date=Date.parse(day),y=new Date(date).getUTCFullYear()
 let full=[22,20,22,20,20,18,18,17,15,15,13,13].map((n,j)=>Date.UTC(2027,j,n)).find(v=>v>=date)
 if(day==='2027-01-01'&&i===10){let link=node30('a',box,'',vt('The next day Earth reached its closest point to the Sun for 2027.','Al día siguiente la Tierra alcanzó su punto más cercano al Sol en 2027.'));link.href='https://astropixels.com/almanac/almanac21/almanac2027est.html';link.rel='noreferrer';link.target='_blank'}else if(y===2027&&full){
 let n=(full-date)/86400000
 if(day==='2027-01-01')node30('p',box,'',vt('One day later, Earth reached its closest point to the Sun for the year.','Un día después, la Tierra alcanzó su punto más cercano al Sol de ese año.'))
 let a=node30('a',box,'',vt('Full moon · ','Luna llena · ')+new Date(full).toLocaleDateString(vt('en-US','es-US'),{timeZone:'UTC',dateStyle:'long'})+' (EST)')
 a.href='https://astropixels.com/almanac/almanac21/almanac2027est.html';a.target='_blank';a.rel='noreferrer'
 node30('p',box,'',n?vt(n===1?'The Moon was full the next day.':'The full moon came '+n+' days after your discovery.',n===1?'Hubo luna llena al día siguiente.':'Hubo luna llena '+n+' días después de tu hallazgo.'):vt('The Moon reached its full phase that day.','Ese día hubo luna llena.'))
 }else if(Number.isFinite(date)){
 let n=1+(date-Date.UTC(y,0,1))/86400000
 node30('p',box,'',vt('Day ','Día ')+n+vt(' of ',' de ')+(Date.UTC(y+1,0,1)-Date.UTC(y,0,1))/86400000+' · '+y)
 }
 if(i===10){let a=node30('a',box,'',vt('How velvet gets its softness','La suavidad del terciopelo'));a.href='https://www.metmuseum.org/it/essays/renaissance-velvet-textiles';a.target='_blank';a.rel='noreferrer'
 node30('p',box,'',vt('Renaissance weavers formed tiny silk loops over rods, then cut the loops to make velvet’s soft pile.','En el Renacimiento se formaban pequeños bucles de seda sobre varillas y se cortaban para crear el pelo suave del terciopelo.'))}
}
style36.textContent+='.fold40>summary{font-weight:700;cursor:pointer;padding:12px 0;display:list-item}.social40{position:relative;border-radius:50%;width:44px;height:44px;font-size:23px;padding:0;flex-shrink:0}.playing31 .social40{display:none}.social40.unread37:after{content:"";position:absolute;right:1px;top:1px;width:10px;height:10px;background:#ff5897;border-radius:50%}'


style36.textContent+='.memory38 a{display:block;margin:8px 0;line-height:1.45;text-underline-offset:3px;color:var(--primary)}.memory38 small{display:block}.memory38 details summary{cursor:pointer;padding:8px 0}'

function circleDock41(){
 document.querySelector('.social40')?.remove()
 let dock=document.createElement('button')
 dock.className='social40';dock.type='button';dock.title='Cloud Circle';dock.setAttribute('aria-label','Cloud Circle')
 dock.onclick=()=>circle32()
 dock.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 45C1 44 2 25 14 24C16 9 40 5 45 23C61 23 60 45 47 45Z" fill="#d2defb" stroke="#54345f" stroke-width="2"/><path fill="#fff" d="M15 40C4 39 4 26 17 26C20 10 40 11 43 26C56 25 57 40 46 40Z"/><path stroke="#533657" stroke-width="3" stroke-linecap="round" fill="none" d="M20 29v2m14-2v2M25 33q2 3 5 0"/><path d="M39 33h15q7 0 7 7v5q0 7-7 7h-5l-8 6v-6q-8 0-8-7v-5q0-7 6-7" fill="#834899" stroke="#fff" stroke-width="2"/><path stroke="white" stroke-linecap="round" stroke-width="3" d="M41 43h.1m6 0h.1m6 0h.1"/></svg>'
 $('arc24').after(dock)
}
function animate41(el,keyframes,ms=155){
 if(!el?.isConnected||matchMedia('(prefers-reduced-motion: reduce)').matches||el.closest('#play24'))return
 return el.animate(keyframes,{duration:ms,easing:'cubic-bezier(.21,.75,.28,1)'})
}
document.addEventListener('toggle',e=>{
 const b=e.target
 if(b.open&&b.matches('details'))for(let child of [...b.children].slice(1,12))animate41(child,[{opacity:.35,translate:'0 -4px'},{opacity:1,translate:'none'}])
},true)
document.addEventListener('click',e=>{
 if(e.target.closest('.playing31,#play24'))return
 if(e.target.closest('#tabs'))requestAnimationFrame(()=>animate41(active==='home'?$('app'):$('extra'),[{opacity:.45,translate:'0 5px'},{opacity:1,translate:'none'}]))
},true)
style36.textContent+=`
body{font-kerning:normal;text-rendering:optimizeLegibility}
body :is(h1,h2,h3){letter-spacing:-.022em;text-wrap:balance}
body :is(.card30,.modal17,.dash23 .score23,#arc24,.mini198,.util32 .item32){border-color:color-mix(in srgb,currentColor 13%,transparent);box-shadow:0 7px 22px #1a0b2510,inset 0 1px #ffffff09}
body :is(.card30,.modal17,.score23,#arc24){background-image:linear-gradient(135deg,color-mix(in srgb,var(--primary) 5%,transparent),transparent 55%);border-radius:21px}
body :is(button,select,summary){-webkit-tap-highlight-color:transparent}
body select{border-radius:13px}
body :is(button,summary,select):focus-visible{outline:3px solid var(--primary);outline-offset:3px}
body #extra>button.social40{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(100px + env(safe-area-inset-bottom));width:61px;height:61px;min-width:61px;border:2px solid #fff9;border-radius:50%;padding:3px;z-index:29;background:linear-gradient(135deg,color-mix(in srgb,var(--primary) 42%,white),var(--primary));box-shadow:0 7px 19px #21102c47,inset 0 2px 4px #ffffff88}
body #extra>button.social40 svg{display:block;width:100%;height:100%}
body #extra>button.social40.unread37:after{background:#ee305e;border:2px solid white;top:0;right:0}
body:has(#play24,.tip30,dialog[open]) .social40{display:none!important}
@media(min-width:780px){body #extra>button.social40{bottom:32px;right:24px}}
body #extra:has(>.social40){padding-bottom:100px}
body dialog.circle32 .self41{display:grid;grid-template-columns:78px 1fr auto;align-items:center;gap:5px 10px;position:relative}
body dialog.circle32 .self41 .look32{grid-row:1/3;margin:0;max-width:78px;width:100%}
body dialog.circle32 .self41 h2{margin:0;text-align:left;font-size:20px;overflow-wrap:anywhere}
body dialog.circle32 .self41 .id32{grid-column:2/-1;grid-row:2;justify-content:start;gap:4px;margin:0}
body .self41 .id32 :is(select,button){font-size:13px;margin:0;padding:6px;min-height:36px}
body dialog.circle32 .self41>button{grid-area:1/3;margin:0;padding:6px}
body dialog.circle32 .tabs39,body .socialTabs41{display:flex;gap:5px;margin:5px 0}
body dialog.circle32 .tabs39{margin-top:18px}
body dialog.circle32 :is(.tabs39,.socialTabs41) button{flex:1;min-width:0;font-size:14px;margin:0;line-height:1.25;min-height:43px;padding:6px 2px;border-radius:12px;overflow-wrap:anywhere}
body dialog.circle32 :is(.tabs39,.socialTabs41) button[aria-pressed=true]{background:var(--primary);color:#17151d;font-weight:bold}
body .socialPanel41{margin:16px 0}
body .socialPanel41 .add41{font-weight:650;color:var(--primary);border:0;background:transparent}
body .event41{border:1px solid #9994;border-radius:15px;padding:12px;margin:9px 0}
body .event41 summary{font-weight:650;cursor:pointer}
body .socialPanel41+.privacy37{opacity:.86;font-size:14px}
body .socialPanel41 .count41{font-weight:750}
@media(prefers-reduced-motion:no-preference){
@keyframes appear41{from{opacity:.15;scale:.975;translate:0 6px}to{opacity:1;scale:1;translate:none}}
@keyframes glow41{from{filter:brightness(1.35);scale:.94}to{filter:brightness(1);scale:1}}
body dialog[open].modal17,body :is(.socialPanel41,.receipt251,.mirror30 svg,.portrait30>svg,.detail222,.chips30 .selected){animation:appear41 .17s ease-out}
body dialog[open]::backdrop{animation:fade41 .15s ease-out}
@keyframes fade41{from{opacity:0}to{opacity:1}}
body :is(.detail222>svg,.gift41 .look32,.options30 button[aria-pressed=true],.swatch31 button[aria-pressed=true]){animation:glow41 .27s ease-out}
body:not(:has(#play24)) :is(button,select,summary){transition:scale .1s ease,background-color .16s,border-color .16s,box-shadow .16s}
body:not(:has(#play24)) button:active{scale:.975}
}
`

style36.textContent+='@media(prefers-reduced-motion:no-preference){@supports(transition-behavior:allow-discrete){body dialog.modal17{opacity:0;scale:.986;transition:opacity .11s,scale .11s,display .11s allow-discrete,overlay .11s allow-discrete}body dialog.modal17[open]{opacity:1;scale:1}}}'

catalogue24.push(['Indigo atelier','Denim índigo',825,'bottom'],['Rose ballet','Ballet rosa',775,'bottom'],['Alpine trainers','Tenis alpinos',575,'shoes'],['Primrose soirée','Vestido primavera',1075,'top'],['Midnight tailor','Traje de gala',1150,'top'])
category246.push('lower41','lower41','shoes41','clothing','clothing')
const fashion41={lower41:['Straight jeans','Wide jeans','Chinos','Cargo pants','Joggers','Bermuda shorts','Pleated skirt','Midi skirt'],shoes41:['Court sneakers','Canvas high-tops','Loafers','Ballet flats','Ankle boots'],sets41:['Tea dress','City suit','Varsity weekend','Garden party','After hours']}
Object.assign(names30,Object.fromEntries(Object.values(fashion41).flat().map((k,j)=>[k,'Vaqueros rectos|Vaqueros anchos|Chinos|Pantalones cargo|Deportivos|Bermudas|Falda plisada|Falda midi|Tenis clásicos|Tenis de caña alta|Mocasines|Bailarinas|Botines|Vestido de té|Traje urbano|Fin de semana|Vestido de jardín|De noche'.split('|')[j]])),{'Crew fade':'Corte militar','Side sweep':'Flequillo lateral','Shoulder flow':'Melena a los hombros','Brush up':'Tupé','Henley':'Camiseta con botones','Track jacket':'Chaqueta deportiva','Silver curb':'Cadena de plata','Mock neck':'Cuello alto'})
function strip41(w){return w.filter(i=>!['clothing','lower41','shoes41'].includes(category246[i]))}
function selectSet41(v,name){
 let [clothing,l,b,shirt,pant41,shoe41]=[['Shirt',7,3,'#b95d7b','#b95d7b','#fff0cd'],['Suit',2,2,'#354258','#354258','#603d33'],['Track jacket',1,0,'#205a4d','#486088','#f4ead3'],['Dots',6,3,'#6e80bb','#6e80bb','#2f3045'],['Mock neck',3,4,'#393545','#6b655b','#312c39']][fashion41.sets41.indexOf(name)]
 return {...v,body41:'Full',sets41:name,clothing,lower41:fashion41.lower41[l],shoes41:fashion41.shoes41[b],shirt,pant41,shoe41,dotTint31:'#fff5d8'}
}
function thumb41(v,w,key){
 let set=key==='sets41',svg=dress24(set?selectSet41(v,v.sets41):{...v,body41:'Full'},set?strip41(w):w)
 return set?svg:svg.replace('0 0 270 270',key==='lower41'?'69 124 132 132':'71 199 128 70')
}
function dress24(v={},wear=[],bgOnly=false){
 if(bgOnly||v.body41!=='Full')return bust41(v,wear,bgOnly)
 let a={...avatarDefaults18,...v},inner=x=>x.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')
 if(wear.includes(49))Object.assign(a,{lower41:'Midi skirt',pant41:'#a74569',sets41:'Tea dress'})
 if(wear.includes(50))Object.assign(a,{lower41:'Chinos',pant41:'#203149'})
 let sky=wear.some(i=>category246[i]==='bg')?'<g transform="scale(1.92857)">'+inner(bust41(a,wear,true))+'</g>':'<rect width="270" height="270" rx="52" fill="'+a.bg+'"/>'
 let top=inner(bust41({...a,bg:'none'},without246(wear,'bg')))
 let l=wear.includes(46)?1:wear.includes(47)?6:fashion41.lower41.indexOf(a.lower41),b=wear.includes(48)?1:fashion41.shoes41.indexOf(a.shoes41)
 let c=wear.includes(46)?'#2e487c':wear.includes(47)?'#e589ab':a.pant41,s=wear.includes(48)?'#327976':a.shoe41
 let p=(d,f,r='none',n=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+r+'" stroke-width="'+n+'" stroke-linejoin="round"/>',line=(d,r='#ffffff80',n=2)=>p(d,'none',r,n)
 let pair=x=>x+'<g transform="translate(140 0) scale(-1 1)">'+x+'</g>'
 let dark='#23173135',milk='#fff7ec',cream='#ffe3a0',body=pair(p('M18 125Q8 144 11 174C6 198 28 196 27 177L38 134Z M34 159L42 248H61L68 170Z',a.skin,dark))
 let boot=b===1||b===4
 body+=pair(p('M37 '+(boot?'218H64V':'239H64V')+'255H22Q17 240 37 238Z',s,'#392c43',1.6)+p('M21 250Q42 253 65 249V256H21Z',b>1?'#332b3a':milk)+[line('M37 240L45 245M43 238L50 243',dark)+p('M52 247L61 238V246Z','#bc6179'),line('M37 225H64M38 232H49M38 237H49M36 242H47',milk)+p('M52 231L61 236L52 241Z',cream),line('M34 244L46 241',cream,4),p('M42 244Q54 235 48 246Q56 252 42 247Q31 252 37 245Q32 237 42 244',milk),line('M42 222V238M36 229H60',cream)][b])
 if(l<6){
 let hem=[37,26,40,32,39,32][l],y=l===5?193:235
 body+=pair(p('M34 132H71V166L67 '+y+'H'+hem+'Q'+(hem-5)+' 175 34 132Z',c,dark)+line('M39 143Q44 154 53 151M'+hem+' '+(y-5)+'H67')+p('M64 173L68 228L56 220L62 218Z'.replace('173',l===5?'175':'173'),l===5?'none':dark))
 if(l===3)body+=pair(p('M30 174H52V193L41 198L30 194Z',c,dark,2)+line('M30 178H52'))
 if(l===4)body+=pair(line('M40 148L45 225',milk,3)+line('M40 230H67',dark,7))
 if(l===2)body+=pair(line('M51 162V225',dark,1))
 if(wear.includes(46))body+=pair(line('M37 155L32 227M27 224H66',cream,1.6)+p('M46 185l3 5 5 2-5 2-3 5-2-5-5-2 5-2Z',cream))
 }else{
 let y=l===6?194:223
 body+=p('M33 133H107L126 '+y+'Q70 '+(y+12)+' 14 '+y+'Z',c,dark)
 body+=pair([0,1,2].map(j=>p('M'+(38+j*12)+' 141L'+(21+j*16)+' '+(y-1+j*2)+'l10 1Z',dark)).join(''))
 body+=line('M16 '+(y-7)+'q54 12 108 0',milk)
 if(wear.includes(49))body+=pair([0,1,2,3,4].map(j=>'<g transform="translate('+(26+9*j)+' '+(208+Math.sin(j)*5)+')"><path d="M0 0Q-9-9 0-7Q5-11 4-4Q9 2 0 0" fill="#ffd9bb"/><path d="M0 1l5 5-5-1" fill="#94c49d"/></g>').join(''))
 if(wear.includes(47)||a.sets41==='Garden party')body+=pair([0,1,2].map(j=>line('M'+(33+15*j)+' '+(159+13*(j%2))+'h5m-2.5-2.5v5',milk)).join(''))
 }
 let dress=wear.includes(49)||['Tea dress','Garden party'].includes(a.sets41)&&!wear.some(i=>['lower41','clothing'].includes(category246[i]))
 body+=p('M33 134H107V145Q70 149 33 145Z',dress?milk:c,dark)+line('M70 144v3',cream,5)
 if(dress)body+=p('M70 143Q43 127 52 151L69 145L90 151Q98 129 70 143Z',milk,dark)
 return '<svg class="body41" viewBox="0 0 270 270" aria-label="Avatar">'+sky+'<ellipse cx="135" cy="256" rx="61" ry="7" fill="#301a362b"/><g transform="translate(65 0)">'+body+top+'</g></svg>'
}
style36.textContent+='.studio30 .mode41{margin:0 0 .35rem .35rem;padding:.4rem .64rem;font-size:.84rem;border-radius:1rem}.studio30 .portrait30:has(.body41){background:transparent}'

Object.assign(mens40,{
 'Crew fade':h=>hair40(h,'M37 58V34Q42 17 70 17T103 34V58L95 41L90 37Q67 34 48 37L44 42Z','M43 31Q64 20 93 30M45 34L60 31'),
 'Side sweep':h=>hair40(h,'M37 58Q16 20 60 15Q101 7 103 39L100 60L91 39L84 31Q64 45 35 47L44 39L33 41Z','M36 36Q59 34 77 19M42 27Q57 25 63 20M88 29L98 41'),
 'Brush up':h=>hair40(h,'M38 57L32 32L44 33Q29 17 51 10L50 17Q66 4 89 11L82 16Q111 15 100 58L92 35Q49 29 45 43Z','M51 30Q59 16 76 15M67 28L88 21'),
 'Shoulder flow':h=>hair40(h,'M33 69Q14 13 65 16Q117 3 106 69Q90 55 86 38Q81 46 67 48L72 34Q57 48 40 50Z','M38 43Q62 32 64 22M76 20Q97 29 102 48')})
