'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const limit=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=x=>x*x*(3-2*x);
const ramp=(x,a,b)=>smooth(limit((x-a)/(b-a)));
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),portrait=matchMedia('(max-aspect-ratio:6/5),(max-width:760px)');
const asset=name=>'assets/'+name;
if(innerWidth>document.documentElement.clientWidth)document.documentElement.classList.add('hasGutter');
const gallery=[[0,'Brasa'],[4,'Lina Mora'],[2,'Lick!'],[1,'Gostinho']];
const lastProject=gallery.length-1;
const intro=$('.intro'),explain=$('.explain'),gift=$('.gift'),product=$('.product'),rotate=$('.rotate'),desk=$('.desk'),head=$('header'),lab=$('.labcopy'),opening=$('.opening');
let navIndex=-1,lastAngle=.31,active=-1,idx=0,yaw=0,tilt=0,pointer=0,drag=null,start=null,req=0,metrics;
const still=$('.product img'),model=$('#model'),covers=$('#covers'),stage=$('.gallery'),aurora=$('.aurora'),nav=all('header nav a'),display=$('.diagram');
const rail=$('.rail'),dots=$('.projectDots');
const swipeLayout=matchMedia('(any-pointer:coarse),(max-width:760px),(max-aspect-ratio:6/5)');
const scrollTimeline=CSS.supports('animation-timeline: view()')&&CSS.supports('animation-range: exit-crossing 0% exit-crossing 100%');
document.documentElement.classList.toggle('scrollNativo',scrollTimeline);
function setupGallery(){
 stage.classList.toggle('horizontal',swipeLayout.matches);
 $('#galeria').classList.toggle('swipe',swipeLayout.matches);
 active=-1;
 for(const card of cards)card.removeAttribute('style');
}
for(const [id,name] of gallery){
 const cover=document.createElement('button');cover.className='site';cover.type='button';
 cover.setAttribute('aria-label','Reproduzir projeto '+name);
 cover.setAttribute('aria-haspopup','dialog');
 cover.innerHTML='<img draggable="false" decoding="async" alt="" data-src="'+asset('s'+id+'m.webp?v=4')+'" width="390" height="844"><span class="play" aria-hidden="true"><svg width="25" height="25" viewBox="0 0 24 24"><path d="M6 4.8Q6 2.9 7.8 3.9L20 11Q21.65 12 20 13L7.8 20.1Q6 21.1 6 19.2Z" fill="currentColor"/></svg></span>';
 const pos=rail.children.length;
 const dot=document.createElement('button');
 dot.type='button';dot.setAttribute('aria-label','Mostrar '+name);
 dot.onclick=()=>go(pos);
 dots.append(dot);rail.append(cover);
}
const cards=all('.site'),projectNav=$('.portfolioNav');
const glove=gift.querySelector('img'),grid=$('.grid'),type=$('.type'),texture=$('.texture'),scale=$('.scale'),title=$('.testTitle'),material=$('.material');
setupGallery();selectCard(0);
const galleryStart=.045,gallerySpan=.92;
let ride=null,loading=false,precisionUntil=0,aim=0;
let fallback=false;
function useStill(){
 fallback=true;
 if(!still.hasAttribute('src')){still.dataset.side='false';still.src=asset('pequena.webp?v=6')}
 schedule()
}
addEventListener('modelunavailable',useStill);
addEventListener('load',()=>{if(!window.drawFolder)useStill()});
model.addEventListener('webglcontextlost',useStill);
// Uma linha do tempo para a página, a pasta e as transições.
// A roda acumula distância sem zerar a velocidade a cada evento.
let clock=0,sceneY=NaN,lastY=NaN,spin=null;
function stopRide(){ride=null}
function glide(to,mode){
 const from=window.scrollY,end=limit(to,0,metrics.max);
 if(reduce.matches||Math.abs(end-from)<1){
  stopRide();window.scrollTo(0,end);return;
 }
 const duration=mode==='project'?390:Math.min(1160,360+Math.abs(end-from)*.095);
 ride={from,end,mode,duration,elapsed:0,last:from,pos:from,speed:0};
 schedule();
}
function advance(dt){
 const r=ride;
 if(Math.abs(window.scrollY-r.last)>1.1){stopRide();return}
 let done;
 if(r.mode==='wheel'){
  // Solução exata da mola com amortecimento crítico, em segundos.
  const t=dt*.001,w=21,d=r.pos-r.end,k=r.speed+w*d,e=Math.exp(-w*t);
  r.pos=r.end+(d+k*t)*e;
  r.speed=(r.speed-w*k*t)*e;
  done=Math.abs(r.end-r.pos)<.35;
 }else{
  r.elapsed+=dt;
  const t=limit(r.elapsed/r.duration);
  r.pos=r.from+(r.end-r.from)*smooth(t);
  done=t===1;
 }
 r.last=done?r.end:r.pos;
 window.scrollTo(0,r.last);
 if(done)stopRide();else schedule();
}
function wheel(e){
 if(!metrics||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||
    reduce.matches||drawer.open||panel.open||!e.cancelable||!e.deltaY||
    Math.abs(e.deltaX)>=Math.abs(e.deltaY)){stopRide();return}
 const mode=e.deltaMode,dy=e.deltaY*(mode===1?32:mode===2?innerHeight:1);
 const y=window.scrollY,continuing=ride?.mode==='wheel'&&Math.abs(ride.last-y)<=1.1;
 if(!mode&&!continuing&&(Math.abs(dy)<45||e.timeStamp<precisionUntil)){
  precisionUntil=e.timeStamp+100;stopRide();return
 }
 if((y<=0&&dy<0)||(y>=metrics.max-1&&dy>0)){stopRide();return}
 e.preventDefault();
 if(continuing&&(ride.end-ride.pos)*dy>0){
  ride.end=limit(ride.end+dy,0,metrics.max);
 }else glide(y+dy,'wheel');
}
addEventListener('wheel',wheel,{passive:false});
for(const event of ['pointerdown','touchstart','keydown','popstate','pagehide'])addEventListener(event,stopRide,{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{stopRide();clock=0});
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
 if(swipeLayout.matches)metrics.galeria=[$('#galeria').offsetTop+$('#projetos').offsetTop,0];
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
 else if(fallback){let back=Math.cos(y+.082)<0;
 if(still.dataset.side!==String(back)){still.src=asset(back?'verso.webp?v=6':'pequena.webp?v=6');still.alt=back?'Verso da pasta de acrílico':'Pasta DS.MD em acrílico laranja com gorro de Natal';still.dataset.side=String(back)}}
}
function frame(time){
 req=0;if(!metrics)return;
 const elapsed=clock?time-clock:1000/60;
 const dt=elapsed<100?limit(elapsed,1,34):1000/60;
 clock=time;
 const driven=!!ride;
 if(driven)advance(dt);
 const actual=window.scrollY,h=metrics.height;
 // O toque permanece nativo. Só os efeitos internos acompanham o gesto
 // com um filtro curto, sem atrasar a posição das seções fixas.
 if(driven||reduce.matches||elapsed>65||!Number.isFinite(sceneY)||Math.abs(actual-lastY)>h*.28){
  sceneY=ride?.pos??actual;
 }else{
  sceneY+=(actual-sceneY)*(1-Math.exp(-dt/34));
  if(Math.abs(actual-sceneY)>.08)schedule();else sceneY=actual;
 }
 lastY=actual;
 const y=sceneY;
 if(spin){
  spin.elapsed+=dt;
  const t=reduce.matches?1:limit(spin.elapsed/690);
  yaw=spin.start+spin.delta*smooth(t);
  if(t<1)schedule();else spin=null;
 }
 const pct=k=>limit((y-metrics[k][0])/Math.max(1,metrics[k][1]));
 const near=k=>y>metrics[k][0]-h*1.25&&y<metrics[k][0]+metrics[k][1]+h*1.2;
 let p=pct('inicio'),mobile=portrait.matches,reduced=reduce.matches;
 const nativeScroll=swipeLayout.matches&&scrollTimeline&&!reduced;
 let progress=reduced?[0,.26,.72][Math.round(p*2)]:p;
 const fade=ramp(progress,0,.15),turn=ramp(progress,.045,.61),present=ramp(progress,.46,.71);
 const enter=reduced?1:limit(1+(actual-metrics.galeria[0])/h),out=reduced?0:ramp(enter,.015,.46);
 head.classList.toggle('compact',fade>.35||y>h*.48);
 head.classList.toggle('light',y>=metrics.check[0]+metrics.check[1]*.84);
 let current=y>=metrics.check[0]-h*.2?3:y>=metrics.galeria[0]-h*.25?2:y>h*.45?1:0;
 if(current!==navIndex){navIndex=current;nav.forEach((el,i)=>{if(i===current)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')})}
 const inStart=y<metrics.galeria[0]+(reduced?0:h*.02);
 if(!inStart&&!opening.inert){intro.inert=explain.inert=gift.inert=true;rotate.tabIndex=-1;opening.inert=true}
 if(inStart){
 if(opening.inert)opening.inert=false;
 const tab=out>.6?-1:0;if(rotate.tabIndex!==tab)rotate.tabIndex=tab;
 if(p>.005&&!glove.hasAttribute('src'))glove.src=asset('luva.webp');
 visibility(intro,1-fade);visibility(explain,ramp(progress,.08,.17)*(1-ramp(progress,.43,.54)));visibility(gift,ramp(progress,.51,.66)*(1-out));
 desk.style.opacity=1-fade;desk.style.transform='scale('+(1+fade*.067)+')';
 intro.style.transform='translateY('+(-3*fade)+'%)';glove.style.transform='translate(-50%,'+((1-present+out)*50)+'%)';
 if(present<.2&&opening.classList.contains('lit'))$('.magic').click();if(present<.2)opening.classList.remove('unlit');
 const angle=reduced?0:turn*2*Math.PI;
 if(p>.2)aim=0;
 pointer+=(1-Math.exp(-dt/78))*(aim-pointer);
 if(Math.abs(aim-pointer)>.0003)schedule();else pointer=aim;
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
 if(actual<metrics.galeria[0]-h*1.05){if(!stage.inert||stage.style.opacity!=='0'){stage.inert=true;stage.style.opacity=0;stage.style.transform='none'}}else if(near('galeria')){
 stage.style.transform=swipeLayout.matches||enter===1?'none':'translate3d(0,'+(-100*(1-enter))+'%,0)';
 stage.style.opacity=enter>0?1:0;
 stage.style.setProperty('--labels',ramp(enter,.53,.94));
 stage.style.setProperty('--veil',ramp(enter,.48,.98));
 const rise=nativeScroll?0:(1-ramp(enter,.16,.96))*h;
 covers.style.transform=rise?'translate3d(0,'+rise+'px,0)':'none';
 projectNav.style.transform=covers.style.transform;
 if(stage.inert!==(enter<.58))stage.inert=enter<.58;
 stage.style.pointerEvents=stage.inert?'none':'';
 if(swipeLayout.matches){selectCard(idx)}else{
 let v=pct('galeria'),raw=limit((v-galleryStart)/gallerySpan)*lastProject;
 let g=reduced?idx:raw*.4+(Math.floor(raw)+smooth(raw%1))*.6;
 let open=ramp(enter,.47,1),exit=reduced?0:ramp(v,.965,1);
 cards.forEach((el,i)=>{
 const d=(i-g+6)%4-2,dist=Math.abs(d),away=smooth(limit(dist));
 const pos=d*(mobile?.99:1.13);
 el.style.visibility=dist>=1.92?'hidden':'visible';
 el.style.transform='translate(-50%,-50%) translateX('+(pos*100)+'%) scale('+((1-.24*away)*(.86+.14*open)+exit*.025)+')';
 el.style.opacity=(1-.4*away)*(1-ramp(dist,1,1.92))*(i===0?1:ramp(enter,.69,1));
 el.style.zIndex=String(8-Math.round(dist*2));
 });
 selectCard(Math.round(g));
 }
 }

 if(!inStart&&actual>metrics.metodo[0]-h*1.12&&actual<metrics.metodo[0]+metrics.metodo[1]+h){
 const t=reduced?0:pct('metodo');
 const handheld=swipeLayout.matches;
 const position=limit((actual-metrics.metodo[0])/Math.max(1,metrics.metodo[1]));
 const showWord=handheld&&!reduced&&(position>.74||(position>.65&&lab.parentElement.classList.contains('word')));
 lab.parentElement.classList.toggle('word',showWord);
 const word=handheld?Number(showWord):ramp(t,.69,.97);
 grid.style.opacity=.5*(1-word);
 display.style.opacity=1-word;
 if(word<1)render(display,.08+.22*t,.31+Math.PI*2*ramp(t,0,handheld?.72:.83),.08,1-.21*word);
 type.style.opacity=word;
 type.style.transform=handheld?(showWord?'translate3d(0,0,0) scale(1)':'translate3d(0,4%,0) scale(.88)'):'scale('+(2.1-1.1*word)+')';
 visibility(lab,1-word);
 }
 if(y>metrics.check[0]-2*h&&!texture.classList.contains('loaded'))texture.classList.add('loaded');
 if(near('check')){
 let k=reduced?1:pct('check'),light=ramp(k,.72,.9),end=ramp(k,.36,.64);
 texture.style.opacity=.85*(1-end);texture.style.transform='scale('+(1+.8*k)+')';
 material.style.opacity=1-end;
 const over=nativeScroll?0:Math.max(0,actual-metrics.check[0]-metrics.check[1]);
 const move=over*.5+Math.min(over*.14,32);
 title.style.opacity=end;title.style.transform='translateY('+move+'px) scale('+((1.28-.28*end)*(1-.22*limit(over/h*2)))+')';
 scale.style.setProperty('--paper',light);scale.style.color=light>.48?'#1b1613':'#ffedd7';
 }
}
// No celular o navegador controla o gesto lateral, o encaixe e a inércia.
// O progresso da página nunca muda o projeto selecionado.
function selectCard(i){
 idx=i;
 if(active===i)return;
 active=i;
 cards.forEach((card,j)=>{
  card.tabIndex=j===i?0:-1;
  dots.children[j].setAttribute('aria-pressed',String(j===i));
 });
 $('#prev').disabled=i===0;$('#next').disabled=i===lastProject;
}
function railStep(){return (rail.scrollWidth-rail.clientWidth)/lastProject}
function syncRail(){
 if(!swipeLayout.matches)return;
 const step=railStep();
 if(step)selectCard(limit(Math.round(rail.scrollLeft/step),0,lastProject));
}
rail.addEventListener('scroll',syncRail,{passive:true});
rail.addEventListener('scrollend',syncRail);
rail.addEventListener('keydown',e=>{
 if(!swipeLayout.matches||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 e.preventDefault();
 const n=e.key==='Home'?0:e.key==='End'?lastProject:limit(idx+(e.key==='ArrowRight'?1:-1),0,lastProject);
 go(n);cards[n].focus({preventScroll:true});
});
swipeLayout.addEventListener('change',()=>{
 setupGallery();measure();
 if(swipeLayout.matches)rail.scrollLeft=idx*railStep();
});
function galleryY(i){
 const [top,range]=metrics.galeria;
 return swipeLayout.matches||reduce.matches?top:top+range*(galleryStart+gallerySpan*i/lastProject);
}
function go(i){
 const dest=limit(i,0,lastProject);
 if(swipeLayout.matches){
  rail.scrollTo({left:dest*railStep(),behavior:reduce.matches?'instant':'smooth'});
  return;
 }
 if(!reduce.matches)glide(galleryY(dest),'project');
 else idx=dest;
 schedule()
}
$('#next').onclick=()=>go(idx+1);$('#prev').onclick=()=>go(idx-1);
const panel=$('#show'),portraitVideo=matchMedia('(orientation:portrait)');
let preview=0,clip='',player,phoneMode=null;
const phoneButton=$('#phone'),desktopButton=$('#desktop');
phoneButton.onclick=()=>{phoneMode=true;refreshMotion()};
desktopButton.onclick=()=>{phoneMode=false;refreshMotion()};
let swiped=false;
covers.onpointerdown=e=>{
 if(swipeLayout.matches||!e.isPrimary||e.button!==0)return;
 start=e.clientX;swiped=false;
 (e.target.closest('.site')||covers).setPointerCapture(e.pointerId);
};
covers.onpointerup=e=>{
 if(start!==null&&Math.abs(start-e.clientX)>35){
  swiped=true;go(idx+Math.sign(start-e.clientX));
 }
 start=null;
};
covers.onpointercancel=()=>{start=null;swiped=false};
cards.forEach((card,i)=>card.onclick=e=>{
 if(swipeLayout.matches&&i!==idx){go(i);return}
 if(e.detail&&swiped){swiped=false;return}
 show(i,card);
});

// Um único vídeo, criado ao pedir play e descarregado ao fechar.
function stopVideo(){
 if(!player)return;
 const old=player;player=null;clip='';
 old.pause();old.remove();old.removeAttribute('src');old.load();
}
function refreshMotion(){
 if(!panel.open){stopVideo();return}
 const [id,name]=gallery[preview];
 const small=phoneMode??portraitVideo.matches,key='s'+id+(small?'m':'');
 if(clip===key)return;
 const switching=clip.replace(/m$/,'')==='s'+id;
 const progress=switching&&player?.duration&&player.currentTime>.2?player.currentTime/player.duration:0;
 const paused=switching&&player?.paused;
 stopVideo();clip=key;
 phoneButton.setAttribute('aria-pressed',String(small));
 desktopButton.setAttribute('aria-pressed',String(!small));
 const mount=$('.showcase figure'),cover=mount.querySelector('img');
 mount.className=small?'mobileShot':'wideShot';
 cover.src=asset(key+'.webp?v=4');
 cover.alt='Projeto '+name+(small?' no celular':' no computador');
 const video=player=document.createElement('video');
 video.className='loop';video.loop=true;video.controls=true;video.playsInline=true;
 video.muted=true;video.defaultMuted=true;video.poster=cover.src;
 video.setAttribute('aria-label','Vídeo do projeto '+name);
 // Uma única faixa H.264 a 60 fps por vez, com alternativa compacta.
 const net=navigator.connection;
 const compact=net?.saveData||/[23]g/.test(net?.effectiveType||'')||(net?.downlink>0&&net.downlink<3);
 const hd=!compact&&!!video.canPlayType('video/mp4; codecs="avc1.64002a"');
 const basic=asset(key+'.mp4?v=5');
 if(hd)video.addEventListener('error',()=>{
  if(video!==player)return;
  video.src=basic;
  if(!paused)video.play().catch(()=>{});
 },{once:true});
 if(progress)video.addEventListener('loadedmetadata',()=>{
  if(video===player&&Number.isFinite(video.duration))video.currentTime=progress*video.duration;
 },{once:true});
 video.src=hd?asset(key+'.hd.mp4?v=5'):basic;
 mount.append(video);
 if(!paused)video.play().catch(()=>{/* Os controles nativos permitem iniciar manualmente. */});
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)player?.pause()});
window.addEventListener('pagehide',stopVideo);
window.addEventListener('pageshow',refreshMotion);
let galleryOrigin=null;
panel.addEventListener('close',()=>{
 if(panel.open)return;
 stopVideo();
 const origin=galleryOrigin;
 galleryOrigin=null;
 if(!origin)return;
 // Uma rotação pode trocar a faixa horizontal pela galeria guiada pela rolagem.
 const resized=origin.width!==innerWidth||origin.height!==innerHeight||origin.horizontal!==swipeLayout.matches;
 if(resized){
  stopRide();
  measure();
  selectCard(preview);
  if(swipeLayout.matches)rail.scrollTo({left:preview*railStep(),behavior:'instant'});
  sceneY=galleryY(preview);
  window.scrollTo({top:sceneY,behavior:'instant'});
 }
 const target=resized&&origin.trigger!==$('#expand')?cards[preview]:origin.trigger;
 requestAnimationFrame(()=>{
  if(!panel.open&&!drawer.open)target.focus({preventScroll:true});
 });
});
portraitVideo.addEventListener('change',refreshMotion);


function show(i,trigger){
 preview=(i+gallery.length)%gallery.length;
 panel.setAttribute('aria-label','Projeto ampliado: '+gallery[preview][1]);
 stopRide();
 if(!panel.open){
  galleryOrigin={width:innerWidth,height:innerHeight,horizontal:swipeLayout.matches,trigger};
  panel.showModal();
 }
 refreshMotion();
}

$('#expand').onclick=e=>show(idx,e.currentTarget);$('#show .close').onclick=()=>$('#show').close();
$('#previousSite').onclick=()=>show(preview-1);$('#nextSite').onclick=()=>show(preview+1);
panel.onkeydown=e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('video'))return;
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 e.preventDefault();
 show(preview+(e.key==='ArrowRight'?1:-1));
};

rotate.onpointerdown=e=>{spin=null;moved=false;drag=[e.clientX,e.clientY,yaw,tilt];rotate.setPointerCapture(e.pointerId)};
let moved=false;
rotate.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag[0];if(Math.abs(dx)>3)moved=true;yaw=drag[2]+dx*.012;tilt=limit(drag[3]+(e.clientY-drag[1])*.005,-.5,.5);schedule()};
rotate.onlostpointercapture=()=>drag=null;
rotate.onkeydown=e=>{spin=null;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();yaw+=e.key==='ArrowRight'?.25:-.25;schedule()}if(e.key==='Escape'){yaw=tilt=0;schedule()}};
rotate.onclick=()=>{
 if(moved){moved=false;return}
 spin=null;
 const start=yaw,a=lastAngle+start,step=(Math.cos(a)>=0?Math.PI-.28:.31)-a;
 const delta=step+Math.PI*2*Math.round((Math.PI*.35-step)/(Math.PI*2));
 spin={start,delta,elapsed:0};schedule()
};
rotate.ondblclick=()=>{spin=null;yaw=tilt=0;schedule()};
$('.opening').onpointermove=e=>{if(e.pointerType==='mouse'&&!drag&&!reduce.matches&&scrollY<metrics.height*.65){aim=(e.clientX/innerWidth-.5)*.115;schedule()}};
$('.magic').onclick=()=>{schedule();let on=$('.opening').classList.toggle('lit');$('.opening').classList.toggle('unlit',!on);$('.magic').setAttribute('aria-pressed',String(on));$('.magic').innerHTML=(on?'Apagar':'Acender')+' as luzes <span>✳</span>'};

const drawer=$('#drawer'),menu=$('#menu');
menu.onclick=()=>{stopRide();menu.setAttribute('aria-expanded','true');drawer.showModal();refreshMotion()};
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
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',measure);addEventListener('modelready',schedule);addEventListener('load',measure);reduce.addEventListener('change',()=>{if(!swipeLayout.matches)idx=0;active=-1;measure()});new ResizeObserver(measure).observe(document.querySelector('main'));measure();
