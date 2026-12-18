/* Mission: stats count-up, obstacles accordion, typewriter letter */
{
/* stats count-up */
const statIO=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;statIO.disconnect();
  $$('#stat .track i').forEach(i=>i.style.width=i.dataset.w+'%');
  $$('#stat b').forEach(b=>{const n=+b.dataset.n,t0=performance.now(),d=still?0:1600;
    const step=t=>{const k=d?Math.min(1,(t-t0)/d):1;b.textContent=Math.round(n*(1-(1-k)**3))+'%';if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)});
},{threshold:.4});
statIO.observe($('#stat'));

/* obstacles */
$$('#chal button').forEach(b=>b.addEventListener('click',()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')));

/* typewriter letter */
const quote=$('#type').getAttribute('aria-label'),typed=$('#typed');
const typeIO=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;typeIO.disconnect();
  if(still){typed.textContent='“'+quote+'”';return}
  let i=0;const full='“'+quote+'”';const tick=()=>{typed.textContent=full.slice(0,++i);if(i<full.length)setTimeout(tick,full[i-1]===','?260:32)};tick();
},{threshold:.5});
typeIO.observe($('#letter'));
}
