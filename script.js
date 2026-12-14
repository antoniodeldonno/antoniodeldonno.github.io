(() => {
  // Use exactly the same pixels and timestamps in the worker and the sliced fallback.
  const fractalKinds=['mandelbrot','julia','hyperbolic'];
  function hueToRgb(p0,q0,tc){if(tc<0)tc+=6;if(tc>6)tc-=6;if(tc<1)return p0+(q0-p0)*6*tc;if(tc<3)return q0;if(tc<4)return p0+(q0-p0)*(4-tc);return p0;}
  function paintRows(data,w,h,now,fractalKind,first,last){
    const t=now/1000,maxIter=48,zoom=1.05+.08*Math.sin(t*.18),kind=fractalKinds[fractalKind];
    const cJReal=-.79+Math.sin(t*.12)*.08,cJImag=.15+Math.cos(t*.1)*.07;
    const divisor=w*.30*zoom;
    for(let py=first;py<last;py++){
      const sy=(py-h*.5)/divisor;
      for(let px=0;px<w;px++){
        const i=(py*w+px)*4, sx=(px-w*.52)/divisor;
        let zx,zy,cx,cy;
        if(kind==='julia'){zx=sx;zy=sy;cx=cJReal;cy=cJImag;}
        else if(kind==='hyperbolic'){const rr=Math.hypot(sx,sy),aa=Math.atan2(sy,sx)+t*.025;cx=1.46*Math.tanh(rr*.72)*Math.cos(aa);cy=1.46*Math.tanh(rr*.72)*Math.sin(aa);zx=sx*.52;zy=sy*.52;}
        else {zx=0;zy=0;cx=sx-.54;cy=sy;}
        let iter=0;
        for(;iter<maxIter&&zx*zx+zy*zy<4;iter++){const xx=zx*zx-zy*zy+cx;zy=2*zx*zy+cy;zx=xx;}
        if(iter===maxIter){data[i+3]=0;continue;}
        const hue=(fractalKind*112+iter*8.8+t*9+Math.hypot(sx,sy)*18)%360, light=48+Math.min(25,iter*.6), alpha=Math.min(150,20+iter*3.2);
        const h0=hue/60,s0=.92,l0=light/100;
        const q=l0<.5?l0*(1+s0):l0+s0-l0*s0,p=2*l0-q;
        data[i]=Math.round(hueToRgb(p,q,h0+2)*255);data[i+1]=Math.round(hueToRgb(p,q,h0)*255);data[i+2]=Math.round(hueToRgb(p,q,h0-2)*255);data[i+3]=Math.round(alpha);
      }
    }
  }
  if(typeof document==='undefined'){
    self.onmessage=({data})=>{
      const {pixels,w,h,now,kind}=data;
      paintRows(pixels,w,h,now,kind,0,h);
      self.postMessage(data,[pixels.buffer]);
    };
    return;
  }
  const scriptURL=document.currentScript?.src;

/* All original links, photographs and EmailJS configuration are retained. */
(() => {
  'use strict';
  function init() {
    const body = document.body;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fancy = document.getElementById('toggleFancyMode');
    const canvas = document.getElementById('hyperbolic-field');
    // Draw genuine Poincaré geodesics once. Only the canvas layer rotates.
    if (canvas) {
      const size = 1200;
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.translate(size / 2, size / 2);
        const R = size * .47;
        ctx.save();
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.clip();
        const colors = ['#7affe28a', '#bf81ff73', '#ff84dd66'];
        [.15, .29, .48, .72, 1.02, 1.32].forEach((delta, ring) => {
          for (let i = 0; i < 20; i++) {
            const angle = i * Math.PI / 10 + (ring % 2) * Math.PI / 20;
            const c = R / Math.cos(delta), r = R * Math.tan(delta);
            ctx.strokeStyle = colors[ring % colors.length];
            ctx.lineWidth = ring < 2 ? .8 : 1;
            ctx.beginPath(); ctx.arc(c * Math.cos(angle), c * Math.sin(angle), r, 0, Math.PI * 2); ctx.stroke();
          }
        });
        // Equal hyperbolic distance steps: Euclidean radius = tanh(rho / 2).
        for (let rho = .8; rho < 6; rho += .8) {
          ctx.strokeStyle = '#a7a2dd40'; ctx.lineWidth = .75;
          ctx.beginPath(); ctx.arc(0, 0, R * Math.tanh(rho / 2), 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
        ctx.strokeStyle = '#92e9e998';ctx.lineWidth = 1.4;
        ctx.beginPath();ctx.arc(0,0,R,0,Math.PI*2);ctx.stroke();
      }
    }

    const hamburger = document.querySelector('.hamburger');
    const nav = document.getElementById('main-navigation');
    function closeNav(){nav.classList.remove('active');hamburger.setAttribute('aria-expanded','false');hamburger.textContent='☰';}
    hamburger.addEventListener('click', () => {
      const opened = nav.classList.toggle('active');
      hamburger.setAttribute('aria-expanded',String(opened));hamburger.textContent=opened?'×':'☰';
    });
    document.querySelectorAll('nav a').forEach(link => {
      link.addEventListener('click',()=>{
        closeNav();
        const target=document.querySelector(link.getAttribute('href'));
        target?.classList.remove('is-pending');
      });
    });
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('active')){closeNav();hamburger.focus();}});
    const portrait = document.getElementById('gif-toggle');
    function changePortrait(){const shown=portrait.classList.toggle('show-photo');portrait.setAttribute('aria-pressed',String(shown));}
    portrait.addEventListener('click',changePortrait);
    portrait.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();changePortrait();}});

    // One gallery, overlapping photographs and a real crossfade.
    const photoUrls = ["https://i.imgur.com/lDB5EOU.jpg","https://i.imgur.com/eEWcazO.jpg","https://i.imgur.com/N11jOyq.jpg","https://i.imgur.com/dxJIPEc.jpg","https://i.imgur.com/VdB2OMP.jpg", "https://i.imgur.com/ohPZApS.jpg", "https://i.imgur.com/bxD6pD0.jpg", "https://i.imgur.com/ip3Qsdi.jpg", "https://i.imgur.com/zvoTiYG.jpg", "https://i.imgur.com/OXL4pyn.jpg", "https://i.imgur.com/HOKuPTI.jpg", "https://i.imgur.com/bHoP4az.jpg", "https://i.imgur.com/ylkowuA.jpg", "https://i.imgur.com/ZkdXs0R.jpg", "https://i.imgur.com/OWYlyn6.jpg", "https://i.imgur.com/Ci4Snrl.jpg", "https://i.imgur.com/nS46GNX.jpg", "https://i.imgur.com/owE5tfB.jpg", "https://i.imgur.com/MvDc1ev.jpg", "https://i.imgur.com/nKaF7eg.jpg", "https://i.imgur.com/Po9zUVQ.jpg", "https://i.imgur.com/B31j1Ow.jpg", "https://i.imgur.com/HGPUVRV.jpg", "https://i.imgur.com/H3BPatM.jpg", "https://i.imgur.com/xQgwxyu.jpg", "https://i.imgur.com/PNI9ayY.jpg", "https://i.imgur.com/lptpO27.jpg", "https://i.imgur.com/AVMyrfS.jpg"];
    const slides = document.getElementById('slides-container');
    const dots = document.getElementById('dots-container');
    const gallery = document.querySelector('.slideshow-container');
    const pause = document.getElementById('slideshow-pause');
    const photography = document.getElementById('photography');
    gallery.setAttribute('role','region');gallery.setAttribute('aria-label','Photography slideshow');
    gallery.tabIndex=0;
    let index=0, timer=null, userPaused=false, hovering=false, focused=false, inView=false, requested=0, navigationToken=0, explicitPlay=false;
    photoUrls.forEach((url,i)=>{
      const slide=document.createElement('div');slide.className='slide'+(i===0?' active':'');
      slide.setAttribute('aria-hidden',String(i!==0));
      const img=document.createElement('img');img.dataset.src=url;img.alt='Photograph '+(i+1)+' by Antonio Del Donno';img.decoding='async';
      img.addEventListener('error',()=>{
        img.style.display='none';const fallback=document.createElement('p');fallback.className='slide-error';fallback.textContent='This photograph is temporarily unavailable.';slide.appendChild(fallback);
      },{once:true});
      slide.appendChild(img);slides.appendChild(slide);
      const dot=document.createElement('button');dot.type='button';dot.className='dot'+(i===0?' active':'');
      dot.setAttribute('aria-label','Show photograph '+(i+1));dot.setAttribute('aria-pressed',String(i===0));
      dot.addEventListener('click',()=>show(i));dots.appendChild(dot);
    });
    function load(i){const img=slides.children[(i+photoUrls.length)%photoUrls.length].querySelector('img');if(!img.getAttribute('src'))img.src=img.dataset.src;return img;}
    function playback(){
      clearInterval(timer);timer=null;
      const staticMode=reduced.matches||body.classList.contains('sobrio-mode');
      const label=staticMode?'Slideshow paused · manual navigation':userPaused?'Play slideshow':'Pause slideshow';
      if(pause.textContent!==label)pause.textContent=label;
      const pressed=String(userPaused||staticMode);
      if(pause.getAttribute('aria-pressed')!==pressed)pause.setAttribute('aria-pressed',pressed);
      if(pause.disabled!==staticMode)pause.disabled=staticMode;
      if(inView&&!userPaused&&!staticMode&&(!hovering||explicitPlay)&&(!focused||explicitPlay)&&!document.hidden&&!document.getElementById('thoughts-room').open){timer=setInterval(()=>show(requested+1),6500);}
    }
    async function show(n){
      clearInterval(timer);timer=null;
      requested=(n+photoUrls.length)%photoUrls.length;
      const token=++navigationToken,target=requested,img=load(target);
      try { await img.decode(); } catch {}
      if(token!==navigationToken)return;
      const previous=index;
      index=target;load(index+1);load(index-1);
      if(previous!==index){
        // Only the outgoing and incoming slides and their controls change.
        for(const i of [previous,index]){
          const active=i===index,slide=slides.children[i],dot=dots.children[i];
          slide.classList.toggle('active',active);
          slide.setAttribute('aria-hidden',String(!active));
          dot.classList.toggle('active',active);
          dot.setAttribute('aria-pressed',String(active));
        }
      }
      playback();
    }
    if ('IntersectionObserver' in window) {const preloadPhotos=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){load(0);preloadPhotos.disconnect();}},{rootMargin:'600px'});preloadPhotos.observe(gallery);} else load(0);
    document.querySelector('.prev').addEventListener('click',()=>show(requested-1));
    document.querySelector('.next').addEventListener('click',()=>show(requested+1));
    gallery.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(requested+(e.key==='ArrowRight'?1:-1));}});
    photography.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){explicitPlay=false;hovering=true;playback();}});
    photography.addEventListener('pointerleave',()=>{hovering=false;playback();});
    photography.addEventListener('focusin',()=>{explicitPlay=false;focused=true;playback();});
    photography.addEventListener('focusout',e=>{focused=photography.contains(e.relatedTarget);playback();});
    pause.addEventListener('click',()=>{userPaused=!userPaused;explicitPlay=!userPaused;playback();});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(inView)load(index+1);playback();},{threshold:.05}).observe(gallery);
    } else {inView=true;}
    fancy.addEventListener('click',()=>{
      const normal=body.classList.toggle('sobrio-mode');
      fancy.textContent=normal?'Fancy mode: off':'Fancy mode: on';fancy.setAttribute('aria-pressed',String(!normal));playback();
    });
    reduced.addEventListener('change',()=>{
      if(reduced.matches)document.querySelectorAll('.is-pending').forEach(s=>s.classList.remove('is-pending'));
      playback();
    });
    document.addEventListener('visibilitychange',()=>{body.classList.toggle('is-backgrounded',document.hidden);playback();});

    // A hidden room. There is deliberately no hash route or navigation link.
    const room=document.getElementById('thoughts-room');
    const key=document.getElementById('thoughts-key');
    key.addEventListener('click',()=>{room.showModal();body.classList.add('room-open');playback();});
    document.getElementById('thoughts-close').addEventListener('click',()=>room.close());
    room.addEventListener('click',event=>{if(event.target===room){const r=room.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)room.close();}});
    room.addEventListener('close',()=>{body.classList.remove('room-open');key.focus({preventScroll:true});playback();});
    // Add your own writing here. Example structure:
    // { type: 'poem', title: 'Your title', text: 'First line\\nSecond line' }
    const thoughts=[];
    if(thoughts.length){
      const entries=document.getElementById('thoughts-entries');entries.replaceChildren();
      thoughts.forEach(thought=>{
        const article=document.createElement('article');article.className='thought-entry';
        const type=document.createElement('p');type.className='thought-type';type.textContent=thought.type;
        const title=document.createElement('h3');title.textContent=thought.title;
        const text=document.createElement('p');text.className='thought-body';text.textContent=thought.text;
        article.append(type,title,text);entries.appendChild(article);
      });
    }

    // Keep the original contact delivery, but do not let its CDN block the site.
    let emailReady=false;
    function initEmail(){if(!emailReady&&window.emailjs){try{window.emailjs.init('Tojo1ys_IV6ZVDLmf');emailReady=true;}catch{}}}
    initEmail();
    const form=document.getElementById('contact-form');
    const status=document.getElementById('contact-status');
    form.addEventListener('submit',async event=>{
      event.preventDefault();const send=form.querySelector('button[type="submit"]');
      if(send.disabled)return;initEmail();
      if(!emailReady){status.textContent='The form is temporarily unavailable. Please use the email link above.';return;}
      send.disabled=true;send.textContent='SENDING…';status.textContent='';
      try{
        await window.emailjs.send('service_hqrzjdm','template_uq6fkln',{name:form.elements.name.value,email:form.elements.email.value,message:form.elements.message.value});
        status.textContent='Message sent. Thank you!';form.reset();
      }catch{status.textContent='Unable to send. Please try again or use the email link above.';}
      finally{send.disabled=false;send.textContent='SEND TRANSMISSION';}
    });
    playback();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();


/* Mathematical motion: bounded rendering and one cancellable idle cycle. */
function initMathematicalMotion() {
  'use strict';
  const body = document.body;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const room = document.getElementById('thoughts-room');
  const blocked = () => body.classList.contains('is-scrolling') || reduced.matches || document.hidden || body.classList.contains('sobrio-mode') || body.classList.contains('room-open') || (room && room.open);

  /* Each section gets a restrained mathematical motif layered over its original GIF. */
  const motifMap = {
    about: {kind:'orbit', label:'phase portrait', color:'#ff62d5'},
    mathematics: {kind:'hopf', label:'Hopf fibres / quantum geometry', color:'#5ffff1'},
    music: {kind:'lissajous', label:'Lissajous / harmonic ratios', color:'#eeff72'},
    photography: {kind:'spiral', label:'golden spiral / composition', color:'#ff9bdc'},
    contact: {kind:'field', label:'vector field / connection', color:'#5ffff1'}
  };
  const sectionObserver=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('motion-offscreen',!entry.isIntersecting)),{rootMargin:'180px'});
  document.querySelectorAll('.section').forEach(section=>sectionObserver.observe(section));
  const visuals = [];
  Object.keys(motifMap).forEach(id => {
    const section = document.getElementById(id);
    if (!section || !section.querySelector('.container')) return;
    const spec = motifMap[id];
    const host = document.createElement('div');
    host.className = 'math-visual';
    host.dataset.math = spec.kind;
    host.setAttribute('aria-hidden', 'true');
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 240;
    host.append(canvas);
    section.insertBefore(host, section.querySelector('.container'));
    const ctx = canvas.getContext('2d');
    if (ctx) visuals.push({section, canvas, ctx, spec});
  });

  const TAU = Math.PI * 2;
  // The palette and alpha values are fixed across frames.
  for(const spec of Object.values(motifMap)){
    const rgb=parseInt(spec.color.slice(1),16);
    spec.rgb=[rgb>>16,(rgb>>8)&255,rgb&255].join(',');
    spec.colours=new Map();
  }
  function colorFor(spec,alpha){
    if(!spec.colours.has(alpha))spec.colours.set(alpha,'rgba('+spec.rgb+','+alpha+')');
    return spec.colours.get(alpha);
  }
  function prep(ctx){
    ctx.clearRect(0,0,360,240);
    ctx.save();
    ctx.translate(180,120);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }
  function finish(ctx){ctx.restore();}
  const orbitSamples=[];
  for(let t=0;t<=TAU+.08;t+=.08)orbitSamples.push([Math.cos(t),Math.sin(t)]);
  function drawOrbit(item, phase){
    const ctx=item.ctx, spec=item.spec; prep(ctx);
    ctx.strokeStyle=colorFor(spec,.16);ctx.lineWidth=1;ctx.setLineDash([2,5]);
    ctx.beginPath();ctx.arc(0,0,80,0,TAU);ctx.stroke();ctx.setLineDash([]);
    for(let ring=0;ring<4;ring++){
      const rx=46+ring*20, ry=18+ring*15, tilt=ring*.35+phase*.06;
      ctx.strokeStyle=colorFor(spec,.42-ring*.06);ctx.lineWidth=1.15;
      ctx.beginPath();
      const cos=Math.cos(tilt),sin=Math.sin(tilt);
      for(let i=0;i<orbitSamples.length;i++){
        const x=rx*orbitSamples[i][0],y=ry*orbitSamples[i][1];
        const px=x*cos-y*sin,py=x*sin+y*cos;
        if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
      }
      ctx.stroke();
    }
    const nodeT=phase*.8, nx=92*Math.cos(nodeT), ny=39*Math.sin(nodeT);
    ctx.shadowBlur=16;ctx.shadowColor=spec.color;ctx.fillStyle=colorFor(spec,.95);ctx.beginPath();ctx.arc(nx,ny,3.2,0,TAU);ctx.fill();ctx.shadowBlur=0;
    ctx.strokeStyle=colorFor(spec,.34);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-114,0);ctx.lineTo(114,0);ctx.moveTo(0,-83);ctx.lineTo(0,83);ctx.stroke();
    finish(ctx);
  }
  // All thirteen fibres use the same angular samples and camera rotation.
  const angles=[],cosU=[],sinU=[];
  for(let t=0;t<=TAU+.06;t+=.065)angles.push(t);
  function drawHopf(item, phase){
    const ctx=item.ctx, spec=item.spec; prep(ctx);
    const yaw=phase*.025,cosYaw=Math.cos(yaw),sinYaw=Math.sin(yaw);
    for(let i=0;i<angles.length;i++){
      const u=angles[i]+phase*.22;
      cosU[i]=Math.cos(u);sinU[i]=Math.sin(u);
    }
    ctx.strokeStyle=colorFor(spec,.14);ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,0,112,60,0,0,TAU);ctx.stroke();
    for(let fibre=0;fibre<13;fibre++){
      const offset=fibre/13*TAU, hueAlpha=.2+(fibre%4)*.045;
      ctx.strokeStyle=colorFor(spec,hueAlpha);ctx.lineWidth=fibre%3===0?1.55:1;
      ctx.beginPath();
      for(let i=0;i<angles.length;i++){
        const t=angles[i],v=offset+.58*Math.sin(t*2+phase*.33+fibre*.25);
        const radius=59+22*Math.cos(v),x3=radius*cosU[i],y3=radius*sinU[i],z3=22*Math.sin(v);
        const x=x3*cosYaw-z3*sinYaw,z=x3*sinYaw+z3*cosYaw;
        const scale=1/(1+z/290), px=x*scale, py=(y3*.63-z*.22)*scale;
        if(t===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
      }
      ctx.stroke();
    }
    ctx.shadowBlur=12;ctx.shadowColor=spec.color;ctx.fillStyle=colorFor(spec,.9);ctx.beginPath();ctx.arc(66*Math.cos(phase*.22),36*Math.sin(phase*.22),2.6,0,TAU);ctx.fill();ctx.shadowBlur=0;
    finish(ctx);
  }
  function drawLissajous(item, phase){
    const ctx=item.ctx, spec=item.spec; prep(ctx);
    ctx.strokeStyle=colorFor(spec,.16);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-132,0);ctx.lineTo(132,0);ctx.moveTo(0,-84);ctx.lineTo(0,84);ctx.stroke();
    const ratios=[[3,4,.54],[5,6,.27],[7,8,.16]];
    ratios.forEach((ratio,k)=>{
      ctx.strokeStyle=colorFor(spec,ratio[2]);ctx.lineWidth=k===0?1.7:1;
      ctx.beginPath();
      for(let t=0;t<=TAU+.04;t+=.045){
        const x=116*Math.sin(ratio[0]*t+phase*(.22+k*.06)), y=73*Math.sin(ratio[1]*t+phase*.13+k*.4);
        if(t===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.stroke();
    });
    for(let i=0;i<18;i++){
      const amp=8+Math.abs(Math.sin(i*1.7+phase*.12))*22;
      ctx.fillStyle=colorFor(spec,.2+(i%3)*.08);ctx.fillRect(-120+i*14,92-amp/2,5,amp);
    }
    finish(ctx);
  }
  function drawSpiral(item, phase){
    const ctx=item.ctx, spec=item.spec; prep(ctx);
    ctx.strokeStyle=colorFor(spec,.16);ctx.lineWidth=1;[34,67,101].forEach(r=>{ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();});
    ctx.strokeStyle=colorFor(spec,.5);ctx.lineWidth=1.45;ctx.beginPath();
    for(let t=0;t<Math.PI*5.7;t+=.07){
      const radius=4.5*Math.exp(.18*t), a=t+phase*.12, x=radius*Math.cos(a), y=radius*Math.sin(a)*.72;
      if(t===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.stroke();
    ctx.strokeStyle=colorFor(spec,.2);ctx.setLineDash([1,6]);ctx.beginPath();ctx.moveTo(-125,-78);ctx.lineTo(125,-78);ctx.moveTo(-125,78);ctx.lineTo(125,78);ctx.stroke();ctx.setLineDash([]);
    const a=phase*.22, x=76*Math.cos(a), y=55*Math.sin(a);ctx.shadowBlur=14;ctx.shadowColor=spec.color;ctx.fillStyle=colorFor(spec,.95);ctx.beginPath();ctx.arc(x,y,3,0,TAU);ctx.fill();ctx.shadowBlur=0;
    finish(ctx);
  }
  function drawField(item, phase){
    const ctx=item.ctx, spec=item.spec; prep(ctx);
    for(let row=-4;row<=4;row++){
      for(let col=-7;col<=7;col++){
        let x=col*18,y=row*18;
        ctx.strokeStyle=colorFor(spec,.18+(row+col+20)%3*.035);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);
        for(let step=0;step<18;step++){
          const angle=Math.sin(y*.045+phase*.13)+Math.cos(x*.038-phase*.1);
          x+=Math.cos(angle)*4.3;y+=Math.sin(angle)*4.3;
          if(x<-142||x>142||y<-92||y>92)break;
          ctx.lineTo(x,y);
        }
        ctx.stroke();
      }
    }
    ctx.shadowBlur=12;ctx.shadowColor=spec.color;ctx.fillStyle=colorFor(spec,.92);ctx.beginPath();ctx.arc(70*Math.cos(phase*.15),38*Math.sin(phase*.19),3,0,TAU);ctx.fill();ctx.shadowBlur=0;
    finish(ctx);
  }
  function drawVisual(item, phase){
    if(item.spec.kind==='orbit')drawOrbit(item,phase);
    else if(item.spec.kind==='hopf')drawHopf(item,phase);
    else if(item.spec.kind==='lissajous')drawLissajous(item,phase);
    else if(item.spec.kind==='spiral')drawSpiral(item,phase);
    else drawField(item,phase);
  }
  let visualRaf=0, visualLast=null;
  const visualInterval=1000/30;
  const visibleMotifs=new Set();
  // Local clocks preserve each shape across scrolling and visibility pauses.
  visuals.forEach(item=>{item.phase=0;item.lastTick=null;item.runTime=0;drawVisual(item,0);});
  const motifObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      const item=visuals.find(v=>v.canvas===entry.target);
      if(!item)return;
      item.lastTick=null;item.runTime=0;
      if(entry.isIntersecting)visibleMotifs.add(item);else visibleMotifs.delete(item);
    });
    resumeVisuals();
  },{rootMargin:'120px'});
  visuals.forEach(item=>motifObserver.observe(item.canvas));
  function pauseVisualClocks(){
    visualLast=null;
    visibleMotifs.forEach(item=>{item.lastTick=null;item.runTime=0;});
  }
  function renderVisuals(now){
    visualRaf=0;
    if(blocked()||!visibleMotifs.size){pauseVisualClocks();return;}
    if(visualLast===null)visualLast=now-visualInterval;
    const elapsed=now-visualLast;
    if(elapsed+.5<visualInterval){visualRaf=requestAnimationFrame(renderVisuals);return;}
    // Retain the fractional frame remainder instead of drifting between intervals.
    visualLast+=Math.max(1,Math.floor((elapsed+.5)/visualInterval))*visualInterval;
    visibleMotifs.forEach(item=>{
      const dt=item.lastTick===null?0:Math.min((now-item.lastTick)/1000,.05);
      item.lastTick=now;
      item.runTime+=dt;
      const ramp=Math.min(1,item.runTime/.35);
      item.phase+=dt*ramp*ramp*(3-2*ramp);
      drawVisual(item,item.phase);
    });
    visualRaf=requestAnimationFrame(renderVisuals);
  }
  function resumeVisuals(){
    if(blocked()||!visibleMotifs.size){pauseVisualClocks();return;}
    if(!visualRaf)visualRaf=requestAnimationFrame(renderVisuals);
  }
  resumeVisuals();

  /* A low-resolution Mandelbrot / Julia / hyperbolic cycle, close to the old idle effect. */
  let fractalCanvas=null, fractalCtx=null, fractalRaf=0, fractalTimer=0, idleTimer=0, fractalActive=false, fractalKind=-1;
  function ensureFractal(){
    if(fractalCanvas)return;
    fractalCanvas=document.createElement('canvas');fractalCanvas.id='fractal-overlay';fractalCanvas.setAttribute('aria-hidden','true');
    fractalCtx=fractalCanvas.getContext('2d',{alpha:true});body.appendChild(fractalCanvas);
  }
  function resizeFractal(){
    if(!fractalCanvas)return;
    fractalCanvas.width=Math.min(520,Math.max(260,Math.floor(window.innerWidth*.48)));
    fractalCanvas.height=Math.min(360,Math.max(180,Math.floor(window.innerHeight*.38)));
  }
  // Request a single frame at a time. Transfer the buffer instead of copying it.
  let frameTask=0,frameEpoch=0,spare=null,worker=null,workerFailed=false;
  function finishFrame({pixels,w,h,now,epoch}){
    if(epoch!==frameEpoch||!fractalActive||blocked())return;
    fractalCtx.putImageData(new ImageData(pixels,w,h),0,0);
    spare=pixels;
    frameTask=setTimeout(()=>{frameTask=0;if(epoch===frameEpoch&&fractalActive&&!blocked())fractalRaf=requestAnimationFrame(renderFractal);},Math.max(0,72-(performance.now()-now)));
  }
  function releaseWorker(){worker?.terminate();worker=null;}
  window.addEventListener('pagehide',releaseWorker);
  function renderFractal(now){
    fractalRaf=0;
    if(!fractalCtx||!fractalActive||blocked())return;
    const w=fractalCanvas.width,h=fractalCanvas.height;
    const pixels=spare?.length===4*w*h?spare:new Uint8ClampedArray(4*w*h);
    spare=null;
    const frame={pixels,w,h,now,kind:fractalKind,epoch:frameEpoch};
    if(scriptURL&&window.Worker&&!workerFailed){
      try{
        if(!worker){
          worker=new Worker(scriptURL);
          worker.onmessage=event=>finishFrame(event.data);
          worker.onerror=event=>{
            if(event.currentTarget!==worker)return;
            releaseWorker();workerFailed=true;
            if(fractalActive&&!blocked())fractalRaf=requestAnimationFrame(renderFractal);
          };
        }
        worker.postMessage(frame,[pixels.buffer]);
        return;
      }catch{releaseWorker();workerFailed=true;}
    }
    // If workers are unavailable, yield between small batches of rows.
    let row=0;
    function slice(){
      if(frame.epoch!==frameEpoch||!fractalActive||blocked())return;
      const deadline=performance.now()+2;
      do{
        const last=Math.min(row+4,h);
        paintRows(pixels,w,h,now,frame.kind,row,last);
        row=last;
      }while(row<h&&performance.now()<deadline);
      if(row<h)frameTask=setTimeout(slice,0);
      else finishFrame(frame);
    }
    slice();
  }
  function stopFractal(){
    if(!fractalActive)return;
    frameEpoch++;fractalActive=false;
    clearTimeout(frameTask);clearTimeout(fractalTimer);cancelAnimationFrame(fractalRaf);
    if(fractalCanvas)fractalCanvas.style.opacity='0';
  }
  function startFractal(){
    if(fractalActive||blocked())return;
    ensureFractal();resizeFractal();fractalKind=(fractalKind+1)%fractalKinds.length;fractalActive=true;fractalCanvas.style.opacity='.22';renderFractal(performance.now());
    fractalTimer=setTimeout(()=>{stopFractal();armIdle();},10500);
  }
  // Update a deadline on input rather than rebuilding timers on every mouse move.
  let idleDeadline=0;
  function checkIdle(){
    const remaining=idleDeadline-performance.now();
    if(remaining>0){idleTimer=setTimeout(checkIdle,remaining);return;}
    idleTimer=0;startFractal();
  }
  function armIdle(){
    stopFractal();idleDeadline=performance.now()+5200;
    if(!idleTimer&&!blocked())idleTimer=setTimeout(checkIdle,5200);
  }
  function syncMotion(){
    if(blocked()){
      clearTimeout(idleTimer);idleTimer=0;stopFractal();
      if(document.hidden)releaseWorker();
    }else{armIdle();resumeVisuals();}
  }
  ['pointermove','pointerdown','wheel','touchstart','keydown','resize'].forEach(event=>window.addEventListener(event,armIdle,{passive:true}));
  reduced.addEventListener?.('change',syncMotion);
  document.addEventListener('visibilitychange',syncMotion);
  // The existing body classes also signal scrolling, the dialog and Fancy mode.
  new MutationObserver(syncMotion).observe(body,{attributes:true,attributeFilter:['class']});
  armIdle();

}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initMathematicalMotion,{once:true});else initMathematicalMotion();
/* A single viewport-sized backdrop: paths are painted once, motion is composited. */
function initGeometryAndMedia(){
  const body=document.body, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const backdrop=document.createElement('div');backdrop.id='geometry-backdrop';backdrop.setAttribute('aria-hidden','true');
  const base=document.getElementById('hyperbolic-field');
  body.prepend(backdrop);
  const layers=new Map();
  function layer(id,canvas){const host=document.createElement('div');host.className='geometry-layer';host.dataset.geometry=id;host.append(canvas);backdrop.append(host);layers.set(id,host);}
  if(base)layer('about',base);
  const palette=['#7affe288','#bf81ff80','#ff84dd78'];
  function artwork(kind,canvas){
    const ctx=canvas.getContext('2d');if(!ctx)return;
    ctx.translate(480,480);ctx.lineWidth=1.1;ctx.lineJoin='round';
    function path(points,color=0){ctx.strokeStyle=palette[color%3];ctx.beginPath();let first=true;for(const point of points){if(!point){first=true;continue;}if(first){ctx.moveTo(...point);first=false;}else ctx.lineTo(...point);}ctx.stroke();}
    if(kind==='mathematics'){
      // Real loci of the algebraic family y^2 = x^3 - 1.4x + c.
      for(let k=0;k<13;k++)for(const sign of [-1,1]){const pts=[];for(let i=0;i<=540;i++){const x=-2+i*4.25/540,y2=x*x*x-1.4*x+(k-6)*.17;pts.push(y2>=0?[x*178,sign*Math.sqrt(y2)*150]:null);}path(pts,k);}
      for(let k=1;k<5;k++){ctx.strokeStyle='#a7a2dd28';ctx.beginPath();ctx.ellipse(0,0,70*k,90*k,-.15,0,Math.PI*2);ctx.stroke();}
    }else if(kind==='music'){
      // The holomorphic map w = z^2 sends a rectangular grid to two parabola families.
      for(let family=0;family<2;family++)for(let k=-9;k<=9;k++){
        const a=k*.17,pts=[];for(let i=0;i<=220;i++){const b=-1.8+i*3.6/220,x=family?a:b,y=family?b:a;pts.push([92*(x*x-y*y),184*x*y]);}path(pts,k+12+family);
      }
      for(let k=1;k<5;k++){const pts=[];for(let i=0;i<=180;i++){const t=i*Math.PI/90,r=k*78;pts.push([r*Math.cos(t),r*Math.sin(t)]);}path(pts,k);}
    }else{
      // A plane grid and conics under a projective homography [x:y:1] -> [x:y:1+.3x+.18y].
      const project=(x,y)=>{const d=1+.3*x+.18*y;return [x*190/d,y*155/d];};
      for(let k=-7;k<=7;k++){const a=k*.18;path([project(a,-1.3),project(a,1.3)],k+9);path([project(-1.3,a),project(1.3,a)],k+10);}
      for(let k=1;k<=5;k++){const pts=[];for(let i=0;i<=180;i++){const t=i*Math.PI/90;pts.push(project(.23*k*Math.cos(t),.23*k*Math.sin(t)));}path(pts,k);}
      ctx.strokeStyle='#7affe24d';ctx.setLineDash([3,8]);ctx.beginPath();ctx.moveTo(-450,-310);ctx.lineTo(450,-310);ctx.stroke();ctx.setLineDash([]);
    }
    // Bake the soft edge into the pixels once, without a live CSS blur or mask.
    ctx.globalCompositeOperation='destination-in';const fade=ctx.createRadialGradient(0,0,160,0,0,475);fade.addColorStop(0,'#fff');fade.addColorStop(1,'transparent');ctx.fillStyle=fade;ctx.fillRect(-480,-480,960,960);
  }
  // Keep the layer order and transitions. Paint hidden canvases only in spare time
  // or synchronously just before they are first selected.
  const unpainted=new Map();
  for(const name of ['mathematics','music','photography']){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=960;
    layer(name,canvas);unpainted.set(name,canvas);
  }
  function prepare(name){
    const canvas=unpainted.get(name);
    if(!canvas)return;
    artwork(name,canvas);unpainted.delete(name);
  }
  let artPending=false;
  function scheduleArtwork(){
    if(artPending||!unpainted.size||document.hidden||body.classList.contains('is-scrolling'))return;
    artPending=true;
    if(window.requestIdleCallback)window.requestIdleCallback(prepareNext);
    else setTimeout(prepareNext,100);
  }
  function prepareNext(){
    artPending=false;
    if(!unpainted.size||document.hidden||body.classList.contains('is-scrolling'))return;
    prepare(unpainted.keys().next().value);
    scheduleArtwork();
  }
  scheduleArtwork();
  function select(id){
    if(!layers.has(id))id='about';
    if(backdrop.dataset.active===id)return;
    prepare(id);backdrop.dataset.active=id;
    layers.forEach((host,key)=>host.classList.toggle('is-current',key===id));
  }
  select('about');
  const sections=[...document.querySelectorAll('main>.section')];
  let geometryObserver,resizeTimer;
  function observeGeometry(){
    geometryObserver?.disconnect();const h=innerHeight;
    geometryObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting)select(e.target.id);},{rootMargin:`-${Math.floor(h*.25)}px 0px -${Math.floor(h*.65)}px 0px`,threshold:0});
    sections.forEach(s=>geometryObserver.observe(s));
    const target=sections.find(s=>{const r=s.getBoundingClientRect();return r.top<=h*.35&&r.bottom>h*.25;});select(target?.id||'about');
  }
  observeGeometry();window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(observeGeometry,160);},{passive:true});
  // Pause expensive decorative repaint while scrolling, resuming only once at rest.
  let scrolling=false,lastScroll=-Infinity;
  function finishScroll(){
    const remaining=150-(performance.now()-lastScroll);
    if(remaining>0){setTimeout(finishScroll,remaining);return;}
    scrolling=false;body.classList.remove('is-scrolling');
    scheduleArtwork();
  }
  window.addEventListener('scroll',()=>{
    lastScroll=performance.now();
    if(scrolling)return;
    scrolling=true;body.classList.add('is-scrolling');
    setTimeout(finishScroll,150);
  },{passive:true});
  const accents=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('motion-paused',!e.isIntersecting)),{rootMargin:'60px'});
  document.querySelectorAll('h1,.section-title,.subsection-title').forEach(el=>accents.observe(el));

  // Keep the original players and fade-in, but skip embeds passed during a fast scroll.
  const players=[...document.querySelectorAll('.spotify-wrapper iframe[data-src]')];
  const pending=new Set();
  let busy=0,pumpTimer=0;
  function schedulePump(){
    if(pumpTimer||document.hidden||!pending.size||busy>=2)return;
    pumpTimer=setTimeout(pump,180);
  }
  function pump(){
    pumpTimer=0;
    if(document.hidden||!pending.size)return;
    if(performance.now()-lastScroll<220){schedulePump();return;}
    // Prioritise what's visible. Perform all layout reads before starting any loads.
    const candidates=Array.from(pending,frame=>{
      const rect=frame.getBoundingClientRect();
      return {frame,distance:Math.max(0,rect.top-innerHeight,-rect.bottom)};
    }).sort((a,b)=>a.distance-b.distance);
    for(const {frame} of candidates){
      if(busy>=2)break;
      pending.delete(frame);
      if(frame.dataset.started)continue;
      nearPlayers.unobserve(frame);
      busy++;frame.dataset.started='true';let finished=false;
      const done=()=>{if(finished)return;finished=true;busy--;clearTimeout(timeout);schedulePump();};
      const timeout=setTimeout(done,10000);
      frame.addEventListener('load',()=>{frame.closest('.spotify-wrapper').classList.add('player-ready');done();},{once:true});
      frame.src=frame.dataset.src;
    }
  }
  const nearPlayers=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting&&!target.dataset.started)pending.add(target);
      else pending.delete(target);
    }
    schedulePump();
  },{rootMargin:'800px 0px'});
  players.forEach(frame=>nearPlayers.observe(frame));
  function warmMusic(){
    for(const frame of players.slice(0,2))if(!frame.dataset.started)pending.add(frame);
    schedulePump();
  }
  // Start warming the first pair on approach or explicit navigation, not on page load.
  const nearMusic=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)){warmMusic();nearMusic.disconnect();}
  },{rootMargin:'1000px 0px'});
  nearMusic.observe(document.getElementById('music'));
  const musicLink=document.querySelector('nav a[href="#music"]');
  musicLink?.addEventListener('pointerenter',warmMusic,{once:true});musicLink?.addEventListener('focus',warmMusic,{once:true});musicLink?.addEventListener('click',warmMusic);
  document.addEventListener('visibilitychange',schedulePump);
  document.querySelectorAll('.seminar-preview').forEach(button=>button.addEventListener('click',()=>{
    const frame=button.parentElement.querySelector('iframe');if(!frame)return;
    const videoURL=new URL(frame.dataset.src);videoURL.searchParams.set("autoplay","1");frame.src=videoURL.href;frame.hidden=false;button.hidden=true;frame.focus();
  },{once:true}));

  // Touch navigation for the gallery, without capturing vertical page scrolling.
  const gallery=document.querySelector('.slideshow-container');let touchStart=null;
  gallery.addEventListener('touchstart',e=>{if(e.touches.length===1)touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
  gallery.addEventListener('touchend',e=>{if(!touchStart||!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-touchStart.x,dy=e.changedTouches[0].clientY-touchStart.y;touchStart=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)gallery.querySelector(dx<0?'.next':'.prev')?.click();},{passive:true});
  gallery.addEventListener('touchcancel',()=>{touchStart=null;},{passive:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initGeometryAndMedia,{once:true});else initGeometryAndMedia();
})();
