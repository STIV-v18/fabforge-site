document.querySelectorAll('canvas[data-kind]').forEach(canvas => {
  const scene = canvas.closest('.machine');
  const ctx = canvas.getContext('2d');
  const kind = canvas.dataset.kind;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const button = scene.querySelector('button');
  let paused = motion.matches, visible = true, elapsed = 0, last = null, frame;
  const orange = '#ff773d', teal = '#83e5dc';
  function box(x,y,w,h,color,r=5){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
  function line(points,color,width=2){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}
  function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
  function pathPoint(t){const a=t*Math.PI*2;return [500+130*Math.cos(a),331+44*Math.sin(a)];}
  function machine(t){
    ctx.clearRect(0,0,1000,560);
    ctx.save();
    ctx.translate(-100,-80);
    ctx.scale(1.2,1.2);
    // Technical floor and soft machine shadow.
    for(let i=0;i<13;i++)line([[140+i*60,460],[230+i*45,210]],'#ffffff07',1);
    for(let i=0;i<7;i++)line([[140,220+i*40],[870,220+i*40]],'#ffffff07',1);
    ellipse(500,472,320,34,'#00000045');
    const print=kind==='printer';
    box(175,420,650,40,'#0c1014',12);box(195,460,58,14,'#303b44');box(748,460,58,14,'#303b44');
    box(210,160,20,260,'#424e58');box(770,160,20,260,'#424e58');
    box(205,145,590,26,'#75818a',6);box(215,151,570,8,'#a4aeb5',3);
    box(240,290,520,130,'#263039',10);
    for(let i=0;i<11;i++)box(250+i*45,305,5,100,'#43515b',1);
    const progress=(t%11000)/11000;
    if(print){
      const count=Math.floor(progress*56);box(360,399,280,8,'#7c8b96',4);
      for(let i=0;i<count;i++){
        const half=42+23*Math.sin(i/15)+i*.1;
        box(500-half,394-i*3.1,half*2,3.8,i%2?'#f88b56':'#c74b20',1);
      }
      const y=390-count*3.1, x=500+Math.sin(t/180)*(42+23*Math.sin(count/15));
      box(218,y-50,565,11,'#627480');box(x-24,y-73,48,53,'#242f39',8);box(x-15,y-64,30,9,teal,3);
      box(x-8,y-22,16,12,'#a3adb2',2);line([[x-6,y-9],[x,y],[x+6,y-9]],orange,4);
      scene.querySelector('.caption span').textContent='Послойное построение детали';
    }else{
      const laser=kind==='laser';
      // Material slab, recessed cutting face, and accumulated toolpath.
      box(323,276,355,124,laser?'#78563c':'#756047',10);box(323,276,355,110,laser?'#c2986c':'#bc9c72',9);
      const path=[];for(let i=0;i<=Math.floor(progress*240);i++)path.push(pathPoint(i/240));
      if(path.length>1){line(path,laser?'#502b19':'#514334',laser?3:12);if(!laser)line(path,'#8e7759',5);}
      const [x,y]=pathPoint(progress);
      box(217,y-139,565,20,'#62717c',5);box(227,y-135,545,5,'#bac3c8',2);
      box(x-33,y-157,66,55,'#1c252d',8);box(x-23,y-148,46,10,teal,3);
      if(laser){
        box(x-13,y-106,26,52,'#909ca4',4);box(x-9,y-56,18,16,'#3f505c',2);
        ctx.shadowBlur=16;ctx.shadowColor=orange;line([[x,y-40],[x,y]],'#ff6033',3);ellipse(x,y,6,3,'#fff0c1');ctx.shadowBlur=0;
        for(let i=0;i<6;i++){const a=t/80+i*1.6;line([[x,y],[x+Math.cos(a)*(8+i*2),y-Math.abs(Math.sin(a))*14]],'#ffb06e',1);}
      }else{
        box(x-19,y-105,38,70,'#a8b3ba',7);box(x-13,y-38,26,13,'#364550',2);
        box(x-5,y-25,10,26,'#d7e0e5',1);line([[x-5,y-20],[x+5,y-13],[x-5,y-5]],'#748c9a',2);
        for(let i=0;i<9;i++){const a=t/230+i*2.4;box(x+Math.cos(a)*(12+i*3),y+Math.sin(a)*8,4,2,'#dab47b',1);}
      }
      scene.querySelector('.caption span').textContent=laser?'Лазер проходит по контуру заготовки':'Фреза выбирает материал по траектории';
    }
    box(687,428,110,22,'#202a32',4);box(696,433,59,12,teal,2);ellipse(780,439,5,5,orange);
    ctx.restore();
  }
  function draw(){machine(elapsed);}
  function tick(now){if(last!==null)elapsed+=Math.min(now-last,80);last=now;draw();frame=requestAnimationFrame(tick);}
  function sync(){cancelAnimationFrame(frame);last=null;button.textContent=paused?'Продолжить':'Пауза';button.setAttribute('aria-pressed',String(paused));draw();if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(tick);}
  button.addEventListener('click',()=>{paused=!paused;sync();});
  motion.addEventListener('change',()=>{paused=motion.matches;sync();});
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();}).observe(canvas);
  new ResizeObserver(()=>{const dpr=Math.min(devicePixelRatio||1,2),w=canvas.clientWidth;canvas.width=Math.round(w*dpr);canvas.height=Math.round(w*.56*dpr);ctx.setTransform(w*dpr/1000,0,0,w*dpr/1000,0,0);draw();}).observe(canvas);
  elapsed=motion.matches?6500:0;sync();
});
