/* Hero: photo follows the pointer a little */
{
const himg=$('#heroimg');
if(!still){
  $('.hero').addEventListener('pointermove',e=>{
    const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    himg.style.transform=`scale(1.08) translate(${-x*16}px,${-y*10}px)`;
  });
}
}
