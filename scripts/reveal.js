/* Reveal on view: fade .reveal elements in as they scroll into sight */
{
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{threshold:.15});
$$('.reveal').forEach(el=>io.observe(el));
}
