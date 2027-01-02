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
   Each next section is cut into strips (background and all) that arrive one after another and lock
   together, while the section they cover darkens and shows between them. Sections taller than the
   screen scroll up inside their panel first.

   STRIPS switches the look:
     'rows'    — four horizontal strips slide in from the right (the original sideways panorama)
     'columns' — vertical columns rise from below in a left-to-right wave, following the scroll direction
   Add ?strips=rows or ?strips=columns to the page address to compare without editing this file. */
const STRIPS_DEFAULT='columns';
const STRIPS=(()=>{const q=new URLSearchParams(location.search).get('strips');return q==='rows'||q==='columns'?q:STRIPS_DEFAULT})();
/* Per layout: N strips; each runs its own slide, started a little later than the one before it in ORDER
   (0 = first to move). LAG is how much of the slide the last strip waits before it sets off. */
const LAYOUTS={
  rows:   {DESKTOP:{N:4,ORDER:[0,2,4,3],LAG:.4},           PHONE:{N:4,ORDER:[0,2,4,3],LAG:.3}},
  columns:{DESKTOP:{N:6,ORDER:[0,1,2,3,4,5],LAG:.45},      PHONE:{N:4,ORDER:[0,1,2,3],LAG:.35}}  // fewer on phones: every strip is a full copy of the section
};
const COLS=STRIPS==='columns';
/* GLIDE is how quickly the picture catches up with the scrollbar, as a time constant in ms: about 7×GLIDE
   to settle fully (≈0.6s), the same on any screen refresh rate. SNAP_GLIDE is a calmer one for snapping. */
const DESKTOP={...LAYOUTS[STRIPS].DESKTOP,SLIDE:1.2,GLIDE:85};  // strips · scroll per slide (screens) · glide
const PHONE  ={...LAYOUTS[STRIPS].PHONE,  SLIDE:.6, GLIDE:70};
const SNAP_GLIDE=130, SNAP_IDLE=150, SNAP_DEADZONE=.06;
const easeOut=t=>1-(1-t)*(1-t)*(1-t);
const DARKEN=.8;
const pano=$('#pano'),root=document.documentElement;
const clamp=v=>v<0?0:v>1?1:v;
let panels=[],cfg=DESKTOP,vh=0,cw=0,S=0,total=0,cur=0,raf=0,spacer=null,last=0,snapping=false;

const idOf=o=>o.inner.id||(o.inner.querySelector('section[id]')||{}).id||'';
const measure=()=>{
  vh=innerHeight;cw=root.clientWidth;cfg=cw>=810?DESKTOP:PHONE;S=Math.round(cfg.SLIDE*vh);  // whole px: the browser scrolls in whole px, so every rest point must be reachable exactly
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
  o.bandEls=[];o.travel=COLS?vh:cw;  // distance a strip travels: the screen's height for columns, its width for rows
  const N=cfg.N,sz=100/N+'%';
  for(let b=0;b<N;b++){
    // each strip is a window onto a full-size copy of the section, offset so the strips tile the screen
    const bnd=document.createElement('div');bnd.className='bnd';
    const sl=document.createElement('div');sl.className='slice';
    if(COLS){bnd.style.cssText=`left:${b*100/N}%;top:0;width:${sz};height:100%`;sl.style.cssText=`left:${-b*100}%;top:0;width:${N*100}%;height:100%`}
    else{bnd.style.cssText=`top:${b*100/N}%;left:0;height:${sz};width:100%`;sl.style.cssText=`top:${-b*100}%;left:0;height:${N*100}%;width:100%`}
    const c=o.inner.cloneNode(true);c.style.transform='';c.style.visibility='';  // ids kept so #section styles apply; copy is inert and temporary
    c.querySelectorAll('.reveal').forEach(n=>n.classList.add('in'));
    sl.appendChild(c);bnd.appendChild(sl);layer.appendChild(bnd);o.bandEls.push(bnd);
  }
  o.p.appendChild(layer);o.bands=layer;
};
const render=pos=>{
  let curI=0;
  panels.forEach((o,i)=>{
    let lp=i?clamp((pos-o.ss)/S):1;if(lp<.002)lp=0;else if(lp>.998)lp=1;  // sub-pixel leftovers count as arrived / not started
    const y=Math.min(Math.max(pos-o.ds,0),o.dw);
    o.inner.style.transform=y?`translate3d(0,${-y}px,0)`:'';
    const moving=i&&lp>0&&lp<1;
    // waiting off-screen (right for rows, below for columns) / arrived: the panel moves as one piece. In transit
    // it stays put and goes see-through, and only its strips move, so the whole section arrives in strips.
    o.p.style.transform=lp===0?(COLS?`translate3d(0,${vh}px,0)`:`translate3d(${cw}px,0,0)`):'';
    if(o.p.classList.contains('moving')!==!!moving)o.p.classList.toggle('moving',!!moving);
    if(moving){
      if(!o.bands)makeBands(o);
      o.inner.style.visibility='hidden';
      const top=Math.max(...cfg.ORDER),run=1-cfg.LAG;
      o.bandEls.forEach((b,k)=>{
        const sp=easeOut(clamp((lp-(cfg.ORDER[k]||0)/top*cfg.LAG)/run));
        const d=(1-sp)*o.travel;
        b.style.transform=sp<1?(COLS?`translate3d(0,${d}px,0)`:`translate3d(${d}px,0,0)`):'';
      });
    }else if(o.bands)dropBands(o);
    const nx=panels[i+1];let k=nx?clamp((pos-nx.ss)/S):0;if(k>.998)k=1;
    o.p.style.filter=k>0?`brightness(${1-DARKEN*k})`:'';
    const gone=lp===0||k===1;if(o.p.inert!==gone)o.p.inert=gone;
    if(!i||pos>=o.ss+S*.5)curI=i;
  });
  ui(pos,total,idOf(panels[curI]));
};
const loop=now=>{
  const target=scrollY,dt=Math.min(64,last?now-last:16);last=now;
  cur+=(target-cur)*(1-Math.exp(-dt/(snapping?SNAP_GLIDE:cfg.GLIDE)));
  if(Math.abs(target-cur)<.5)cur=target;
  render(cur);
  if(cur===target){raf=0;last=0;snapping=false}else raf=requestAnimationFrame(loop);
};
const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};

/* ===== Snap to rest =====
   The page never rests part-way through a transition: that's where it looks like one section but the
   other one is live. Once scrolling has stopped for SNAP_IDLE ms, a half-done transition is finished in
   the direction you were scrolling (so one notch of the wheel is enough to move on), unless you only
   nudged it by less than SNAP_DEADZONE, in which case it settles back. Never while a finger is down. */
const transitAt=y=>panels.find((o,i)=>i&&y>o.ss&&y<o.ss+S);
const snapTo=y=>{snapping=true;scrollTo(0,y);kick()};
let idle=0,lastY=0,dir=1,touching=false;
const onScrollSnap=()=>{
  const y=scrollY;if(y!==lastY){dir=y>lastY?1:-1;lastY=y}
  clearTimeout(idle);if(!touching)idle=setTimeout(settle,SNAP_IDLE);
};
const settle=()=>{
  const y=scrollY,o=transitAt(y);if(!o)return;
  const lp=(y-o.ss)/S;
  const forward=dir>0?lp>SNAP_DEADZONE:lp>1-SNAP_DEADZONE;
  snapTo(forward?o.ss+S:o.ss);
};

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
  lastY=scrollY;addEventListener('scroll',onScrollSnap,{passive:true});
  addEventListener('touchstart',()=>{touching=true;clearTimeout(idle)},{passive:true});
  const lift=()=>{touching=false;clearTimeout(idle);idle=setTimeout(settle,SNAP_IDLE)};
  addEventListener('touchend',lift,{passive:true});addEventListener('touchcancel',lift,{passive:true});
  /* click blocking: a section in transit catches every click (see .panel.moving in panorama.css), so nothing
     hidden underneath gets pressed; a click there simply finishes the transition instead. */
  pano.addEventListener('click',e=>{
    const p=e.target.closest('.panel.moving');if(!p)return;
    e.preventDefault();e.stopPropagation();
    clearTimeout(idle);settle();  // same rule as stopping: carry on in the direction you were scrolling
  },true);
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
