// Each topic has its own contour. Pointer movement only changes the viewpoint.
const echoField = (() => {
  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let seed=1, hue=287, depth=.5, tilt=0, target=0, frame=0;
  function paint(){
    if(!ctx)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const d=Math.min(1.6,devicePixelRatio);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    }
    ctx.setTransform(d,0,0,d,0,0);
    ctx.fillStyle='#151219';ctx.fillRect(0,0,w,h);
    const x=w*(w<650?.82:.734),y=h*(w<650?.43:.46),size=Math.min(h*.61,w*.37);
    const glow=ctx.createRadialGradient(x,y,5,x,y,size*1.9);
    glow.addColorStop(0,'hsl('+hue+' 36% 24%)');glow.addColorStop(.62,'hsl('+hue+' 32% 15%)');glow.addColorStop(1,'#151219');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    ctx.save();ctx.translate(x,y);ctx.rotate(-.37+Math.sin(seed)*.12+tilt*.04);
    const lobes=3+seed%3, phase=seed%31*.19;
    for(let i=0;i<119;i++){
      const t=i/118, lum=51+19*Math.sin(Math.PI*t), color=(hue+52*t+23*Math.sin(t*8+phase))%360;
      ctx.lineWidth=.55+.65*Math.pow(Math.sin(Math.PI*t),2);
      ctx.strokeStyle='hsla('+color+' 92% '+lum+'% / '+(.37+.47*Math.sin(Math.PI*t))+')';
      ctx.beginPath();
      for(let j=0;j<=220;j++){
        const a=j/220*Math.PI*2;
        const twist=a+phase+t*1.2+tilt*.05;
        const radius=size*(.31+.72*t+.10*Math.sin(lobes*twist+1.8*t)+.065*Math.sin(2*a-t*5+phase));
        const px=Math.cos(a)*radius*(1.05+depth*.18) + size*.21*Math.sin(a*2+t*4+phase);
        const py=Math.sin(a)*radius*.87 + size*.24*Math.cos(a*2.0+t*3.4+phase);
        if(!j)ctx.moveTo(px,py);else ctx.lineTo(px,py);
      }
      ctx.closePath();ctx.stroke();
    }
    ctx.restore();
    const veil=ctx.createLinearGradient(0,0,w,0);veil.addColorStop(0,'#151219dd');veil.addColorStop(.43,'#15121966');veil.addColorStop(.75,'#15121900');ctx.fillStyle=veil;ctx.fillRect(0,0,w,h);
  }
  function schedule(){
    if(frame)return;
    frame=requestAnimationFrame(()=>{frame=0;tilt=target;paint();});
  }
  new ResizeObserver(schedule).observe(canvas);
  canvas.parentElement.addEventListener('pointermove',e=>{
    if(reduce.matches||e.pointerType!=='mouse')return;
    const pos=(e.clientX/canvas.clientWidth-.5)*2;if(Math.abs(pos-target)>.05){target=pos;schedule();}
  });
  return function change(topic,count){
    seed=Array.from(topic).reduce((n,c)=>(n*31+c.codePointAt(0))>>>0,7);
    hue=topic==='ケイゾク'?262:seed%360; depth=Math.min(1,count/20);
    document.documentElement.style.setProperty('--accent','hsl('+((hue+120)%360)+' 86% 78%)');schedule();
  };
})();
