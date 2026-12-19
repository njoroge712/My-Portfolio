/* Skills: skill cloud and detail panel (content lives in scripts/data.js) */
{
const cloud=$('#cloud'),detail=$('#detail');
const showS=i=>{const s=SKILLS[i];
  $$('.sk').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  detail.innerHTML=`<div class="g">${esc(s.group)}</div><h3>${esc(s.name)}</h3><p>${esc(s.note)}</p><div class="lvl" aria-hidden="true">${[1,2,3,4,5].map(n=>`<i class="${n<=s.level?'on':''}"></i>`).join('')}</div><span class="lvl-label">Level ${s.level} of 5</span>`};
cloud.innerHTML=SKILLS.map((s,i)=>`<button class="sk" data-i="${i}" aria-pressed="false">${esc(s.name)}</button>`).join('');
cloud.addEventListener('click',e=>{const b=e.target.closest('.sk');if(b)showS(+b.dataset.i)});
showS(0);
}
