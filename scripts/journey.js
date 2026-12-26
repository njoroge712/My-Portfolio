/* Journey: open and close the lesson on each stop */
{
$$('.stop button').forEach(b=>b.addEventListener('click',()=>{
  const s=b.closest('.stop'),o=s.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=o?'Close the lesson':'Open the lesson';
  setTimeout(()=>dispatchEvent(new Event('resize')),320);  // re-place the route line once the card has finished growing
}));
}
