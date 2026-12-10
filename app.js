(()=>{
 const $=s=>document.querySelector(s),menu=$('#menu'),nav=$('#nav')
 function toggle(on){menu.setAttribute('aria-expanded',on);menu.textContent=on?'×':'☰';nav.classList.toggle('open',on)}
 menu.onclick=()=>toggle(!nav.classList.contains('open'))
 document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
 const v=$('#hero'),play=$('#play')
 if(v){
  const sync=()=>play.textContent=v.paused?'Пуск ▷':'Пауза Ⅱ'
  v.onplay=v.onpause=sync
  play.onclick=()=>v.paused?v.play().catch(sync):v.pause()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const start=()=>{v.currentTime=4;v.play().catch(sync)}
   if(v.readyState)start();else v.addEventListener('loadedmetadata',start,{once:true})
  }
 }
 document.querySelectorAll('.full').forEach(btn=>btn.onclick=async()=>{
  const video=btn.closest('figure').querySelector('video')
  try{if(video.requestFullscreen)await video.requestFullscreen();else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();else throw Error()}catch{window.open(video.src,'_blank','noopener')}
 })
 const dialog=$('dialog'),stage=$('.stage'),im=$('.stage img'),pts=new Map()
 let z=1,x=0,y=0
 const clamp=(n,l,h)=>Math.max(l,Math.min(n,h))
 function render(){
  const w=stage.clientWidth,h=stage.clientHeight,s=Math.min(w/(im.naturalWidth||w),h/(im.naturalHeight||h))
  const dx=Math.max(0,(s*im.naturalWidth*z-w)/2),dy=Math.max(0,(s*im.naturalHeight*z-h)/2)
  x=clamp(x,-dx,dx);y=clamp(y,-dy,dy)
  im.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'
  $('[data-z=reset]').textContent=z===1?'По размеру':Math.round(z*100)+'% ↺'
  $('[data-z=in]').disabled=z>=10;$('[data-z=out]').disabled=z<=1
 }
 function zoom(n,a=0,b=0){let prev=z;z=clamp(n,1,10);x=a+(x-a)*z/prev;y=b+(y-b)*z/prev;render()}
 function reset(){x=y=0;z=1;render()}
 im.onload=render;window.addEventListener('resize',render)
 document.addEventListener('click',e=>{
  const link=e.target.closest('a.zoom');if(!link||e.ctrlKey||e.metaKey||e.shiftKey)return
  e.preventDefault();const label=link.querySelector('img')?.alt||link.textContent.trim()
  im.src=link.href;im.alt=label;$('.caption span').textContent=label;$('.caption a').href=link.href
  dialog.showModal();reset()
 })
 dialog.onclose=()=>pts.clear()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close();switch(e.target.dataset.z){case 'close':dialog.close();break;case 'in':zoom(z*1.5);break;case 'out':zoom(z/1.5);break;case 'reset':reset()}}
 const local=e=>{let r=stage.getBoundingClientRect();return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]}
 stage.addEventListener('wheel',e=>{e.preventDefault();zoom(z*Math.exp(-e.deltaY*.002),...local(e))},{passive:false})
 stage.ondblclick=e=>zoom(z>1?1:2.5,...local(e))
 stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,local(e))}
 const geom=()=>{let [a,b=a]=pts.values();return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]}
 stage.onpointermove=e=>{if(!pts.has(e.pointerId))return;let [a,b,d]=geom();pts.set(e.pointerId,local(e));let [u,v,l]=geom();x+=u-a;y+=v-b;zoom(d?z*l/d:z,u,v)}
 stage.onlostpointercapture=e=>pts.delete(e.pointerId)
 dialog.onkeydown=e=>{switch(e.key){case '+':case '=':zoom(z*1.5);break;case '-':zoom(z/1.5);break;case '0':reset();break;case 'ArrowLeft':x+=55;break;case 'ArrowRight':x-=55;break;case 'ArrowUp':y+=55;break;case 'ArrowDown':y-=55;break;default:return}e.preventDefault();render()}
})()
;(()=>{
 const el=id=>document.getElementById(id)
 if(!el('resetSol'))return
 const fmt=(n,d=1)=>n.toLocaleString('ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d})
 function update(){
  const t=+el('temp').value,c=+el('conc').value,m=+el('dose').value
  const sat=64.447+.08222*t+.0016169*t*t-.000001558*t**3-.0000000463*t**4
  const cap=1000*(sat-c)/(100-sat),d=Math.min(m,cap),left=m-d
  el('tempVal').value=t+' °C';el('concVal').value=fmt(c)+'%';el('doseVal').value=m+' г'
  el('sat').textContent=fmt(sat,2)+'%';el('limit').textContent=fmt(cap)+' г'
  el('diss').textContent='В раствор · '+fmt(d)+' г';el('left').textContent='Твёрдый остаток · '+fmt(left)+' г'
  const bars=document.querySelectorAll('.massbar i')
  bars[0].style.width=(m?100*d/m:0)+'%';bars[1].style.width=(m?100*left/m:0)+'%'
  el('meaning').textContent=!m?'Кристаллы не добавлены.':left>0?'При равновесии часть добавки останется твёрдой. Для полного растворения нужно изменить состав или температуру.':'При равновесии вся добавка может раствориться. Успеет ли она раствориться в аппарате, зависит от кинетики и времени контакта.'
 }
 for(const k of ['temp','conc','dose'])el(k).addEventListener('input',update)
 el('resetSol').onclick=()=>{el('temp').value=20;el('conc').value=65;el('dose').value=100;update()}
 update()
})()
