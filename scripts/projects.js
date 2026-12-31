/* Projects: language filter chips and project cards (content lives in scripts/data.js).
   The chips only appear once there are projects in more than one language. */
{
const langs=['All',...new Set(PROJECTS.map(p=>p.lang))];let pick='All';
const filters=$('#filters'),cards=$('#cards');
const drawF=()=>{
  filters.hidden=langs.length<3;
  filters.innerHTML=langs.map(t=>`<button class="chip" aria-pressed="${t===pick}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
};
const card=p=>`<article class="card glass">
  ${p.img?`<div class="thumb${p.frame==='terminal'?' term':''}"><img src="${esc(p.img)}" alt="${esc(p.alt||'')}" loading="lazy"></div>`:''}
  <div class="body">
    <div class="meta"><span class="lang">${esc(p.lang)}</span><span class="year">${esc(p.year)}</span></div>
    <h3>${esc(p.title)}</h3>
    <p>${esc(p.blurb)}</p>
    <div class="stack">${(p.stack||[]).map(s=>`<span>${esc(s)}</span>`).join('')}</div>
    <div class="plinks">
      ${p.live?`<a class="repo" href="${esc(p.live)}" target="_blank" rel="noopener">Visit the live site</a>`:''}
      ${p.repo?`<a class="repo" href="${esc(p.repo)}" target="_blank" rel="noopener">View the code on GitHub</a>`:''}
    </div>
  </div>
</article>`;
const drawP=()=>{const list=PROJECTS.filter(p=>pick==='All'||p.lang===pick);
  cards.innerHTML=list.length?list.map(card).join(''):'<div class="empty">Projects are on the way.</div>';
  if(!still)$$('.card').forEach(c=>{c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(800px) rotateY(${x*6}deg) rotateX(${-y*6}deg) translateY(-4px)`});c.addEventListener('pointerleave',()=>c.style.transform='')});
};
filters.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;pick=b.dataset.t;drawF();drawP()});
drawF();drawP();
}
