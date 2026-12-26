/* Scrolling: shared scroll UI (progress bar, solid nav, journey route fill, active link),
   the panoramic scroll engine, and a plain vertical fallback for reduced motion. */
{
const nav=$('#nav'),bar=$('#bar');
const fillr=$('#fillr'),jr=$('#road'),jsec=$('#journey'),stops=$$('#road .stop');
/* Journey route: the line runs from the first dot to the last, and the fill follows a "reading line".
   The reading line starts 60% down the screen and slides to the bottom edge as the section is scrolled
   through, so the last stop is always reached by the time the section ends (the old version measured
   against a fixed 60% line, which a tall section's last stops never crossed). */
const road=()=>{
  if(!stops.length)return;
  const dot=s=>s.offsetTop+s.clientTop+parseFloat(getComputedStyle(s,'::after').top)+9;  // dot centre, in road px
  const ds=stops.map(dot),a=ds[0],z=ds[ds.length-1];
  jr.style.setProperty('--a',a+'px');jr.style.setProperty('--len',(z-a)+'px');
  const vh=innerHeight,sr=jsec.getBoundingClientRect();
  let end=0;
  if(Math.abs(sr.left)<1){  // only once the journey has arrived on screen (not while it waits off to the side)
    const span=sr.height-vh,t=span>0?Math.min(1,Math.max(0,-sr.top/span)):(sr.top<=0?1:0);
    end=vh*(.6+.4*t)-jr.getBoundingClientRect().top;
  }
  fillr.style.height=Math.max(0,Math.min(z,end)-a)+'px';
  stops.forEach((s,i)=>s.classList.toggle('on',ds[i]<=end+1));
};
const ui=(pos,max,curId)=>{
  bar.style.width=(max>0?Math.min(1,pos/max)*100:0)+'%';
  nav.classList.toggle('solid',pos>40);
  road();
  for(const a of $$('.links a'))a.classList.toggle('on',a.getAttribute('href')==='#'+curId);
};

/* ===== Panoramic scroll engine (modelled on the Panoramic Framer template) =====
   Vertical scroll drives the story sideways: each next section is cut into four horizontal strips
   (background and all) that slide in from the right one after another and lock together as it
   arrives, while the section they cover darkens and shows between them. Sections taller than the screen scroll up inside their panel first. */
/* Each strip runs its own slide, started a little later than the one before it in ORDER
   (0 = first to move). LAG is how much of the slide the last strip waits before it sets off. */
const DESKTOP={ORDER:[0,2,4,3],LAG:.4,SLIDE:1.2,SMOOTH:.04};  // strip order · stagger · scroll per slide (screens) · glide
const PHONE  ={ORDER:[0,2,4,3],LAG:.3,SLIDE:.6, SMOOTH:.06};
const easeOut=t=>1-(1-t)*(1-t)*(1-t);
const DARKEN=.8, BANDS=4;
const pano=$('#pano'),root=document.documentElement;
const clamp=v=>v<0?0:v>1?1:v;
let panels=[],cfg=DESKTOP,vh=0,cw=0,S=0,total=0,cur=0,raf=0,spacer=null;

const idOf=o=>o.inner.id||(o.inner.querySelector('section[id]')||{}).id||'';
const measure=()=>{
  vh=innerHeight;cw=root.clientWidth;cfg=cw>=810?DESKTOP:PHONE;S=cfg.SLIDE*vh;
  let t=0;
  panels.forEach((o,i)=>{if(i){o.ss=t;t+=S}o.ds=t;o.dw=Math.max(0,o.inner.offsetHeight-vh);t+=o.dw});
  total=t;spacer.style.height=(total+vh)+'px';
};
const dropBands=o=>{if(o.bands){o.bands.remove();o.bands=null}o.inner.style.visibility=''};
const makeBands=o=>{
  // everything in the first screen of the incoming panel is already "revealed" — the strips are the reveal
  const top=o.inner.getBoundingClientRect().top;
  o.inner.querySelectorAll('.reveal').forEach(el=>{if(el.getBoundingClientRect().top-top<vh)el.classList.add('in')});
  const layer=document.createElement('div');layer.className='bands';layer.inert=true;layer.setAttribute('aria-hidden','true');
  o.bandEls=[];
  for(let b=0;b<BANDS;b++){
    const bnd=document.createElement('div');bnd.className='bnd';bnd.style.top=b*100/BANDS+'%';
    const sl=document.createElement('div');sl.className='slice';sl.style.top=-b*100+'%';
    const c=o.inner.cloneNode(true);c.style.transform='';c.style.visibility='';  // ids kept so #section styles apply; copy is inert and temporary
    c.querySelectorAll('.reveal').forEach(n=>n.classList.add('in'));
    sl.appendChild(c);bnd.appendChild(sl);layer.appendChild(bnd);o.bandEls.push(bnd);
  }
  o.p.appendChild(layer);o.bands=layer;
};
const render=pos=>{
  let curI=0;
  panels.forEach((o,i)=>{
    const lp=i?clamp((pos-o.ss)/S):1;
    const y=Math.min(Math.max(pos-o.ds,0),o.dw);
    o.inner.style.transform=y?`translate3d(0,${-y}px,0)`:'';
    const moving=i&&lp>0&&lp<1;
    // waiting off to the right / arrived: the panel moves as one piece. In transit it stays put and goes
    // see-through, and only its strips move, so the whole section (background included) arrives in strips.
    o.p.style.transform=lp===0?`translate3d(${cw}px,0,0)`:'';
    if(o.p.classList.contains('moving')!==!!moving)o.p.classList.toggle('moving',!!moving);
    if(moving){
      if(!o.bands)makeBands(o);
      o.inner.style.visibility='hidden';
      const top=Math.max(...cfg.ORDER),run=1-cfg.LAG;
      o.bandEls.forEach((b,k)=>{
        const sp=easeOut(clamp((lp-(cfg.ORDER[k]||0)/top*cfg.LAG)/run));
        b.style.transform=sp<1?`translate3d(${(1-sp)*cw}px,0,0)`:'';
      });
    }else if(o.bands)dropBands(o);
    const nx=panels[i+1],k=nx?clamp((pos-nx.ss)/S):0;
    o.p.style.filter=k>0?`brightness(${1-DARKEN*k})`:'';
    const gone=lp===0||k===1;if(o.p.inert!==gone)o.p.inert=gone;
    if(!i||pos>=o.ss+S*.5)curI=i;
  });
  ui(pos,total,idOf(panels[curI]));
};
const loop=()=>{
  const target=scrollY;cur+=(target-cur)*cfg.SMOOTH;
  if(Math.abs(target-cur)<.08)cur=target;
  render(cur);
  raf=cur===target?0:requestAnimationFrame(loop);
};
const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};

if(still){
  /* reduced motion: a normal vertical page */
  const onScroll=()=>{let id='';for(const s of $$('section[id]'))if(s.getBoundingClientRect().top<innerHeight*.4)id=s.id;ui(scrollY,root.scrollHeight-innerHeight,id)};
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
}else{
  root.classList.add('pano');
  panels=[...pano.children].map(inner=>{
    const p=document.createElement('div');p.className='panel';inner.classList.add('inner');
    pano.insertBefore(p,inner);p.appendChild(inner);return {p,inner,bands:null};
  });
  spacer=document.createElement('div');spacer.setAttribute('aria-hidden','true');document.body.appendChild(spacer);
  measure();
  const go=id=>{const i=panels.findIndex(o=>o.inner.id===id||o.inner.querySelector('#'+CSS.escape(id)));if(i<0)return false;scrollTo(0,panels[i].ds);kick();return true};
  if(location.hash)go(location.hash.slice(1));
  cur=scrollY;render(cur);
  addEventListener('scroll',kick,{passive:true});
  let rq=0;const remeasure=()=>{if(rq)return;rq=requestAnimationFrame(()=>{rq=0;
    // keep the visitor's place: remember where they are relative to the current panel's start
    const y=scrollY;let k=0;panels.forEach((o,i)=>{if(y>=(i?o.ss:0))k=i});
    const base=o=>panels.indexOf(o)?o.ss:0,dy=y-base(panels[k]),dc=cur-base(panels[k]);
    panels.forEach(dropBands);measure();
    const ny=base(panels[k])+dy;if(Math.abs(ny-y)>.5)scrollTo(0,ny);
    cur=base(panels[k])+dc;render(cur);kick()})};
  addEventListener('resize',remeasure);
  const ro=new ResizeObserver(remeasure);panels.forEach(o=>ro.observe(o.inner));
  /* in-page links jump to the right panel; the glide animates the trip */
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');if(!a)return;
    const id=a.getAttribute('href').slice(1)||'top';
    if(go(id)){e.preventDefault();history.replaceState(null,'','#'+id)}
  });
}
}
