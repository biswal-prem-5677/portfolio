/* The masthead sits behind his head like a printed cover, so it is placed from the photo's measurements. */
const HAIR=.138,CHAIR=.945;
export function cover(){
 const c=document.querySelector('.cover');if(!c)return;
 const mast=c.querySelector('.mast'),last=mast.querySelector('.last'),img=c.querySelector('.sitter');
 function place(){
  const W=c.clientWidth,H=c.clientHeight,h=img.offsetHeight||Math.min(H*.91,W*.68),narrow=W<=860;
  const pad=Math.min(56,Math.max(16,W*.034));
  mast.style.setProperty('--mast-size','100px');
  const max=Math.min(W*(narrow?.95:.93),1800),size=Math.min(100*max/last.getBoundingClientRect().width,H*.46);
  mast.style.setProperty('--mast-size',size+'px');
  const width=last.getBoundingClientRect().width,cap=size*.7,headTop=H-h*(1-HAIR);
  c.style.setProperty('--mast-top',Math.max(narrow?62:74,headTop-last.offsetTop-cap*(narrow?.8:.62))+'px');
  mast.style.setProperty('--first-x',(W-width)/2+size*.035+'px');
  c.style.setProperty('--side',Math.max(0,(W-h*CHAIR)/2-pad-8)+'px');
  const foot=(W-h)/2-pad-14;
  c.style.setProperty('--side-foot',Math.max(150,foot)+'px');
  c.classList.toggle('tight',foot<170);
 }
 place();addEventListener('resize',place);document.fonts.ready.then(place);img.complete||img.addEventListener('load',place);
}
