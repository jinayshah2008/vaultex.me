// Two spur gears. All profile dimensions share the same module.
(() => {
  const canvas = document.querySelector('#gears');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const tau = Math.PI*2, m = 11.2, pressure = Math.PI/9;
  const incline = .78, angle = .645, depth = 23;
  const ink = '#21231f';
  let paper = '#f8f8f4';
  const frame = document.querySelector('.mechanism');
  const play = document.querySelector('#motion');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const polar = (r,a) => [r*Math.cos(a),r*Math.sin(a)];
  const circle = (x,y,r) => {
    const path=new Path2D();
    path.arc(x,y,r,0,tau); path.closePath(); return path;
  };
  function profile(n) {
    const r = m*n/2, rb=r*Math.cos(pressure), root=r-m*1.23, tip=r+m;
    const inv = x => Math.tan(x)-x;
    function flank(s) {
      return Math.PI/(2*n) + inv(pressure) - inv(Math.acos(Math.min(1,rb/s))) - .001;
    }
    const pts=[];
    for(let i=0; i<n; i++) {
      const a=tau*i/n;
      const p=(dist,t)=>pts.push(polar(dist,a+t));
      const f=flank(rb);
      p(root,-Math.PI/n); p(root,-f-.014); p(root+1,-f-.006);
      for(let k=0;k<=7;k++){
        const rr=rb+(tip-rb)*k/7; p(rr,-flank(rr));
      }
      p(tip,0);
      for(let k=7;k>=0;k--){
        const rr=rb+(tip-rb)*k/7; p(rr,flank(rr));
      }
      p(root+1,f+.006);p(root,f+.014);
    }
    const path = new Path2D();
    pts.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
    path.closePath();
    return {path,pts,r};
  }
  const big = profile(30), small = profile(20);
  function gradient(x,y,x2,y2,colors) {
    const g=ctx.createLinearGradient(x,y,x2,y2);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c)); return g;
  }
  function draw(shape,fill,stroke=ink,w=1.1){
    if(fill){ctx.fillStyle=fill;ctx.fill(shape,'evenodd');}
    if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke(shape);}
  }
  function rim(x,y,r,color,w=1){draw(circle(x,y,r),null,color,w);}
  // Cut through the plate. The rear opening is offset by the plate depth.
  function hole(x,y,r,d,orange=false) {
    const path=circle(x,y,r);
    ctx.save();ctx.clip(path);
    draw(path,gradient(x-r,y,x+r,y,orange?['#6a220e','#8c2e0a','#e35a1c','#5e1c09']:['#353734','#747772','#a0a19b','#4d504d','#242622']),null);
    draw(circle(x,y+d/incline,r),paper,ink,.95);
    ctx.restore();draw(path,null,ink,1.4);
    rim(x,y,r+2.3,orange?'#99360d':'#797c74',.9);
    rim(x,y+.8,r+3.2,orange?'#ffb287':'#ffffff',1.25);
  }
  function wheel(g,cx,cy,t,orange) {
    const {r,path,pts}=g;
    const face = orange?['#ff9261','#ff7231','#fe5b1b','#ec4b12','#fc6a27']:['#fefdf7','#dbddd6','#fafaf8','#cecec7','#f1f1eb'];
    const dark=orange?'#842006':'#383b38';
    const edge=orange?'#af360a':'#6e736f';
    const top=orange?'#ff803d':'#e9eae5';
    const c=Math.cos(t),s=Math.sin(t);
    const shape = new Path2D();
    shape.addPath(path,new DOMMatrix([c,s,-s,c,0,0]));
    const coords=pts.map(([x,y])=>[c*x-s*y,c*y+s*x]);
    const d=depth/incline;
    ctx.save();
    ctx.translate(cx,cy);
    ctx.scale(1,incline);
    ctx.save();ctx.translate(0,d);
    draw(shape,dark,ink,1.55);
    ctx.restore();
    // Project the exposed tooth flanks as actual side faces.
    for(let i=0; i<coords.length;i++){
      const [x,y]=coords[i], [u,v]=coords[(i+1)%coords.length];
      if(u>x) continue;
      const dx=u-x, dy=v-y;
      const diffuse=.5+.5*(-dy-.32*dx)/(Math.hypot(dx,dy)||1);
      const tint=orange?'hsl(16 83% '+(22+diffuse*26)+'%)':'hsl(70 4% '+(24+diffuse*46)+'%)';
      const wall=new Path2D();
      wall.moveTo(x,y);wall.lineTo(u,v);wall.lineTo(u,v+d);wall.lineTo(x,y+d);wall.closePath();
      draw(wall,tint,tint,.9);
      ctx.beginPath();ctx.moveTo(x,y+d);ctx.lineTo(u,v+d);
      ctx.strokeStyle=ink;ctx.lineWidth=1.6;ctx.stroke();
      if([1,3,10,12,19,21].includes(i%22)) {
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+d);ctx.strokeStyle=ink;ctx.lineWidth=.96;ctx.stroke();
      }
    }
    draw(shape,gradient(-r,-r,r,r,face),ink,1.65);
    ctx.save();ctx.clip(shape);
    draw(shape,null,orange?'#ffca92bf':'#ffffffca',4);
    ctx.restore();draw(shape,null,ink,1.2);
    const rr=r-2.25*m;
    rim(0,0,r-1.62*m,edge,.8);
    draw(circle(0,0,rr),gradient(-r,-r,r,r,[edge,top,top,face[3]]),ink,1.35);
    draw(circle(0,5,rr-3),gradient(-r*.7,-r,r,r,face.slice().reverse()),edge,.85);
    // Fine machining marks on the shoulder.
    for(let i=0;i<4;i++)rim(0,0,rr-7-i*1.8,orange?'#90320059':'#55584e59',.55);
    const holeCount=orange?5:6;
    for(let i=0;i<holeCount;i++) {
      const [x,y]=polar(orange?62:99,t+tau*i/holeCount);
      hole(x,y,orange?14:27,depth-4,orange);
    }
    const boss=orange?34:51;
    rim(0,0,boss+5,edge,.9);
    draw(circle(0,0,boss),dark,ink,1.65);
    ctx.beginPath();ctx.rect(-boss,-14,boss*2,14);
    ctx.fillStyle=gradient(-boss,0,boss,0,[edge,top,dark,edge]);ctx.fill();
    ctx.translate(0,-14);
    draw(circle(0,0,boss),gradient(-boss,-boss,boss,boss,face),ink,1.45);
    rim(0,0,boss-4,edge,1);
    hole(0,0,orange?17:27,depth+11,orange);
    ctx.restore();
  }
  let phase=.035, last=0, raf=0, visible=true, running=!reduce.matches;
  function paint() {
    const deg=Math.floor((phase%tau+tau)%tau*360/tau);
    if(canvas.getAttribute("aria-valuenow")!==String(deg))canvas.setAttribute("aria-valuenow",deg);
    ctx.clearRect(0,0,600,480);
    ctx.lineJoin='round';
    wheel(big,213,177,angle+phase,false);
    wheel(small,213+280*Math.cos(angle),177+incline*280*Math.sin(angle),angle+Math.PI+Math.PI/20-1.5*phase,true);
  }
  function resize(){
    const scale=Math.min(2.75,Math.max(1.5,canvas.clientWidth/600*(devicePixelRatio||1)));
    canvas.width=Math.round(600*scale); canvas.height=Math.round(480*scale);
    ctx.setTransform(canvas.width/600,0,0,canvas.height/480,0,0);paint();
  }
  function tick(now){
    if(now-last>=1000/30-1){
      phase+=Math.min(65,now-last)*.000105; last=now; paint();
    }
    raf=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(raf);
    play.setAttribute('aria-label',running?'Pause gears':'Start gears');
    play.title=play.getAttribute('aria-label');
    play.classList.toggle('stopped',!running);
    if(running && visible && !document.hidden){
      last=performance.now(); raf=requestAnimationFrame(tick);
    }
  }
  play.hidden=false;play.addEventListener('click',()=>{running=!running;sync()});
  reduce.addEventListener('change',()=>{running=!reduce.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(frame);
  new ResizeObserver(resize).observe(canvas);
  // Switch to manual rotation on drag or keyboard input.
  let drag=null;
  function setPhase(next) {
    phase=((next%(tau*2))+tau*2)%(tau*2);
    paint();
  }
  function adjust(degrees) {
    running=false;sync();setPhase(phase+degrees*Math.PI/180);
  }
  canvas.addEventListener('pointerdown',event=>{
    if (!event.isPrimary || event.button!==0) return;
    const rect=canvas.getBoundingClientRect();
    const x=(event.clientX-rect.left)*600/rect.width, y=(event.clientY-rect.top)*480/rect.height;
    const fromSmall=Math.hypot(x-437,(y-308)/incline)<124;
    drag={id:event.pointerId,x:event.clientX,ratio:fromSmall?-2/3:1,angle:phase,width:rect.width,moved:false};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if (!drag || event.pointerId!==drag.id) return;
    const dx=event.clientX-drag.x;
    if(!drag.moved) {
      if(Math.abs(dx)<4)return;
      drag.moved=true;
      drag.angle=phase;
      running=false;sync();
    }
    setPhase(drag.angle+drag.ratio*dx*tau/drag.width);
  });
  function release(event) {
    if(drag && event.pointerId===drag.id) drag=null;
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,release);
  canvas.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    const step=event.shiftKey?30:6;
    const keys={ArrowRight:step,ArrowLeft:-step,ArrowUp:step,ArrowDown:-step};
    if(keys[event.key]){event.preventDefault();adjust(keys[event.key]);}
    if(event.key==='Home'||event.key==='End') {
      event.preventDefault();running=false;sync();setPhase(event.key==='Home'?0:359*Math.PI/180);
    }
    if(event.key===' '||event.key==='Enter'){event.preventDefault();play.click();}
  });
  function refreshPaper(){
    paper=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
    paint();
  }
  window.addEventListener('palettechange',refreshPaper);
  refreshPaper();
  resize();sync();
})();
