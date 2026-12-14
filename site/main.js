import {colors} from './can.js';
import {createScene} from './scene.js';

const one = selector=>document.querySelector(selector);
const all = selector=>Array.from(document.querySelectorAll(selector));
const screen=one('.screen');
const story=one('.story');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const mouse=matchMedia('(hover:hover) and (pointer:fine)');
const swatches=all('.swatches button');
const sky=one('.sky');
const wave=one('.splash');
const title=one('.headline');
const drops=one('.drops');
const cast=one('.shadow');
const flow=one('#flow');
const impact=one('#impact');
const sunrise=one('.sunrise');
const flecks=Array.from({length:24},()=>impact.appendChild(document.createElement('i')));
const poster=one('#poster');
const villa=one('#villa');
const next=one('.next');
const skip=one('.skip');
const result=one('.result');
const header=one('.bar');
const menu=one('.menu');
const nav=one('nav');
const parts=[header,one('.intro'),one('.color-picker'),next];
const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,p)=>a+(b-a)*p;
const step=(start,end,v)=>clamp((v-start)/(end-start));
function ease(x){return x*x*(3-2*x)}
const segment=(start,end,v)=>ease(step(start,end,v));
function reveal(element,alpha){
  element.style.opacity=alpha;
  element.style.visibility=alpha<.01?'hidden':'visible';
  element.inert=alpha<.1;
}
function link(button,message) {
  button.href='https://wa.me/?text='+encodeURIComponent(message);
  button.target='_blank';
  button.rel='noopener noreferrer';
}
all('[data-wa]').forEach(button=>link(button,button.dataset.wa));
function toggleMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',event=>{
  if(!menu.contains(event.target))toggleMenu(false);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&nav.classList.contains('open')){
    toggleMenu(false);
    menu.focus();
  }
});

const themes=[
  [[5,71,221],[77,202,255],[3,49,179]],
  [[208,4,93],[255,158,214],[154,0,71]],
  [[231,71,0],[255,188,92],[183,45,0]]
];
const stops=[0,.88,1.82];
const beads=[[11,33,1.1,35],[26,50,2.5,-38],[32,66,1.3,-29],[67,44,2.1,43],[74,59,.9,67],[90,68,1.4,41],[81,38,.9,47],[18,46,.6,-41],[65,72,.8,20],[35,43,.7,50]];
beads.forEach(([left,top,size,rotate],i)=>{
  const bead=document.createElement('i');
  bead.style.cssText='left:'+left+'%;top:'+top+'%;width:'+size+'vw;height:'+size*1.3+'vw;transform:rotate('+rotate+'deg);animation-delay:-'+i*.7+'s';
  drops.append(bead);
});
let w,h,length,portrait,lastIndex=-1,scene,frameId,begin;
let targetX=0,targetY=0,px=0,py=0;
let scrollFrame,previousTime;
let ready=false;
function resize(){
  w=screen.clientWidth;
  h=screen.clientHeight;
  length=story.offsetHeight-h;
  portrait=w/h<=.8||(w<=640&&w<h);
  const canPin=!motion.matches&&showcase.offsetHeight<=h+1;
  catalog.style.height=canPin?'265svh':'auto';
  scene?.resize(w,h);
  request();
}
function jump(t){
  window.scrollTo({top:length*t/5.85,behavior:motion.matches?'instant':'smooth'});
}
swatches.forEach((button,i)=>button.onclick=()=>jump(stops[i]));
next.onclick=()=>jump(stops[lastIndex+1]??3.14);
function chooseColor(i){
  if(i===lastIndex)return;
  lastIndex=i;
  swatches.forEach((swatch,n)=>swatch.setAttribute('aria-pressed',String(i===n)));
  const name=one('.color-name');
  name.textContent=colors[i].name;
  if(!motion.matches)name.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:310});
}

function showFallback(f){
  const {size,x,y,roll,bounce,houseScale,houseY,coverage,orbit}=f;
  poster.style.cssText='display:block;inset:auto;width:'+size*3.4+'px;height:'+size*3.4+'px;left:'+x+'px;top:'+y+'px;transform:translate(-50%,-50%) rotate('+roll+'rad) scaleX('+(1-.4*bounce)+');filter:blur('+(bounce*4)+'px)';
  poster.style.backgroundImage='url(img/lume-'+f.index+'.webp)';
  villa.style.display=houseY<h+7*houseScale?'block':'none';
  if(villa.style.display==='block'){
    villa.style.width=villa.style.height=houseScale*12+'px';
    villa.style.inset='auto';
    villa.style.left='50%';
    villa.style.top=houseY-houseScale*2+'px';
    villa.style.transform='translate(-50%,-50%) rotate('+(orbit*.018)+'rad)';
    villa.style.backgroundImage='url(img/villa.webp)';
    villa.style.filter='saturate('+coverage+') brightness('+(.8+.2*coverage)+')';
  }
}

function drawStory(t,now) {
  const reduced=motion.matches;
  const time=reduced?0:now*.001;
  const entrance=reduced?1:step(0,1150,now-begin);
  const intro=1-Math.pow(1-entrance,4)*Math.cos(entrance*5.4);
  const first=segment(.09,.74,t),second=segment(1.02,1.69,t);
  const spinStep=first+second;
  const colorPhase=segment(.27,.54,t)+segment(1.21,1.48,t);
  const index=Math.round(colorPhase);
  chooseColor(index);
  const bounce=Math.abs(Math.sin(spinStep*Math.PI));
  const blend=colorPhase>1?1:0;
  const accent=colorPhase-blend;
  ['--base','--glow','--bottom'].forEach((key,i)=>{
    const rgb=themes[blend][i].map((c,j)=>Math.round(mix(c,themes[blend+1][i][j],accent)));
    screen.style.setProperty(key,'rgb('+rgb.join(',')+')');
  });
  screen.style.setProperty('--tone-shift',(colorPhase*101-(Math.max(colorPhase-1,0)*45))+'deg');
  screen.style.setProperty('--px',px);
  screen.style.setProperty('--py',py);
  const exit=segment(1.97,2.55,t);
  const pour=segment(2.05,2.93,t);
  const leave=segment(3.23,3.98,t);
  const arrive=segment(3.42,4.34,t);
  const coverage=segment(4.24,4.95,t);
  const show=segment(4.67,5.15,t);
  const stable=1-exit;
  sky.style.opacity=stable;
  sky.style.filter='brightness('+(1+.1*bounce)+')';
  title.style.opacity=stable;
  title.style.transform='translate3d('+px*-6+'px,'+(-exit*185+py*-5)+'px,0) scale('+(1+.035*bounce)+')';
  wave.style.opacity=drops.style.opacity=stable;
  wave.style.scale=(1+.16*bounce+exit*.48)+' '+(1+exit*.6-.17*bounce);
  wave.style.rotate=(Math.sin(spinStep*Math.PI*2)*3)+'deg';
  parts.forEach(part=>reveal(part,1-segment(1.94,2.23,t)));
  if(exit>.1)toggleMenu(false);
  const size0=Math.min(h*(portrait?.137:.164),w*(portrait?.263:.151));
  const size=size0*(.56+.44*intro)*(1-.15*bounce)*(1-(portrait?.39:.31)*pour);
  const roll=mix(.21-.44*first+.38*second+Math.sin(time*1.2)*.018+px*.04+(intro-1)*.85,2.11,pour);
  const pitch=mix(.21+py*.08+.07*bounce,.38,pour);
  const spin=reduced?0:2*Math.PI*spinStep+(1-intro)*-2+(.08*px-.053)*stable;
  const x=w*.5-pour*size*.53+stable*px*9;
  const y=mix(h*(portrait?.495:.589)+(1-intro)*h*.59+(Math.sin(time*1.7)*5-bounce*17+py*5)*stable,h*.195,pour)-leave*h*.62;
  const opening=segment(2.12,2.52,t);
  const houseScale=Math.min(w*(portrait?.087:.073),h*.069)*(.88+.12*arrive+.05*Math.sin(show*Math.PI));
  const houseY=h*(portrait?.545:.526)+houseScale*1.76+(1-arrive)*h*.85;
  const orbit=reduced?-.5:-.54+.69*arrive+Math.PI*2*segment(4.45,5.77,t)-.75*show+px*.18+Math.sin(time*.53)*.04;
  const frame={w,h,size,x,y,roll,pitch,spin,index,bounce,opening,houseScale,houseY,orbit,coverage};
  if(scene)scene.render(frame);
  else showFallback(frame);
  cast.style.opacity=.39*stable+.16*arrive;
  cast.style.scale=arrive>0?'1.85 2.4':String(1-.45*bounce);
  cast.style.bottom=arrive>0?h-houseY-houseScale*1.92+'px':'';
  const reach=segment(2.64,3.25,t);
  const end=segment(4.25,4.62,t);
  const roofY=houseY-houseScale*4.9;
  const burst=step(4.07,4.85,t);
  sunrise.style.opacity=coverage*(1-.44*show);
  impact.style.display=burst>0&&burst<1?'block':'none';
  if(burst>0&&burst<1){
    impact.style.left=w*.5+'px';
    impact.style.top=roofY+'px';
    flecks.forEach((drop,i)=>{
      const phase=clamp(burst*1.3-.09*(i%4));
      const distance=(i%2?1:-1)*houseScale*(1.2+i%7*.69);
      const height=houseScale*(.67+i%5*.47);
      const radius=(.07+.03*(i%6))*houseScale;
      drop.style.width=radius+'px';
      drop.style.height=radius*1.65+'px';
      drop.style.transform='translate('+distance*phase+'px,'+(-4*height*phase*(1-phase))+'px) rotate('+Math.sign(distance)*(40+phase*85)+'deg) scale('+Math.sin(phase*Math.PI)+')';
    });
  }
  flow.style.display=reach>0&&end<1?'block':'none';
  if(reach>0&&end<1){
    // Project the low point of the turning can rim onto the same orthographic plane.
    const ly=1.21*Math.cos(pitch)-.14*Math.sin(pitch);
    const lipX=x+size*(.85*Math.cos(roll)+ly*Math.sin(roll));
    const lipY=y+size*(.85*Math.sin(roll)-ly*Math.cos(roll));
    const bottom=Math.min(h+42,houseY-houseScale*4.9+houseScale*end);
    const start=mix(lipY-6,bottom,end);
    flow.style.top=start+'px';
    flow.style.height=Math.max(0,(bottom-start)*reach)+'px';
    flow.style.left=lipX+'px';
    flow.style.width=Math.max(29,size*.71)*(1-end*.79)+'px';
    flow.style.transform='translateX(-50%) scaleX('+(1+.045*Math.sin(time*8))+')';
  }
  for(const [i,copy] of all('.pour').entries()){
    const enter=segment(2.52+i*.22,2.97+i*.22,t);
    const fade=segment(3.43+i*.06,3.9+i*.05,t);
    reveal(copy,enter*(1-fade));
    copy.style.translate='0 '+((1-enter)*80-fade*h*.42-(t-3)*h*.09)+'px';
  }
  reveal(result,show);
  result.style.translate='0 '+(1-show)*50+'px';
  reveal(skip,segment(2.38,2.73,t)*(1-show));
  if(!reduced&&t<5.85&&document.visibilityState==='visible'&&scene)request();
}

function request(){
  if(!frameId)frameId=requestAnimationFrame(tick);
}
function tick(now){
  frameId=0;
  if(!ready)return;
  px+=(targetX-px)*.078;
  py+=(targetY-py)*.078;
  const target=clamp(window.scrollY/length)*5.85;
  const elapsed=now-(previousTime??now);
  previousTime=now;
  if(scrollFrame===undefined||Math.abs(target-scrollFrame)>.62||motion.matches||!mouse.matches)scrollFrame=target;
  else scrollFrame=mix(scrollFrame,target,1-Math.exp(-elapsed/67));
  if(Math.abs(target-scrollFrame)<.0008)scrollFrame=target;
  else request();
  if(window.scrollY<=story.offsetHeight)drawStory(scrollFrame,now);
  belowFold();
}
screen.addEventListener('pointermove',event=>{
  if(!mouse.matches||motion.matches)return;
  targetX=event.clientX/w*2-1;
  targetY=event.clientY/h*2-1;
  request();
});
screen.addEventListener('pointerleave',()=>{targetX=targetY=0;request()});
window.addEventListener('resize',resize);
window.addEventListener('scroll',request,{passive:true});
document.addEventListener('visibilitychange',request);
motion.addEventListener('change',resize);

const cards=all('.category');
const quote=one('#line-quote');
const rail=one('.rail');
const catalog=one('.catalog');
const showcase=one('.showcase');
let selected=0;
let scrollSelection=0;
let manual=false;
function arrange(active=selected,tx=0,ty=0){
  cards.forEach((card,i)=>{
    const delta=(i-selected+5)%4-1;
    const distance=Math.abs(delta);
    if(Math.abs(Number(card.dataset.offset)-delta)>1){
      card.classList.add('warp');
      requestAnimationFrame(()=>requestAnimationFrame(()=>card.classList.remove('warp')));
    }
    card.dataset.offset=delta;
    const tilt=i===active?tx:0;
    const incline=i===active?ty:0;
    card.style.zIndex=String(4-distance);
    card.style.opacity=distance>=2?'0':'1';
    card.style.visibility=distance>=2?'hidden':'visible';
    card.style.transform='translateX('+delta*109+'%) translateZ('+(-distance*3)+'vw) rotateY('+(-delta*14+tilt)+'deg) rotateX('+incline+'deg)';
  });
}
let distortion;
function select(n,animate=true,user=true){
  manual=user;
  selected=(n+cards.length)%cards.length;
  arrange();
  const card=cards[selected];
  cards.forEach((item,i)=>item.setAttribute('aria-pressed',String(i===selected)));
  const desc=one('#category-desc');
  desc.textContent=card.dataset.desc;
  link(quote,'Olá, Moba! Quero fazer uma cotação. Minha linha de interesse é '+card.dataset.name+'.');
  if(!animate||motion.matches)return;
  desc.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:510});
  cancelAnimationFrame(distortion);
  const displacement=one('#lens feDisplacementMap');
  const start=performance.now();
  const images=all('.category img');
  for(const img of images)img.style.filter='url(#lens)';
  function refract(now){
    const phase=clamp((now-start)/710);
    displacement.setAttribute('scale',String(75*Math.sin(phase*Math.PI)));
    if(phase<1)distortion=requestAnimationFrame(refract);
    else for(const img of images)img.style.filter='';
  }
  distortion=requestAnimationFrame(refract);
}
select(0,false,false);
one('.prev').onclick=()=>select(selected-1);
one('.forward').onclick=()=>select(selected+1);
let startX=0,dragged=false;
rail.addEventListener('pointerdown',e=>{startX=e.clientX;dragged=false});
rail.addEventListener('pointerup',e=>{
  const dx=e.clientX-startX;
  if(Math.abs(dx)>45){dragged=true;select(selected-Math.sign(dx))}
});
rail.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    select(selected+(e.key==='ArrowLeft'?-1:1));
    cards[selected].focus({preventScroll:true});
  }
});
cards.forEach((card,i)=>{
  card.onclick=event=>{
    if(dragged&&event.detail)return;
    if(i===selected)quote.click();
    else select(i);
  };
  card.onpointermove=e=>{
    if(!mouse.matches||motion.matches)return;
    const b=card.getBoundingClientRect();
    arrange(i,(e.clientX-b.left-b.width/2)/27,(b.top+b.height/2-e.clientY)/27);
  };
  card.onpointerleave=()=>arrange();
});
all('.magnet').forEach(button=>{
  button.addEventListener('pointermove',event=>{
    if(!mouse.matches||motion.matches)return;
    const rect=button.getBoundingClientRect();
    const dx=(event.clientX-rect.left-rect.width/2)*.12;
    const dy=(event.clientY-rect.top-rect.height/2)*.25;
    button.style.transform='translate('+dx+'px,'+dy+'px)';
  });
  button.onpointerleave=()=>button.style.transform='';
});
const obs=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    entry.target.classList.add('shown');
    obs.unobserve(entry.target);
  }
},{threshold:.12});
all('.reveal').forEach(element=>obs.observe(element));

// Build a contour layer from the storefront and erode it with a granular edge.
const photo=one('.store-photo img');
const drawing=one('.store-photo canvas');
const ctx=drawing.getContext('2d');
let sketch,grains,previous=-1;
function trace(){
  if(motion.matches||!photo.naturalWidth)return;
  const width=drawing.width=900;
  const height=drawing.height=600;
  ctx.drawImage(photo,0,0,width,height);
  sketch=ctx.getImageData(0,0,width,height);
  const data=sketch.data;
  const lum=new Float32Array(width*height);
  grains=new Float32Array(lum.length);
  for(let i=0;i<lum.length;i++){
    lum[i]=(data[i*4]+data[i*4+1]+data[i*4+2])/3;
    grains[i]=i/width/height+.13*Math.random()+.05*Math.sin(i%width*.008);
  }
  for(let i=0;i<lum.length;i++){
    const grad=Math.abs(lum[i]-lum[i+1])+Math.abs(lum[i]-lum[i+width]);
    const ink=clamp(grad*.014);
    data[i*4]=249-ink*235;
    data[i*4+1]=246-ink*192;
    data[i*4+2]=231-ink*150;
  }
  request();
}
if(photo.complete)trace();
else photo.addEventListener('load',trace);
const panels=all('.stack article');
const about=one('.about');
const floating=one('.floating');
const footer=one('footer');
function belowFold(){
  const top=about.getBoundingClientRect().top;
  const foot=footer.getBoundingClientRect().top;
  floating.classList.toggle('visible',window.scrollY>length+h*.8&&foot>h*.5);
  if(motion.matches){drawing.hidden=true;return}
  const shelfTop=catalog.getBoundingClientRect().top;
  if(shelfTop>h||shelfTop<-catalog.offsetHeight)manual=false;
  if(!manual&&catalog.offsetHeight>2*h){
    const nextSelection=Math.round(3*step(0,1.65,-shelfTop/h));
    if(scrollSelection!==nextSelection||selected!==nextSelection){
      scrollSelection=nextSelection;
      select(nextSelection,Math.abs(shelfTop/h)<2,false);
    }
  }
  drawing.hidden=false;
  if(top<h&&top>-about.offsetHeight){
    const p=step(h,.02*h,top);
    photo.style.translate=drawing.style.translate='0 '+(1-p)*-2+'%';
    if(sketch&&Math.abs(p-previous)>.002){
      previous=p;
      for(let i=0;i<grains.length;i++)sketch.data[4*i+3]=255*clamp((grains[i]+.08-p*1.4)*17);
      ctx.putImageData(sketch,0,0);
    }
  }
  panels.slice(0,-1).forEach((panel,i)=>{
    const p=segment(h,.18*h,panels[i+1].getBoundingClientRect().top);
    panel.style.scale=1-p*.057;
    panel.style.filter='brightness('+(1-.15*p)+')';
  });
  if(foot<h)one('.last-wave').style.translate='0 '+(foot/h*14)+'%';
}

async function init(){
  await Promise.allSettled([document.fonts.load('400 80px Anton'),document.fonts.load('800 42px Manrope')]);
  try{scene=createScene(one('.art'))}catch(error){console.warn(error)}
  scene?.canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    event.currentTarget.remove();
    scene=null;
    request();
  });
  ready=true;
  begin=performance.now();
  resize();
}
init();
