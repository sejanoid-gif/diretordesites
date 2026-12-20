'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const limit=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=x=>x*x*(3-2*x);
const ramp=(x,a,b)=>smooth(limit((x-a)/(b-a)));
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),portrait=matchMedia('(max-aspect-ratio:6/5),(max-width:760px)');
const asset=name=>'assets/'+name;
const gallery=[
 [0,'Brasa','Um molho que já arde antes da primeira gota.'],
 [4,'Lina Mora','Um portfólio com assinatura própria.'],
 [2,'Lick!','Qual sabor você pediria primeiro?'],
 [1,'Gostinho','Um passeio pelo Brasil a cada mordida.']
];
const lastProject=gallery.length-1;
const intro=$('.intro'),explain=$('.explain'),gift=$('.gift'),product=$('.product'),rotate=$('.rotate'),desk=$('.desk'),head=$('header'),lab=$('.labcopy'),opening=$('.opening');
let navIndex=-1,lastAngle=.31,flipId=0,active=-1,idx=0,yaw=0,tilt=0,pointer=0,drag=null,start=null,req=0,metrics;
const still=$('.product img'),model=$('#model'),covers=$('#covers'),stage=$('.gallery'),aurora=$('.aurora'),nav=all('header nav a'),display=$('.diagram');
for(const [id,name] of gallery){
 const cover=document.createElement('div');cover.className='site';
 cover.innerHTML='<img decoding="async" alt="Projeto '+name+' no celular" data-src="'+asset('s'+id+'m.webp')+'" width="390" height="844">';
 $('#covers').append(cover);$('#steps').append(document.createElement('span'));
}
const cards=all('.site'),dots=all('#steps span'),lower=all('.gallery .ginfo,.gallery .controls,.gallery .caption');
const glove=gift.querySelector('img'),grid=$('.grid'),type=$('.type'),texture=$('.texture'),scale=$('.scale'),title=$('.testTitle'),material=$('.material');
const galleryStart=.045,gallerySpan=.92;
let ride=null,loading=false,precisionUntil=0;
// A roda com passos grandes usa o mesmo quadro das cenas. Toque e trackpad
// de precisão continuam com a inércia nativa. A barra reflete a posição real.
function stopRide(){ride=null}
function glide(to,mode){
 const from=window.scrollY,end=limit(to,0,metrics.max);
 if(reduce.matches||Math.abs(end-from)<2){
  stopRide();window.scrollTo(0,end);return;
 }
 const duration=mode==='wheel'?Math.min(400,265+Math.abs(end-from)*.24):
  mode==='project'?320:Math.min(900,290+Math.abs(end-from)*.062);
 ride={from,end,mode,duration,previous:performance.now(),elapsed:0,last:from};
 schedule();
}
function advance(time){
 const r=ride;
 if(!r||Math.abs(window.scrollY-r.last)>1.1){stopRide();return}
 // Não compensar uma pausa do navegador com um salto na cena.
 r.elapsed+=limit(time-r.previous,0,28);
 r.previous=Math.max(time,r.previous);
 const t=limit(r.elapsed/r.duration);
 const ease=r.mode==='wheel'?1-(1-t)**3:smooth(t);
 const next=r.from+(r.end-r.from)*ease;
 window.scrollTo(0,next);
 r.last=next;
 if(t<1)schedule();else stopRide();
}
function wheel(e){
 if(!metrics||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||
    reduce.matches||drawer.open||panel.open||!e.cancelable||!e.deltaY||
    Math.abs(e.deltaX)>=Math.abs(e.deltaY)){stopRide();return}
 const mode=e.deltaMode,dy=e.deltaY*(mode===1?32:mode===2?innerHeight:1);
 const continuing=ride?.mode==='wheel';
 if(!mode&&!continuing&&(Math.abs(dy)<45||e.timeStamp<precisionUntil)){
  precisionUntil=e.timeStamp+90;stopRide();return
 }
 const y=window.scrollY;
 const base=continuing&&Math.abs(ride.last-y)<=1.1&&(ride.end-y)*dy>0?ride.end:y;
 if((y<=0&&dy<0)||(y>=metrics.max-1&&dy>0)){stopRide();return}
 e.preventDefault();
 glide(base+dy,'wheel');
}
addEventListener('wheel',wheel,{passive:false});
for(const event of ['pointerdown','touchstart','keydown','popstate','pagehide'])addEventListener(event,stopRide,{passive:true,capture:true});
document.addEventListener('visibilitychange',stopRide);
function warmGallery(){
 if(loading)return;
 loading=true;
 for(const el of cards){
  const img=el.firstChild;img.src=img.dataset.src;
  img.decode().catch(()=>{});
 }
}

function measure(){
 const height=opening.offsetHeight;
 metrics={height,max:Math.max(0,document.documentElement.scrollHeight-innerHeight),narrow:innerWidth/innerHeight<1.2};for(let name of ['inicio','galeria','metodo','check','aula']){
 let el=$('#'+name);metrics[name]=[el.offsetTop,el.offsetHeight-height]}
 schedule()
}
function schedule(){if(!req)req=requestAnimationFrame(frame)}
function visibility(el,opacity){
 el.style.opacity=opacity;let hidden=opacity<.12;if(hidden!==el.inert)el.inert=hidden;
}
function render(parent,x,y,z,zoom,light=0,offset=0){
 if(product.parentElement!==parent){parent.append(product);product.style.opacity=''}
 const ready=window.drawFolder&&model.classList.contains('ready');
 // O zoom é composto pelo navegador sem redesenhar o WebGL a cada pixel.
 product.style.transform='translate3d(-50%,calc(-50% + '+offset+'px),0) scale('+zoom+')';
 if(ready)window.drawFolder(x,y,z,1,light);
 else{let back=Math.cos(y)<0;
 if(still.dataset.side!==String(back)){still.src=asset(back?'verso.webp':'pequena.webp');still.alt=back?'Verso da pasta de madeira e vidro':'Pasta DS.MD com gorro';still.dataset.side=String(back)}}
}
function frame(time){
 req=0;if(!metrics)return;
 if(ride)advance(time);
 let y=window.scrollY,h=metrics.height;
 const pct=k=>limit((y-metrics[k][0])/Math.max(1,metrics[k][1]));
 const near=k=>y>metrics[k][0]-h*1.25&&y<metrics[k][0]+metrics[k][1]+h*1.2;
 let p=pct('inicio'),mobile=portrait.matches,reduced=reduce.matches;
 let progress=reduced?[0,.26,.72][Math.round(p*2)]:p;
 const fade=ramp(progress,0,.15),turn=ramp(progress,.13,.51),present=ramp(progress,.46,.71);
 const enter=reduced?1:limit(1+(y-metrics.galeria[0])/h),out=reduced?0:ramp(enter,.015,.46);
 head.classList.toggle('compact',fade>.35||y>h*.48);
 head.classList.toggle('light',y>=metrics.check[0]+metrics.check[1]*.84);
 let current=y>=metrics.check[0]-h*.2?3:y>=metrics.galeria[0]-h*.25?2:y>h*.45?1:0;
 if(current!==navIndex){navIndex=current;nav.forEach((el,i)=>{if(i===current)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')})}
 const inStart=y<metrics.galeria[0]+(reduced?0:h*.02);
 if(!inStart&&!opening.inert){intro.inert=explain.inert=gift.inert=true;rotate.tabIndex=-1;opening.inert=true}
 if(inStart){
 if(opening.inert)opening.inert=false;
 const tab=out>.6?-1:0;if(rotate.tabIndex!==tab)rotate.tabIndex=tab;
 if(p>.045&&!glove.hasAttribute('src'))glove.src=asset('luva.webp');
 visibility(intro,1-fade);visibility(explain,ramp(progress,.08,.17)*(1-ramp(progress,.43,.54)));visibility(gift,ramp(progress,.51,.66)*(1-out));
 desk.style.opacity=1-fade;desk.style.transform='scale('+(1+fade*.067)+')';
 intro.style.transform='translateY('+(-3*fade)+'%)';glove.style.transform='translate(-50%,'+((1-present+out)*50)+'%)';
 if(present<.2&&opening.classList.contains('lit'))$('.magic').click();if(present<.2)opening.classList.remove('unlit');
 const angle=reduced?0:turn*2*Math.PI;
 lastAngle=.31+angle+pointer;
 const zoom=1+fade*(mobile?.05:.12)+Math.sin(turn*Math.PI)*.065-present*.41;
 let top=(mobile?50.5+4.1*(1-fade):53)-present*(mobile?8:7),angleX=.10+(reduced?0:-Math.sin(angle)*.39)+tilt;
 const offset=h*(top-50)/100;
 render(opening,angleX,lastAngle+yaw,.10+.085*Math.sin(angle),zoom*(1-.18*out),Number(opening.classList.contains('lit')),offset);
 rotate.style.transform='translate3d(-50%,calc(-50% + '+offset+'px),0)';
 product.style.opacity=reduced?1:1-ramp(enter,.43,.73);
 aurora.style.opacity=(opening.classList.contains('lit')?.88:opening.classList.contains('unlit')?0:.45*ramp(progress,.58,.78))*(1-out);
 }
 if(y>metrics.galeria[0]-h*2)warmGallery();
 if(y<metrics.galeria[0]-h*1.05){if(!stage.inert||stage.style.opacity!=='0'){stage.inert=true;stage.style.opacity=0;stage.style.transform='none'}}else if(near('galeria')){
 stage.style.transform=enter===1?'none':'translate3d(0,'+(-100*(1-enter))+'%,0)';
 stage.style.opacity=enter>0?1:0;
 stage.style.setProperty('--labels',ramp(enter,.53,.94));
 stage.style.setProperty('--veil',ramp(enter,.48,.98));
 const rise=(1-ramp(enter,.16,.96))*h;
 covers.style.transform=rise?'translate3d(0,'+rise+'px,0)':'none';
 for(const block of lower)block.style.transform=rise&&mobile?'translate3d(0,'+rise+'px,0)':'none';
 if(stage.inert!==(enter<.58))stage.inert=enter<.58;
 stage.style.pointerEvents=stage.inert?'none':'';
 let v=pct('galeria'),raw=limit((v-galleryStart)/gallerySpan)*lastProject;
 let g=reduced?idx:raw*.4+(Math.floor(raw)+smooth(raw%1))*.6;
 let open=ramp(enter,.47,1),exit=reduced?0:ramp(v,.965,1);
 cards.forEach((el,i)=>{
 let d=i-g,away=smooth(limit(Math.abs(d))),pos=d*(mobile?.83:.71)+Math.sign(d)*.28*away;
 el.style.visibility=Math.abs(d)>3?'hidden':'visible';
 el.style.transform='translate(-50%,-50%) translateX('+(pos*100)+'%) scale('+((1-.54*away)*(.86+.14*open)+exit*.025)+')';
 el.style.opacity=(1-.56*away)*(metrics.narrow?1:1-ramp(-d,.48,.925))*(i===0?1:ramp(enter,.69,1));el.style.zIndex=String(8-Math.round(Math.abs(d)*1.4));
 });
 idx=Math.round(g);
 if(idx!==active){active=idx;$('#counter').textContent='0'+(idx+1)+' / 0'+gallery.length;$('#projectName').textContent=gallery[idx][1];$('#detail').textContent=gallery[idx][2];$('#prev').disabled=idx===0;$('#next').disabled=idx===lastProject;dots.forEach((d,i)=>d.classList.toggle('on',i===idx));}
 }
 visibleGallery=y>metrics.galeria[0]-h*.15&&y<metrics.galeria[0]+metrics.galeria[1]+h*.46;refreshMotion();
 if(y>metrics.metodo[0]-h*.98&&y<metrics.metodo[0]+metrics.metodo[1]+h){
 const t=reduced?0:pct('metodo'),word=ramp(t,.69,.97);
 grid.style.opacity=.5*(1-word);
 display.style.opacity=1-word;
 if(word<1)render(display,.08+.22*t,.31+Math.PI*2*ramp(t,.025,.73),.08,1-.21*word);
 type.style.opacity=word;type.style.transform='scale('+(2.1-1.1*word)+')';
 visibility(lab,1-word);
 }
 if(near('check')){
 if(!texture.classList.contains('loaded'))texture.classList.add('loaded');
 let k=reduced?1:pct('check'),light=ramp(k,.72,.9),end=ramp(k,.36,.64);
 texture.style.opacity=.85*(1-end);texture.style.transform='scale('+(1+.8*k)+')';
 material.style.opacity=1-end;
 const over=Math.max(0,y-metrics.check[0]-metrics.check[1]);
 const move=over*.5+Math.min(over*.14,32);
 title.style.opacity=end;title.style.transform='translateY('+move+'px) scale('+((1.28-.28*end)*(1-.22*limit(over/h*2)))+')';
 scale.style.backgroundColor='rgb('+[27+228*light,22+215*light,19+196*light].join(',')+')';scale.style.color=light>.48?'#1b1613':'#ffedd7';
 }
}
function go(i){
 const dest=limit(i,0,lastProject);
 if(!reduce.matches)glide(metrics.galeria[0]+metrics.galeria[1]*(galleryStart+gallerySpan*dest/lastProject),'project');
 else idx=dest;
 schedule()
}
$('#next').onclick=()=>go(idx+1);$('#prev').onclick=()=>go(idx-1);
$('#covers').onpointerdown=e=>{start=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)};
$('#covers').onpointerup=e=>{if(start!=null&&Math.abs(start-e.clientX)>35)go(idx+Math.sign(start-e.clientX));else if(start!=null&&Math.abs(e.clientX-innerWidth/2)<cards[0].offsetWidth/2)show(idx);start=null};
$('#covers').onpointercancel=()=>start=null;
// Uma única reprodução, sem trilha sonora e sem interface nativa.
const panel=$('#show'),portraitVideo=matchMedia('(orientation:portrait)'),player=document.createElement('video');
let preview=0,visibleGallery=false,motionKey='',job=0;
player.className='loop';player.muted=true;player.defaultMuted=true;player.autoplay=true;player.loop=true;
player.playsInline=true;player.disablePictureInPicture=true;player.disableRemotePlayback=true;
for(const k of ['muted','playsinline','webkit-playsinline','aria-hidden'])player.setAttribute(k,'true');
player.tabIndex=-1;
player.onplaying=()=>player.classList.add('playing');
player.onerror=()=>player.classList.remove('playing');
function stopVideo(){
 clearTimeout(job);
 if(!player.parentElement)return;
 player.pause();player.remove();player.classList.remove('playing');
 player.removeAttribute('src');player.load()
}
function refreshMotion(){
 const opened=panel.open,small=!opened||portraitVideo.matches;
 const id=gallery[opened?preview:idx][0];
 const available=opened||visibleGallery&&!(reduce.matches||navigator.connection?.saveData);
 const key=available&&!document.hidden&&!drawer.open?(opened?'show':'card')+id+(small?'m':''):'';
 if(key===motionKey)return;
 motionKey=key;
 if(!key){stopVideo();return}
 const mount=opened?$('.showcase figure'):cards[idx];
 const name='s'+id+(small?'m':'');
 if(opened){
 mount.className=small?'mobileShot':'wideShot';
 const cover=mount.querySelector('img');
 cover.alt='Projeto '+gallery[preview][1]+(small?' no celular':' no computador');
 cover.src=asset(name+'.webp');
 }
 if(player.parentElement&&player.dataset.clip===name&&player.classList.contains('playing')){
 mount.append(player);player.play().catch(()=>{});return
 }
 // Ao percorrer várias capas, reutilizar o leitor só no projeto de destino.
 clearTimeout(job);
 player.pause();
 player.classList.remove('playing');
 const startClip=()=>{
 if(key!==motionKey||!player.canPlayType('video/mp4'))return;
 mount.append(player);
 if(player.dataset.clip!==name||!player.hasAttribute('src')){
  player.dataset.clip=name;player.src=asset(name+'.mp4');
 }
 player.play().catch(()=>{/* Se a reprodução estiver bloqueada, fica a capa. */});
 };
 if(opened)startClip();else job=setTimeout(startClip,175);
}
document.addEventListener('visibilitychange',refreshMotion);
window.addEventListener('pagehide',()=>{motionKey='';stopVideo()});
window.addEventListener('pageshow',refreshMotion);
panel.addEventListener('close',refreshMotion);
portraitVideo.addEventListener('change',refreshMotion);
reduce.addEventListener('change',refreshMotion);
navigator.connection?.addEventListener?.('change',refreshMotion);
function show(i){
 preview=(i+gallery.length)%gallery.length;
 $('#show h3').textContent=gallery[preview][1];
 $('.showbar span').textContent='0'+(preview+1)+' / 0'+gallery.length;
 if(!panel.open)panel.showModal();
 refreshMotion();
}

$('#expand').onclick=()=>show(idx);$('#show .close').onclick=()=>$('#show').close();
$('#previousSite').onclick=()=>show(preview-1);$('#nextSite').onclick=()=>show(preview+1);
$('#show').onkeydown=e=>{if(e.key==='ArrowLeft')show(preview-1);if(e.key==='ArrowRight')show(preview+1)};

rotate.onpointerdown=e=>{cancelAnimationFrame(flipId);moved=false;drag=[e.clientX,e.clientY,yaw,tilt];rotate.setPointerCapture(e.pointerId)};
let moved=false;
rotate.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag[0];if(Math.abs(dx)>3)moved=true;yaw=drag[2]+dx*.012;tilt=limit(drag[3]+(e.clientY-drag[1])*.005,-.5,.5);schedule()};
rotate.onlostpointercapture=()=>drag=null;
rotate.onkeydown=e=>{cancelAnimationFrame(flipId);if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();yaw+=e.key==='ArrowRight'?.25:-.25;schedule()}if(e.key==='Escape'){yaw=tilt=0;schedule()}};
rotate.onclick=()=>{
 if(moved){moved=false;return}
 cancelAnimationFrame(flipId);
 const t0=performance.now(),start=yaw,a=lastAngle+start,step=(Math.cos(a)>=0?Math.PI-.28:.31)-a;
 const delta=step+Math.PI*2*Math.round((Math.PI*.35-step)/(Math.PI*2));
 function spin(now){let t=reduce.matches?1:limit((now-t0)/660);yaw=start+delta*smooth(t);schedule();if(t<1)flipId=requestAnimationFrame(spin)}
 spin(t0)
};
rotate.ondblclick=()=>{cancelAnimationFrame(flipId);yaw=tilt=0;schedule()};
$('.opening').onpointermove=e=>{if(e.pointerType==='mouse'&&!drag&&!reduce.matches&&scrollY<metrics.height*.65){pointer=(e.clientX/innerWidth-.5)*.115;schedule()}};
$('.magic').onclick=()=>{schedule();let on=$('.opening').classList.toggle('lit');$('.opening').classList.toggle('unlit',!on);$('.magic').setAttribute('aria-pressed',String(on));$('.magic').innerHTML=(on?'Apagar':'Acender')+' as luzes <span>✳</span>'};

const drawer=$('#drawer'),menu=$('#menu');
menu.onclick=()=>{menu.setAttribute('aria-expanded','true');drawer.showModal();refreshMotion()};
drawer.onclose=()=>{menu.setAttribute('aria-expanded','false');refreshMotion()};
all('#drawer .close,#drawer a').forEach(el=>el.onclick=()=>el.closest('dialog').close());
all('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d&&e.clientY<d.getBoundingClientRect().top)d.close()}));
all('a[href^="#"]').forEach(el=>el.addEventListener('click',e=>{
 let hash=el.hash,target=$(hash);if(!target)return;
 e.preventDefault();if(location.hash!==hash)history.pushState(null,'',hash);
 target.tabIndex=-1;target.focus({preventScroll:true});glide(target.getBoundingClientRect().top+scrollY,'link');
}));
if(Date.now()>=Date.UTC(2026,11,26,3)){
 $('.ticket>span').textContent='Especial de Natal';$('.ticket b').hidden=true;$('.ticket b').style.display='none';
 $('.ticket strong').textContent='Edição encerrada';$('.ticket').setAttribute('aria-label','Montar o Diretor ao vivo · Acompanhar próximos encontros');
 $('.ribbon').textContent='Próximas aulas';$('.question small').textContent='Acompanhe o canal para saber das próximas aulas.';
 $('.testTitle small').textContent='Especial de Natal';$('.testTitle h2').textContent='Até a próxima.';$('.testTitle h2').style.fontSize='12vw';
 $('.testTitle p').textContent='A edição de Natal terminou.';$('.aoVivo p').textContent='Siga o canal do WhatsApp para saber quando será a próxima aula ao vivo.';
}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',measure);addEventListener('modelready',schedule);addEventListener('load',measure);reduce.addEventListener('change',()=>{idx=0;active=-1;measure()});new ResizeObserver(measure).observe(document.querySelector('main'));measure();

