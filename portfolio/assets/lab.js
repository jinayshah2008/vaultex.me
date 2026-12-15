// A horizontal slider-crank, drawn at two SVG units per millimetre.
(() => {
  const root=document.querySelector('#lab');
  const find=selector=>root.querySelector(selector);
  const angle=find('#angle'), play=find('#run'), degrees=find('#degrees');
  const piston=find('#piston'), rod=find('#rod'), wheel=find('#flywheel');
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const length=260, origin=140;
  let radius=60, theta=Number(angle.value), request, last, running=false, visible=false;
  function draw(){
    const a=theta*Math.PI/180;
    const x=origin+radius*Math.cos(a), offset=radius*Math.sin(a);
    // The connecting rod always has the same pin-to-pin length.
    const dx=Math.sqrt(length*length-offset*offset);
    const tilt=Math.atan2(offset,dx)*180/Math.PI;
    piston.setAttribute('transform','translate('+(x+dx)+' 152)');
    rod.setAttribute('transform','translate('+x+' '+(152-offset)+') rotate('+tilt+')');
    wheel.setAttribute('transform','translate(140 152) rotate('+(-theta)+')');
    find('#pointer').setAttribute('cx',x+dx);
    const value=Math.round(theta);
    if(angle.valueAsNumber!==value) angle.value=value;
    if(degrees.textContent!==value+'°') {
      degrees.textContent=value+'°';
      angle.setAttribute('aria-valuetext',value+' degrees');
    }
    angle.style.setProperty('--progress',(theta/3.6)+'%');
  }
  function setRadius(){
    const mm=Number(find('[name="radius"]:checked').value);
    radius=2*mm;
    find('#arm').setAttribute('width',radius+39);
    find('#extent').setAttribute('d','M'+(origin+length-radius)+' 238v35m0-16h'+2*radius+'m0-19v35');
    find('#stroke-label').textContent=mm*2+' mm stroke';
    find('#stroke').textContent=mm*2+' mm';
    draw();
  }
  function tick(now){
    theta=(theta+Math.min(60,now-last)*.085)%360;
    last=now;draw();request=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(request);
    play.setAttribute('aria-label',running?'Pause motion':'Play motion');
    play.title=play.getAttribute('aria-label');
    play.classList.toggle('playing',running);
    if(running&&visible&&!document.hidden){last=performance.now();request=requestAnimationFrame(tick);}
  }
  function pause(){running=false;sync();}
  play.addEventListener('click',()=>{running=!running;sync()});
  angle.addEventListener('pointerdown',pause);
  angle.addEventListener('input',()=>{pause();theta=angle.valueAsNumber;draw();});
  find('#radius').addEventListener('change',setRadius);
  document.addEventListener('visibilitychange',sync);
  reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches)pause()});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(root);
  setRadius();
})();
