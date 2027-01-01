// A moving halftone drawing. All coordinates are in the same 460 x 302 space.
;(()=>{
  const canvas=document.querySelector('#bulb'),button=document.querySelector('#motion')
  const ctx=canvas.getContext('2d')
  if(!ctx){button.hidden=true;return}
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let paused=motion.matches,visible=true,t=0,frame,prev=0,tilt=0,target=0,ink,ground
  const tau=Math.PI*2
  function line(d,w=2,c=ink) {
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(new Path2D(d))
  }
  function fill(d,color=ink){ctx.fillStyle=color;ctx.fill(new Path2D(d))}
  function star(x,y,r,a=0) {
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(r,r)
    fill('M0 -1 Q.08 -.08 1 0 Q.08 .08 0 1 Q-.08 .08 -1 0 Q-.08 -.08 0 -1')
    ctx.restore()
  }
  function draw(){
    const scale=Math.min(canvas.width/460,canvas.height/302)
    ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.translate(canvas.width/2,canvas.height/2)
    ctx.scale(scale*.91,scale*.91);ctx.lineJoin='round';ctx.lineCap='round'
    ctx.translate(0,3*Math.sin(t))
    const bend=Math.sin(t*.65)*.052+tilt
    // Back of the orbit.
    ctx.save();ctx.rotate(-.33+bend*.5)
    ctx.strokeStyle=ink;ctx.lineWidth=1.6
    ctx.beginPath();ctx.ellipse(0,-2,204,48,0,Math.PI,2*Math.PI);ctx.stroke()
    ctx.restore()
    star(146,-94,20+3*Math.sin(t*1.6),t*.08)
    star(176,-75,8);star(-128,96,24+4*Math.cos(t),-.14)
    star(-156,71,8);star(114,76,11+2*Math.sin(t))
    ctx.save()
    ctx.rotate(.39+bend)
    ctx.translate(0,4)
    const shape='M-39 61 C-42 20 -96 12 -96 -43 C-96 -99 -54 -134 0 -134 C55 -134 96 -99 96 -43 C96 12 42 20 39 61 Q0 73 -39 61Z'
    fill(shape,ground)
    ctx.save();ctx.clip(new Path2D(shape))
    // Offset rows of dots describe a spherical surface and a specular highlight.
    ctx.fillStyle=ink;ctx.beginPath()
    for(let row=0;row<55;row++){
      const y=-135+row*3.9
      for(let j=0;j<54;j++){
        const x=(j-26)*3.9+(row%2)*1.95
        const shine=Math.hypot((x+39-tilt*90)*.87,(y+87)*1.15)
        const rim=Math.hypot(x*.98,y+41)
        const r=Math.min(2.9,Math.max(.14,shine*.016+Math.sin((rim+t*7)*.16)*.1+(y+75)*.003+(x*.002)-(rim>88?.88:0)))
        ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,tau)
      }
    }
    ctx.fill()
    line('M-63 -66 Q-54 -89 -32 -99',8,ground)
    line('M-35 67 L-32 39 L-49 -12 Q-50 -34 -34 -25 Q-19 -15 -10 15 Q-2 36 6 14 L16 -31 Q18 -47 31 -40 Q43 -36 37 -17 L19 56',7,ground)
    line('M-35 67 L-32 39 L-49 -12 Q-50 -34 -34 -25 Q-19 -15 -10 15 Q-2 36 6 14 L16 -31 Q18 -47 31 -40 Q43 -36 37 -17 L19 56',2.4)
    ctx.restore()
    line(shape,3)
    for(let i=0;i<3;i++){
      ctx.save();ctx.translate(0,74+i*15);ctx.scale(1-.056*i,1)
      fill('M-36 -5 Q-48 -1 -39 9 Q-35 12 -30 11 L35 3 Q48 0 39 -10 Q37 -12 30 -12Z')
      line('M-34 1 L-17 -1',2.25,ground);ctx.restore()
    }
    fill('M-23 119 L22 114 Q18 131 0 132 Q-17 133 -23 119')
    for(let i=-2;i<=2;i++){
      ctx.save();ctx.translate(0,-40);ctx.rotate(i*.31-1.22)
      line('M0 -113v-'+(i%2?13:23),3.5);ctx.restore()
    }
    ctx.restore()
    // Front of orbit and a small orbiting bead.
    ctx.save();ctx.rotate(-.33+bend*.5)
    ctx.beginPath();ctx.ellipse(0,-2,204,48,0,0,Math.PI)
    ctx.lineWidth=6;ctx.strokeStyle=ground;ctx.stroke()
    ctx.lineWidth=1.6;ctx.strokeStyle=ink;ctx.stroke()
    const a=1.1+.68*Math.sin(t*.91)
    ctx.fillStyle=ink;ctx.beginPath();ctx.arc(204*Math.cos(a),-2+48*Math.sin(a),6,0,tau)
    ctx.lineWidth=3;ctx.strokeStyle=ground;ctx.stroke();ctx.fill();ctx.restore()
  }
  function resize(){
    const rect=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1)
    const ratio=Math.max(dpr,460/Math.max(1,rect.width))
    canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.height*ratio)
    const style=getComputedStyle(canvas)
    ink=style.color;ground=style.backgroundColor
    draw()
  }
  function tick(now){
    if(now-prev>40){
      t+=Math.min(.08,(now-prev)/1000);prev=now;tilt+=(target-tilt)*.15;draw()
    }
    frame=requestAnimationFrame(tick)
  }
  function play(){
    cancelAnimationFrame(frame)
    button.dataset.paused=String(paused)
    button.title=paused?'Play animation':'Pause animation'
    button.setAttribute('aria-label',button.title)
    if(visible&&!paused&&!document.hidden)frame=requestAnimationFrame(tick)
  }
  button.addEventListener('click',()=>{paused=!paused;play()})
  motion.addEventListener('change',()=>{paused=motion.matches;play()})
  canvas.addEventListener('pointermove',e=>{target=(e.offsetX/canvas.clientWidth-.5)*.4})
  canvas.addEventListener('pointerleave',()=>{target=0})
  document.addEventListener('visibilitychange',play)
  new MutationObserver(resize).observe(document.documentElement,{attributes:true,attributeFilter:['data-palette','data-theme']})
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;play()}).observe(canvas)
  resize();play()
})()
