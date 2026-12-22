// King Kong / kinetic masthead. All positions are computed in CSS pixels.
(() => {
  'use strict';
  const qs = s => document.querySelector(s);
  const stage = qs('#stage'), home = qs('#home'), hub=qs('.sculpture');
  const canvas = qs('#chains'), ctx = canvas.getContext('2d'), kong = qs('#kong');
  const story=qs('.story'), club=qs('.club'), labels=[...document.querySelectorAll('.side')];
  const photos=[...document.querySelectorAll('.shot')], title=qs('.title'), deck=qs('.deck');
  const pause=qs('.motion'), pref=matchMedia('(prefers-reduced-motion: reduce)');
  const atlas = {links:'./assets/chain.webp', plates:'./assets/red.webp', iron:'./assets/metal.webp'};
  const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)), mix=(a,b,t)=>a+(b-a)*t;
  const {PI,abs,sin,cos,hypot}=Math;
  const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
  let w=0,h=0,cx=0,cy=0,D=0,px=0,py=0,tx=0,ty=0,mobile=false;
  let scrollLen=0,clubTop=0,clubLen=0,raf=0,last=0,t=0,intro=0,ready=false,freeze=pref.matches;
  let kick=0,dpr=1,visible=true,prevScroll=-1;
  const imgs={};
  const layers=Object.entries(atlas).map(([name,url])=>{
    const img = imgs[name] = new Image();img.src = url;return img.decode();
  });
  function measure(){
    const rect=stage.getBoundingClientRect(), box=hub.getBoundingClientRect();
    w=rect.width;h=rect.height;D=box.width;cx=w/2;cy=box.top-rect.top+D/2;
    mobile=w<=760;
    dpr=Math.min(devicePixelRatio||1,mobile?2.5:1.8,Math.sqrt(3700000/(w*h)));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingQuality='medium';
    scrollLen=freeze?0:home.offsetHeight-h;clubTop=club.offsetTop;clubLen=club.offsetHeight-h;
    prevScroll=-1;
    wake();
  }
  function card(img,frame,x,y,width,angle){
    const side=img===imgs.iron?144:192;
    const idx=((Math.round(frame)%48)+48)%48;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.drawImage(img,(idx%8)*side,Math.floor(idx/8)*side,side,side,-width/2,-width/2,width,width);
    ctx.restore();
  }
  // Capsule-shaped links use an atlas of ray-traced axial rotations. Each near
  // half is painted in a separate pass so adjacent links thread through it.
  function chain(points,step,twist,slide,thick=1){
    const poly=[points[0]], arc=[0];
    let len=0;
    for(let i=1;i<points.length;i+=3){
      const a=points[i-1],b=points[i],c=points[i+1],d=points[i+2];
      for(let j=1;j<=52;j++){
        const u=j/52,v=1-u;
        const p=[0,1].map(k=>v*v*v*a[k]+3*u*v*v*b[k]+3*u*u*v*c[k]+u*u*u*d[k]);
        let prev=poly[poly.length-1];len+=hypot(p[0]-prev[0],p[1]-prev[1]);arc.push(len);poly.push(p);
      }
    }
    const links=[];let j=1;
    for(let i=0,pos=(slide%2+2)%2*step;pos<len;pos+=step,++i){
      while(j<arc.length-1&&arc[j]<pos)j++;
      const a=poly[j-1],b=poly[j],u=(pos-arc[j-1])/(arc[j]-arc[j-1]||1);
      const x=mix(a[0],b[0],u),y=mix(a[1],b[1],u);
      const prev=poly[Math.max(j-3,0)],next=poly[Math.min(j+2,poly.length-1)];
      const theta=Math.atan2(next[1]-prev[1],next[0]-prev[0]);
      const angle=twist+.25*sin(pos*.012+t*.68)+i*PI/2;
      const n=(Math.round(96*angle/PI)%96+96)%96,wide=step*1.542;
      links.push([x,y,theta,n,wide,wide*104/168*thick]);
    }
    for(let front=0;front<2;front++){
      for(const [x,y,theta,n,wide,high] of links){
        if(x< -wide||x>w+wide||y< -high*2||y>h+high*2) continue;
        const sy=Math.floor(n/12)*104,ox=(n%12)*168;
        ctx.save();ctx.translate(x,y);ctx.rotate(theta);
        if(!front)ctx.drawImage(imgs.links,ox,sy,168,104,-wide*.5,-high*.5,wide,high);
        else {
          const side=n>=48?1:0;
          ctx.drawImage(imgs.links,ox,sy+52*side,168,52,-wide*.5,(side-1)*high*.5,wide,high*.5);
        }
        ctx.restore();
      }
    }
  }
  function scene(q,out,progress){
    const pulse=sin(t*.88), gust=sin(t*.55+.6), spin=cos(t*.87);
    const introEase=1-Math.pow(1-intro,4);
    const rise=1-introEase;
    const explode=ease(q*.85), lift=ease(q*.88);
    const x=cx+px*D*.012,y=cy+D*(.012*pulse+.014*py-.97*lift);
    const d=D*(.98+introEase*.02+kick*.025+q*.26);
    const baseStep=d*(mobile?.087:.083);
    ctx.clearRect(0,0,w,h);
    ctx.save();ctx.globalAlpha=clamp(1-out);
    const lStart=mobile? .54*h: .837*h, rEnd=mobile?.493*h:.636*h;
    const sweep=(1-ease((intro-.08)*1.6))*D*(mobile?.5:.116);
    const turn=.33+sin(t*.53)*.29+q*2.1+px*.14;
    const wave=gust*.018*d+py*.02*d;
    if(out<1){
    // Rear chain arcs up behind the head, then rolls towards the right margin.
    chain([
      [x-.18*d,y-.145*d],
      [x-.31*d,y-.43*d],[x-.606*d-sweep,y-.59*d],[x-.539*d-sweep,y-.39*d],
      [x-.28*d-sweep,y-.165*d+wave],[x-.08*d,y+.067*d],[x+.258*d,y+.198*d],
      [x+.47*d,y+.298*d],[w*.837+sweep,rEnd+wave+h*.01],[w+baseStep*2+sweep,rEnd+h*.073]
    ],baseStep*.91,turn,1+sin(t*.57)*.6+q*8+rise*7);
    // Distinct bevelled blocks with individual orientations and orbital depth.
    const objects=[], turntable=gust*.068+px*.055-.08+rise*2.1+q*.78;
    for(let i=0;i<16;i++){
      const a=i*PI/8+turntable+sin(t*.54+i*3)*.021;
      const z=cos(a*3+.7)*.44+sin(i*9.13)*.55;
      const radius=d*(.415+z*.017+sin(i*54.34+t*.8)*.008+explode*(.31+.16*sin(i*8))+kick*.035-rise*.23);
      objects.push({z,i,a,radius});
    }
    objects.sort((a,b)=>a.z-b.z);
    for(const {z,i,a,radius} of objects){
      const X=x+cos(a)*radius-px*d*.024*z, Y=y+sin(a)*radius*(.97+py*.015)-py*d*.022*z;
      const black=i===3||i===8||i===13;
      const size=d*(.266+.026*z+.006*sin(t+i))*(1-.44*rise);
      card(black?imgs.iron:imgs.plates,9*i+5*sin(t*.48+i*2.74)+6*px+q*17+introEase*10,
        X,Y,size,a+PI*.5+.11*sin(i*4+t*.68)+z*.19+q*z);
    }
    // Small pieces orbit on independent planes.
    const sparks=[[-.546,-.212,.56,1],[.538,-.343,.59,0],[.575,-.174,.28,1],[-.255,-.505,.36,0],[.225,-.516,.28,1],[-.53,.115,.38,0],[.47,.33,.48,1],[-.45,.39,.47,1],[.59,-.025,.32,0],[-.26,.48,.23,0]];
    for(const [i,[ax,ay,dia,dark]] of sparks.entries()){
      if((!mobile && w<1180 && abs(ax)>.5) || (mobile && h<780 && ay<-.44))continue;
      const spread=1+q*(1.5+i*.023)+kick*.28;
      const X=x+d*((ax+.016*cos(i*3+t))*spread+px*.035);
      const Y=y+d*((ay+.02*sin(i*6.11+.95*t))*spread+py*.03);
      card(dark?imgs.iron:imgs.plates,5*t+3*i+q*47,X,Y,d*dia*.194*introEase,.24*t+i*4+q*3);
    }
    // Foreground cable skims the lower edge of the wordmark.
    const frontY=y+d*(.414+.021*spin+kick*.048);
    chain([
      [-baseStep*3-sweep,lStart+h*.035+wave],
      [w*.151-sweep*.58,lStart-.101*h],[x-.478*d,y+.049*d],[x-.348*d,y+.17*d+wave],
      [x-.22*d,y+.272*d],[x+.128*d,frontY],[x+.36*d,y+.313*d],
      [x+.525*d+sweep,y+.251*d],[x+.55*d+sweep,y-.176*d],[x+.30*d,y-.123*d]
    ],baseStep*1.04,1.28-turn*.5,-.7+sin(t*.42+.9)*.67-q*6-rise*5);
    // A shallow shadow retains separation between the central mask and the ring.
    const size=d*(.785+.018*py)*(1-.63*rise), X=x+px*.025*d, Y=y-.003*d+py*d*.024;
    ctx.save();ctx.translate(X,Y);ctx.rotate(-.018*px+.01*gust-.11*lift);
    ctx.globalAlpha=clamp(1-out)*ease(intro*2.6);
    ctx.drawImage(kong,-size/2,-size/2,size,size);
    ctx.restore();
    }
    ctx.restore();
    // During the scroll, the chain pulls free and continues into the photo sequence.
    if(q>.24){
      ctx.save();ctx.globalAlpha=ease((q-.24)/.53);
      const u=ease((q-.22)/.78), drift=ease(progress), waveY=(.95-.48*u-.47*drift)*h+wave;
      chain([[-w*.18,waveY-(.28-.43*drift)*h*u],[w*.18,waveY+(.17-.64*drift)*h*u],[.57*w,waveY+(.27-.34*drift)*h*u],[1.13*w,waveY+(-.18+.38*drift)*h*u]],baseStep*(1.05+.45*u-.62*drift),turn*.8+drift*3,-q*14+sin(t*.38)-progress*18);
      if(q>.94){
        ctx.globalCompositeOperation="source-atop";
        ctx.globalAlpha=ease((q-.94)/.06)*.26;
        ctx.fillStyle="rgb("+Math.round(14+220*drift)+" "+Math.round(172-151*drift)+" "+Math.round(255-222*drift)+")";ctx.fillRect(0,0,w,h);
      }
      ctx.restore();
    }
  }
  function update(now){
    raf=0;if(!visible||document.hidden)return;
    const dt=last?Math.min(.052,(now-last)*.001):0;last=now;
    if(!freeze){t+=dt;px+=(tx-px)*dt*5;py+=(ty-py)*dt*5;kick=Math.max(0,kick-dt*1.25)}
    if(ready)intro=freeze?1:Math.min(1,intro+dt*.83);
    const top=Math.max(0,scrollY);
    const flat=freeze||scrollLen<1;
    const q=flat?0:clamp(top/(clubTop||1));
    const progress=flat?1:clamp((top-clubTop)/h);
    const out=ease((q-.19)/.78);
    if(prevScroll!==top){
      const edge=ease((q-.15)/.64);
      labels.forEach((el,i)=>{
        el.style.transform='translate('+((i?1:-1)*edge*22)+'vw,-50%)';
        el.style.opacity=1-edge;
      });
      deck.style.opacity=1-edge;
      title.style.transform='translateY('+(edge*55)+'%)';
      title.style.opacity=1-edge;
      const grey=Math.round(mix(247,13,ease((q-.24)/.66)));
      stage.style.background='rgb('+grey+' '+grey+' '+Math.round(mix(245,14,ease((q-.24)/.66)))+' / '+(1-ease((q-.49)/.51))+')';
      stage.style.pointerEvents=q>.75?'none':'auto';
      labels.forEach(el=>{el.inert=q>.75});deck.inert=q>.75;
      const show=flat?1:ease((progress-.23)/.52);
      const past=flat?0:ease((top-clubTop-h*.85)/(Math.max(1,clubLen-h*.85)));
      story.style.setProperty('--warm',.07+.83*progress-.45*past);
      story.style.setProperty('--ice',(1-progress)*.23);
      const statement=qs('.statement');
      statement.style.opacity=show;
      statement.style.transform='translateY('+(1-show)*15+'vh)';
      photos.forEach((el,i)=>{
        const sx=i===0||i===2?1:-1, sy=i===0||i===3?1:-1;
        const amount=(1-ease(progress/.73))*(mobile?11:21)*(i<2?1:.6)-past*(mobile?1.6:3);
        const yAmount=(1-ease(progress/.67))*(mobile?7:4)+past*.3;
        const zoom=1+(1-show)*(.15+.08*(i%2));
        el.style.transform='translate3d('+sx*amount+'vw,'+sy*yAmount+'vh,0) rotate('+((show-1)*sx*(i%2+1)*4)+'deg) scale('+zoom+')';
      });
      const head=qs('#header');
      head.classList.toggle('solid',top>15);
      head.classList.toggle('dark-mode',top>clubTop*(flat?.92:.63)+1 && top<qs('#faq').offsetTop-head.offsetHeight-1);
      document.querySelectorAll('#nav a').forEach(a=>{
        const target=a.hash==='#club'?club:qs(a.hash);
        a.classList.toggle('here',target.offsetTop<=top+h*.39&&target.offsetTop+target.offsetHeight>top+h*.39);
      });
      prevScroll=top;
    }
    if(ready&&top<=home.offsetHeight-1)scene(q,out,progress);
    if(!freeze&&top<clubTop+.82*h)wake();
  }
  function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(update)}
  function toggle(state){
    const ratio=scrollLen?scrollY/scrollLen:0;
    freeze=state;document.body.classList.toggle('still',freeze);
    pause.setAttribute('aria-pressed',String(freeze));pause.setAttribute('aria-label',freeze?'Увімкнути анімацію':'Призупинити анімацію');
    if(freeze){tx=ty=px=py=0;kick=0;}
    measure();if(ratio>0&&ratio<=1) window.scrollTo({top:0,behavior:'instant'});
  }
  pause.addEventListener('click',()=>toggle(!freeze));
  pref.addEventListener('change',e=>toggle(e.matches));
  stage.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    tx=clamp((e.clientX-cx)/cx,-1,1);ty=clamp((e.clientY-h/2)/h*2,-1,1);
  });
  stage.addEventListener('pointerleave',()=>{tx=ty=0});
  stage.addEventListener('pointerdown',e=>{
    if(!freeze&&hypot(e.clientX-cx,e.clientY-cy)<D*.5)kick=1;
  });
  document.addEventListener('visibilitychange',()=>{last=0;wake()});
  window.addEventListener('scroll',wake,{passive:true});
  new ResizeObserver(measure).observe(stage);
  window.addEventListener('resize',measure,{passive:true});
  toggle(freeze);
  Promise.all([...layers,kong.decode()]).then(()=>{
    ready=true;intro=freeze?1:.27;stage.classList.add('scene-ready');last=performance.now();wake();
  }).catch(()=>{stage.classList.add('simple')});
})();
