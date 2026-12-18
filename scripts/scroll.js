/* Scrolling: shared scroll UI (progress bar, solid nav, journey route fill, active link),
   the panoramic scroll engine, and a plain vertical fallback for reduced motion. */
{
const nav=$('#nav'),bar=$('#bar');
const fillr=$('#fillr'),jr=$('#road');
const ui=(pos,max,curId)=>{
  bar.style.width=(max>0?Math.min(1,pos/max)*100:0)+'%';
  nav.classList.toggle('solid',pos>40);
  const r=jr.getBoundingClientRect(),p=(innerHeight*.6-r.top)/r.height;
  fillr.style.height=Math.max(0,Math.min(1,p))*100+'%';
  for(const a of $$('.links a'))a.classList.toggle('on',a.getAttribute('href')==='#'+curId);
};

/* ===== Panoramic scroll engine (modelled on the Panoramic Framer template) =====
   Vertical scroll drives the story sideways: each next section slides in from the right,
   cut into four strips that fan out and lock together as it arrives, while the section
   it covers darkens. Sections taller than the screen scroll up inside their panel first. */
const DESKTOP={OFF:[0,700,1400,1050],SLIDE:1.2,SMOOTH:.04};  // strip spread px · scroll per slide (screens) · glide
const PHONE  ={OFF:[0,200,400,300], SLIDE:.6, SMOOTH:.06};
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
    const lp=i?clamp((pos-o.ss)/S):1, x=(1-lp)*cw;
    o.p.style.transform=x>.5?`translate3d(${x}px,0,0)`:'';
    const y=Math.min(Math.max(pos-o.ds,0),o.dw);
    o.inner.style.transform=y?`translate3d(0,${-y}px,0)`:'';
    if(i&&lp>0&&lp<1){
      if(!o.bands)makeBands(o);
      o.inner.style.visibility='hidden';
      const amt=clamp(x/cw);
      o.bandEls.forEach((b,k)=>b.style.transform=`translate3d(${(cfg.OFF[k]||0)*amt}px,0,0)`);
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
