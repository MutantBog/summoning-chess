/* Summoning Chess Environment Engine v0.1.0 — self-contained Canvas 2D,
   original owner-provided images, deterministic procedural motion. */
(function(global){
  'use strict';
  const CONFIG=global.SummoningChessEnvironmentConfig;
  const TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const QUALITY={
    static:{scale:1,fps:0,particles:0,strips:0,warp:false},
    low:{scale:1,fps:30,particles:.42,strips:12,warp:true},
    high:{scale:1.25,fps:45,particles:.76,strips:22,warp:true},
    ultra:{scale:1.6,fps:60,particles:1,strips:32,warp:true}
  };
  const EVENTS={check:700,checkmate:1500,awakening:600,stasis:2400,teleport:1100,'black-hole':1500,capture:850};
  const hash=s=>{let h=2166136261;for(const ch of s) h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0;};
  function rng(seed){let x=seed||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};}
  function rgb(hex){let h=hex.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
  const rgba=(col,a)=>{let v=Array.isArray(col)?col:rgb(col);return `rgba(${v[0]},${v[1]},${v[2]},${clamp(a,0,1)})`;};
  const fracture=(t)=>Math.sin(t*2.7)+.46*Math.sin(t*5.1+1.6)+.22*Math.sin(t*9.2+.8);
  const mkCanvas=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  function radial(ctx,x,y,rx,ry,col,alpha,mode='source-over'){
    if(alpha<=0||rx<=0||ry<=0)return;
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);ctx.globalCompositeOperation=mode;
    let grad=ctx.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,rgba(col,alpha));grad.addColorStop(.45,rgba(col,alpha*.52));grad.addColorStop(1,rgba(col,0));
    ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function maskCanvas(w,h){
    let c=mkCanvas(w,h),x=c.getContext('2d');x.save();x.translate(w/2,h/2);x.scale(w/2,h/2);
    let g=x.createRadialGradient(0,0,.05,0,0,1);
    g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.7,'rgba(255,255,255,0.94)');g.addColorStop(.94,'rgba(255,255,255,0.12)');g.addColorStop(1,'rgba(255,255,255,0)');
    x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore();return c;
  }
  class TextureWarp{
    constructor(image,zone,seed){
      this.zone=zone;this.phase=rng(seed)()*TAU;this.image=image;
      let [x,y,w,h]=zone.r;this.sx=x*image.naturalWidth;this.sy=y*image.naturalHeight;this.sw=w*image.naturalWidth;this.sh=h*image.naturalHeight;
      let factor=Math.min(1,640/Math.max(this.sw,this.sh));
      this.w=Math.max(8,Math.round(this.sw*factor));this.h=Math.max(8,Math.round(this.sh*factor));
      this.buffer=mkCanvas(this.w,this.h);this.ctx=this.buffer.getContext('2d',{alpha:true});this.mask=maskCanvas(this.w,this.h);
    }
    render(ctx,rect,t,strips){
      const z=this.zone,b=this.ctx,w=this.w,h=this.h,im=this.image;
      b.clearRect(0,0,w,h);b.globalCompositeOperation='source-over';
      let amp=Math.min(im.naturalWidth*.025,z.amp*im.naturalWidth),time=t*z.rate,phase=this.phase;
      // Each strip samples the previously approved image. Displaced pixels are
      // softened by a feather mask; no fabricated depth information is used.
      let n=Math.max(8,strips),dh=h/n,sourceH=this.sh/n;
      for(let i=0;i<n;i++){
        let f=i/n,dx=0,dy=0;
        switch(z.kind){
          case 'water':dx=amp*(.66*Math.sin(f*TAU*3-time*2.1+phase)+.34*Math.sin(f*TAU*6+time*1.1));dy=amp*.25*Math.sin(f*TAU*5-time*1.5);break;
          case 'lava':dx=amp*.38*Math.sin(f*TAU*2-time*1.9+phase);dy=amp*(.85*Math.sin(f*TAU*1.4-time*1.6+phase)+.2*Math.sin(f*TAU*4-time*2));break;
          case 'flame':dx=amp*(.75*Math.sin(f*TAU*2+time*5+phase)+.29*Math.sin(f*TAU*5-time*3));dy=amp*.6*Math.sin(time*3-f*TAU*3);break;
          case 'cloud':dx=amp*(1.2*Math.sin(time*.72+phase)+.32*Math.sin(f*TAU+time*.6));dy=amp*.19*Math.sin(f*TAU*2+time*.4);break;
          case 'heat':dx=amp*.8*Math.sin(f*TAU*5+time*3+phase);dy=amp*.35*Math.sin(f*TAU*4-time*1.9);break;
          default:dx=amp*Math.sin(f*TAU*2.5-time*1.65+phase);dy=amp*.55*Math.sin(f*TAU*3+time*1.6);
        }
        let sy=clamp(this.sy+i*sourceH+dy,0,im.naturalHeight-sourceH-1),sx=clamp(this.sx+dx,0,im.naturalWidth-this.sw);
        b.drawImage(im,sx,sy,this.sw,Math.min(sourceH+1,im.naturalHeight-sy),0,i*dh,w,Math.min(dh+1,h-i*dh));
      }
      b.globalCompositeOperation='destination-in';b.drawImage(this.mask,0,0);b.globalCompositeOperation='source-over';
      ctx.save();ctx.globalAlpha=z.opacity;ctx.drawImage(this.buffer,rect.x,rect.y,rect.w,rect.h);ctx.restore();
    }
  }
  class ParticleField{
    constructor(zone,seed){
      this.zone=zone;const rand=rng(seed);
      this.p=Array.from({length:zone.count},()=>({x:rand(),y:rand(),phase:rand(),size:.5+rand()*1.3,rate:.55+rand()*.85,offset:rand()*TAU,alpha:.48+rand()*.52}));
    }
    render(ctx,r,t,quality,logicalH){
      const z=this.zone,n=Math.ceil(this.p.length*quality.particles),u=clamp(logicalH/720,.62,1.65);
      ctx.save();ctx.globalCompositeOperation=['mote','ember','firefly','sparkle','star'].includes(z.kind)?'screen':'source-over';
      for(let i=0;i<n;i++){
        let p=this.p[i],kind=z.kind,x=p.x,y=p.y,s=p.size*u,opacity=p.alpha,life,t0=t*z.speed*p.rate;
        if(kind==='rain'){
          let phase=(p.y+t0*.72)%1;x=(p.x+phase*.13)%1;y=phase;
          x=r.x+x*r.w;y=r.y+y*r.h;
          ctx.strokeStyle=rgba(z.color,.08+.16*p.alpha);ctx.lineWidth=.75*u;
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-6*u*p.rate,y-29*u*p.rate);ctx.stroke();continue;
        }
        if(kind==='snow'){
          y=(p.y+t0*.033)%1;x=(p.x+Math.sin(t0*.7+p.offset)*.025+1)%1;
          s*=1.6;opacity*=.33;
        }else if(kind==='ember'||kind==='mote'||kind==='bubble'){
          let speed=kind==='ember'?.105:kind==='bubble'?.055:.027;
          life=(p.y+t0*speed)%1;y=1-life;
          x=(p.x+Math.sin(t0*.8+p.offset)*.035+Math.sin(life*7+p.offset)*.017+1)%1;
          opacity*=Math.sin(Math.PI*life)*(kind==='ember'?.76:kind==='bubble'?.40:.53);
          s*=kind==='bubble'?2.3:kind==='ember'?1.2:1;
        }else if(kind==='firefly'){
          x=(p.x+Math.sin(t0*.44+p.offset)*.065+1)%1;y=(p.y+Math.cos(t0*.37+p.offset)*.055+1)%1;
          opacity*=Math.pow(.5+.5*Math.sin(t0*.95+p.offset),2.5)*.72;s*=1.35;
        }else if(kind==='star'){
          opacity*=.27+.48*Math.pow(.5+.5*Math.sin(t0*1.02+p.offset),3);s*=.88;
          x=(p.x+t0*.0017)%1;y=(p.y+Math.sin(t0*.29+p.offset)*.009+1)%1;
        }else if(kind==='sparkle'){
          opacity*=Math.pow(.5+.5*Math.sin(t0*1.7+p.offset),6)*.6;
          x=(p.x+Math.sin(t0*.3+p.offset)*.008+1)%1;y=(p.y+Math.sin(t0*.5+p.offset)*.013+1)%1;
        }else{
          opacity*=.35;x=(p.x+t0*.009)%1;y=(p.y+Math.sin(t0*.45+p.offset)*.017+1)%1;
        }
        x=r.x+x*r.w;y=r.y+y*r.h;
        if(opacity<.018)continue;
        if(kind==='bubble'){
          ctx.strokeStyle=rgba(z.color,opacity*.85);ctx.lineWidth=.75*u;ctx.beginPath();ctx.ellipse(x,y,s,s*.86,0,0,TAU);ctx.stroke();
          ctx.fillStyle=rgba('#ffffff',opacity*.65);ctx.beginPath();ctx.arc(x-s*.3,y-s*.37,.7*u,0,TAU);ctx.fill();
        }else{
          if(['firefly','ember','mote','star','sparkle'].includes(kind)&&quality.particles>.42)
            radial(ctx,x,y,s*4.0,s*4.0,z.color,opacity*.31,'screen');
          ctx.fillStyle=rgba(z.color,opacity);ctx.beginPath();ctx.arc(x,y,Math.max(.55,s),0,TAU);ctx.fill();
          if(kind==='sparkle'&&opacity>.31){ctx.strokeStyle=rgba(z.color,opacity*.7);ctx.lineWidth=.6*u;ctx.beginPath();ctx.moveTo(x-s*3,y);ctx.lineTo(x+s*3,y);ctx.moveTo(x,y-s*3);ctx.lineTo(x,y+s*3);ctx.stroke();}
        }
      }
      ctx.restore();
    }
  }
  class EnvironmentRenderer{
    constructor(container,options={}){
      if(!container||!CONFIG)throw Error('Environment container/config required');
      this.container=container;this.options=options;this.assetRoot=(options.assetRoot||'assets/backgrounds').replace(/\/$/,'');
      this.canvas=document.createElement('canvas');this.canvas.className='sc-environment-canvas';
      this.canvas.setAttribute('aria-hidden','true');Object.assign(this.canvas.style,{width:'100%',height:'100%',display:'block',position:'absolute',inset:'0',pointerEvents:'none'});
      this.container.appendChild(this.canvas);this.ctx=this.canvas.getContext('2d',{alpha:false,desynchronized:true});
      this.quality=QUALITY[options.quality]?options.quality:'high';this.orientation=options.orientation||'auto';
      this.sceneId=options.environment||CONFIG.entries[0].id;this.scene=null;this.loadedOrientation=null;this.image=null;
      this.w=0;this.h=0;this.scale=1;this.t=0;this.lastDraw=0;this.lastTick=0;this.frameCount=0;this.eventList=[];this.loadToken=0;this.raf=0;this.paused=false;this.destroyed=false;
      this.motionQuery=global.matchMedia('(prefers-reduced-motion: reduce)');
      this.reduceMotion=options.reducedMotion===undefined?this.motionQuery.matches:!!options.reducedMotion;
      this.onMotion=(e)=>{if(options.reducedMotion===undefined)this.setReducedMotion(e.matches);};
      this.onVisibility=()=>{if(document.hidden)this.cancel();else this.schedule();};
      this.onResize=()=>{this.resize();let orientation=this.currentOrientation();if(orientation!==this.loadedOrientation&&this.image)this.setEnvironment(this.sceneId).catch(this.reportError.bind(this));else this.draw(0);};
      this.observer=new ResizeObserver(this.onResize);this.observer.observe(container);this.motionQuery.addEventListener('change',this.onMotion);document.addEventListener('visibilitychange',this.onVisibility);
      this.resize();this.ready=this.setEnvironment(this.sceneId);
    }
    reportError(err){if(this.options.onError)this.options.onError(err);else console.error(err);}
    currentOrientation(){return this.orientation==='auto'?(this.h>this.w?'portrait':'landscape'):this.orientation;}
    resize(){
      const r=this.container.getBoundingClientRect();this.w=Math.max(1,Math.round(r.width));this.h=Math.max(1,Math.round(r.height));
      let q=QUALITY[this.quality],maxPixels=this.quality==='ultra'?3000000:2000000;
      this.scale=Math.min(devicePixelRatio||1,q.scale,Math.sqrt(maxPixels/(this.w*this.h)));
      this.scale=Math.max(.65,this.scale);
      this.canvas.width=Math.max(1,Math.round(this.w*this.scale));this.canvas.height=Math.max(1,Math.round(this.h*this.scale));
    }
    async setEnvironment(id,orientation){
      if(this.destroyed)throw Error('Renderer destroyed');
      let entry=CONFIG.entries.find(e=>e.id===id);if(!entry)throw Error('Unknown environment: '+id);
      if(orientation!==undefined){if(!['auto','landscape','portrait'].includes(orientation))throw Error('Unknown orientation');this.orientation=orientation;}
      this.sceneId=id;let orient=this.currentOrientation(),token=++this.loadToken;
      let image=new Image();image.decoding='async';
      const url=this.assetRoot+'/'+orient+'/'+id+'.webp';
      await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('Could not load '+url));image.src=url;});
      if(token!==this.loadToken||this.destroyed)return false;
      if(this.currentOrientation()!==orient)return this.setEnvironment(id);
      this.image=image;this.scene=entry[orient];this.loadedOrientation=orient;this.t=0;this.eventList=[];this.lastTick=0;this.lastDraw=0;
      const seed=hash(id+orient);
      this.warps=this.scene.warps.map((z,i)=>new TextureWarp(image,z,seed+i*131));
      this.fields=this.scene.particles.map((z,i)=>new ParticleField(z,seed+i*433+554));
      this.draw(0);this.schedule();if(this.options.onScene)this.options.onScene({id,name:entry.name,orientation:orient});
      return true;
    }
    setOrientation(orientation){return this.setEnvironment(this.sceneId,orientation);}
    setQuality(q){if(!QUALITY[q])throw Error('Unknown quality: '+q);this.quality=q;this.resize();this.draw(0);this.schedule();}
    setReducedMotion(on){this.reduceMotion=!!on;if(on)this.eventList=[];this.draw(0);this.schedule();}
    setPaused(paused){this.paused=!!paused;this.lastTick=0;this.draw(0);this.schedule();}
    trigger(kind,point={x:.5,y:.5}){
      if(!EVENTS[kind])throw Error('Unknown environment event: '+kind);
      if(this.reduceMotion||this.quality==='static')return false;
      this.eventList.push({kind,at:performance.now(),duration:EVENTS[kind],x:clamp(Number(point.x)||0,0,1),y:clamp(Number(point.y)||0,0,1)});
      if(this.eventList.length>6)this.eventList.shift();this.schedule();return true;
    }
    geometry(){
      let iw=this.image.naturalWidth,ih=this.image.naturalHeight,s=Math.max(this.w/iw,this.h/ih);
      return {x:(this.w-iw*s)/2,y:(this.h-ih*s)/2,w:iw*s,h:ih*s};
    }
    rect(r,g){return {x:g.x+r[0]*g.w,y:g.y+r[1]*g.h,w:r[2]*g.w,h:r[3]*g.h};}
    motionEnabled(){return !this.reduceMotion&&this.quality!=='static';}
    cancel(){if(this.raf)cancelAnimationFrame(this.raf);this.raf=0;this.lastTick=0;}
    schedule(){
      if(this.destroyed||document.hidden||!this.image||!this.motionEnabled()||this.paused){this.cancel();return;}
      if(!this.raf)this.raf=requestAnimationFrame(this.tick.bind(this));
    }
    tick(now){
      this.raf=0;if(this.destroyed||document.hidden||!this.motionEnabled()||this.paused)return;
      let dt=this.lastTick?Math.min(.1,(now-this.lastTick)/1000):0;this.lastTick=now;
      let slowed=this.eventList.some(e=>e.kind==='stasis'&&now-e.at<e.duration);
      this.t+=dt*(slowed?.22:1);
      let q=QUALITY[this.quality];if(!this.lastDraw||now-this.lastDraw>=1000/q.fps-1){this.lastDraw=now;this.draw(now);}
      this.schedule();
    }
    draw(now=performance.now()){
      if(!this.image||this.destroyed)return;
      let c=this.ctx,g=this.geometry();c.setTransform(this.canvas.width/this.w,0,0,this.canvas.height/this.h,0,0);
      c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle='#10141e';c.fillRect(0,0,this.w,this.h);
      c.drawImage(this.image,g.x,g.y,g.w,g.h);
      if(!this.motionEnabled()){this.frameCount++;return;}
      let t=this.t,q=QUALITY[this.quality];
      if(q.warp)for(let warp of this.warps)warp.render(c,this.rect(warp.zone.r,g),t,q.strips);
      for(let [i,m] of this.scene.mists.entries()){
        let r=this.rect(m.r,g);
        for(let j=0;j<3;j++){
          let a=t*m.speed*.18+i*1.71+j*2.09,frac=.5+.28*Math.sin(a);
          radial(c,r.x+r.w*frac,r.y+r.h*(.53+.13*Math.cos(a*.72+j)),r.w*.47,r.h*(.46+.07*Math.sin(a+j)),m.color,m.opacity*(.46+.13*Math.sin(a+j)),'screen');
        }
      }
      for(let [i,l] of this.scene.glows.entries()){
        let alpha=l.intensity*(.74+.17*Math.sin(t*l.rate*2.4+i*1.7)+.11*fracture(t*l.rate+i));
        radial(c,g.x+l.x*g.w,g.y+l.y*g.h,l.rx*g.w,l.ry*g.h,l.color,alpha,'screen');
      }
      if(this.scene.warps.some(w=>w.kind==='caustic'))this.caustics(c,g,t);
      for(let field of this.fields)field.render(c,this.rect(field.zone.r,g),t,q,this.h);
      if(this.scene.lightning)this.lightning(c,g,t,this.scene.lightning);
      this.drawEvents(c,now||performance.now());
      this.frameCount++;
    }
    caustics(c,g,t){
      for(let z of this.scene.warps.filter(w=>w.kind==='caustic')){
        let r=this.rect(z.r,g);c.save();c.beginPath();c.ellipse(r.x+r.w/2,r.y+r.h/2,r.w/2,r.h/2,0,0,TAU);c.clip();
        // Soft, drifting pools of refracted light instead of hard lines.
        for(let j=0;j<13;j++){
          let f=(j+.5)/13;
          let x=r.x+r.w*(.5+.41*Math.sin(j*2.399+t*.31));
          let y=r.y+r.h*(f+.045*Math.sin(t*.47+j));
          let alpha=.022+.018*(.5+.5*Math.sin(t*.86+j*1.7));
          radial(c,x,y,r.w*(.10+.04*Math.sin(j*1.2+t*.33)),r.h*.032,
            '#90e9e4',alpha,'screen');
        }c.restore();
      }
    }
    lightning(c,g,t,def){
      let period=def.period,phase=(t+1.1)%period;if(phase>1)return;
      // One gradual short flash, no repetitive high-frequency strobe.
      let ease=Math.sin(Math.PI*clamp(phase,0,1));let flash=.17*ease;
      radial(c,g.x+def.start[0]*g.w,g.y+def.start[1]*g.h,.49*g.w,.43*g.h,def.color,flash,'screen');
      if(phase>.08&&phase<.62){
        let random=rng(hash(this.sceneId+Math.floor((t+1.1)/period))),start=def.start,end=def.end;
        c.save();c.globalCompositeOperation='screen';c.strokeStyle=rgba(def.color,.48*ease);c.lineWidth=1.3;c.shadowColor=def.color;c.shadowBlur=9;c.beginPath();
        for(let i=0;i<=10;i++){let f=i/10,x=g.x+(start[0]+(end[0]-start[0])*f+(i&&i<10?(random()-.5)*.045:0))*g.w,y=g.y+(start[1]+(end[1]-start[1])*f)*g.h;if(i)c.lineTo(x,y);else c.moveTo(x,y);}
        c.stroke();c.restore();
      }
    }
    drawEvents(c,now){
      this.eventList=this.eventList.filter(e=>now-e.at<e.duration);
      for(let e of this.eventList){
        let f=clamp((now-e.at)/e.duration,0,1),a=Math.sin(Math.PI*f),x=e.x*this.w,y=e.y*this.h,r=Math.min(this.w,this.h);
        if(e.kind==='check'){radial(c,x,y,this.w*.58,this.h*.58,'#ff352f',a*.19,'screen');}
        else if(e.kind==='checkmate'){radial(c,x,y,this.w*.73,this.h*.67,'#f9d56d',a*.26,'screen');}
        else if(e.kind==='stasis'){radial(c,x,y,this.w*.78,this.h*.78,'#79d7ff',a*.15,'screen');}
        else if(e.kind==='black-hole'){
          radial(c,x,y,r*.36*(.5+f),r*.36*(.5+f),'#160a25',a*.53,'source-over');
          c.save();c.strokeStyle=rgba('#b46dff',a*.66);c.lineWidth=2;c.beginPath();c.arc(x,y,r*.36*(1-f)+14,0,TAU);c.stroke();c.restore();
        }else{
          let col=e.kind==='awakening'?'#a5eaff':e.kind==='capture'?'#ffb768':'#b194ff';
          radial(c,x,y,r*(.1+f*.45),r*(.1+f*.45),col,a*.19,'screen');c.save();c.globalCompositeOperation='screen';c.strokeStyle=rgba(col,a*.64);c.lineWidth=2;
          c.beginPath();c.arc(x,y,r*(.045+f*.40),0,TAU);c.stroke();c.restore();
        }
      }
    }
    getStats(){return {environment:this.sceneId,orientation:this.loadedOrientation,quality:this.quality,width:this.canvas.width,height:this.canvas.height,paused:this.paused,reducedMotion:this.reduceMotion,frames:this.frameCount};}
    destroy(){
      this.destroyed=true;this.loadToken++;this.cancel();this.observer.disconnect();this.motionQuery.removeEventListener('change',this.onMotion);document.removeEventListener('visibilitychange',this.onVisibility);this.canvas.remove();this.warps=[];this.fields=[];this.image=null;
    }
  }
  global.SummoningChessEnvironmentRenderer=EnvironmentRenderer;
})(window);
