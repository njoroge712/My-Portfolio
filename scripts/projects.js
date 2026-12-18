/* Projects: filter chips and cards (content lives in scripts/data.js) */
{
const types=['All',...new Set(PROJECTS.map(p=>p.type))];let pick='All';
const filters=$('#filters'),cards=$('#cards');
const drawF=()=>{filters.innerHTML=types.map(t=>`<button class="chip" aria-pressed="${t===pick}" data-t="${esc(t)}">${esc(t)}</button>`).join('')};
const drawP=()=>{const list=PROJECTS.filter(p=>pick==='All'||p.type===pick);
  cards.innerHTML=list.length?list.map(p=>`<article class="card"><div class="thumb" style="background:${esc(p.color)}">${esc(p.mark)}</div><div class="body"><div class="tag">${esc(p.type)}</div><h3>${esc(p.title)}</h3><p>${esc(p.blurb)}</p><div class="stack">${p.stack.map(s=>`<span>${esc(s)}</span>`).join('')}</div></div></article>`).join(''):'<div class="empty">Projects are on the way.</div>';
  if(!still)$$('.card').forEach(c=>{c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(800px) rotateY(${x*8}deg) rotateX(${-y*8}deg) translateY(-4px)`});c.addEventListener('pointerleave',()=>c.style.transform='')});
};
filters.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;pick=b.dataset.t;drawF();drawP()});
drawF();drawP();
}
