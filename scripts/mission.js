/* Mission: stats count-up, obstacles accordion, typewriter letter */
{
/* stats: the numbers are real from the first frame; only the bars grow in when seen */
const fillBars=()=>$$('#stat .track i').forEach(i=>i.style.width=i.dataset.w+'%');
if(still)fillBars();
else{const statIO=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;statIO.disconnect();fillBars()},{threshold:.4});statIO.observe($('#stat'))}

/* obstacles */
$$('#chal button').forEach(b=>b.addEventListener('click',()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')));

/* typewriter letter (reduced motion: the whole note is there from the start) */
const quote=$('#type').getAttribute('aria-label'),typed=$('#typed');
if(still)typed.textContent='“'+quote+'”';
else{const typeIO=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;typeIO.disconnect();
  let i=0;const full='“'+quote+'”';const tick=()=>{typed.textContent=full.slice(0,++i);if(i<full.length)setTimeout(tick,full[i-1]===','?260:32)};tick();
},{threshold:.5});
typeIO.observe($('#letter'))}
}
