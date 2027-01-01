/* Loading screen (styles in Styles/loader.css). The script in <head> decides whether it shows, by adding
   html.loading, and takes it away after 7s whatever happens here, so the page can never get stuck behind it.
   Steps: wait for fonts (at most 0.8s) → "Njoroge" rises in → "John Muroki" types out → wait for the hero photo
   and fonts (until 4s after the start at most) → "Njoroge" glides onto the hero title and the screen clears. */
{
const root=document.documentElement,L=$('#loader');
if(L&&root.classList.contains('loading')){
  const word=$('#lword'),sub=$('#lsub'),h1=$('.hero h1'),img=$('#heroimg');
  const NAME='John Muroki',CAP=4000,t0=performance.now();
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const until=(p,ms)=>Promise.race([p,wait(ms)]);
  const fonts=document.fonts?document.fonts.ready:Promise.resolve();
  const photo=img.complete?Promise.resolve():new Promise(r=>{img.addEventListener('load',r,{once:true});img.addEventListener('error',r,{once:true})});
  // where the text itself is drawn (not the element box), so both words line up glyph for glyph
  const textRect=el=>{const r=document.createRange();r.selectNodeContents(el);return r.getBoundingClientRect()};
  const finish=()=>{root.classList.remove('loading');L.remove();try{sessionStorage.setItem('loaded','1')}catch(e){}};
  (async()=>{
    await until(fonts,800);
    L.classList.add('in');
    if(still)sub.textContent=NAME;
    else{
      await wait(600);
      for(let i=1;i<=NAME.length;i++){sub.textContent=NAME.slice(0,i);await wait(NAME[i-1]===' '?140:65)}
    }
    await wait(350);
    await until(Promise.all([fonts,photo]),Math.max(0,CAP-(performance.now()-t0)));
    if(!root.classList.contains('loading')){L.remove();return}  // the 7s safety net already fired
    if(still){root.classList.remove('loading');L.classList.add('fade');await wait(450);finish();return}
    const a=textRect(word),b=textRect(h1);
    L.classList.add('out');
    word.style.transform=`translate(${b.left-a.left}px,${b.top-a.top}px) scale(${b.width/a.width})`;
    await wait(900);
    finish();
  })();
}
}
