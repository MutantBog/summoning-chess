/* Original procedural 3D characters. Local coordinates: Y up, +Z toward camera.
   Each piece of the costume is bound to a joint. Meshes are built only once.
   Software depth buffer keeps the same models available without WebGL. */
(function(root){
'use strict';
const {sin,cos,PI,max,min,abs,pow}=Math, tau=2*PI;
function add(a,b){return a.map((v,i)=>v+b[i])}
function mul(a,k){return a.map(v=>v*k)}
function unit(a){return mul(a,1/(Math.hypot(...a)||1))}
function cross([x,y,z],[a,b,c]){return [y*c-z*b,z*a-x*c,x*b-y*a]}
const zero=[0,0,0];
// Affine joints stored as three basis vectors and a translation.
function point(m,[x,y,z],w=1){return [0,1,2].map(i=>m[i]*x+m[i+3]*y+m[i+6]*z+m[i+9]*w)}
function joint(parent,offset=zero,roll=0,yaw=0,pitch=0){
 const a=cos(roll),b=sin(roll),c=cos(yaw),d=sin(yaw),e=cos(pitch),f=sin(pitch);
 const x=[a*c,b*c,-d],y=[a*d*f-b*e,b*d*f+a*e,c*f],z=cross(x,y);
 return parent?[...point(parent,x,0),...point(parent,y,0),...point(parent,z,0),...point(parent,offset)]:[...x,...y,...z,...offset];
}
function material(hex,metal=0,light=0){
 const n=parseInt(hex,16);return [n>>16,(n>>8)&255,n&255,metal,light];
}
function sculpt(dark){
 const meshes=[],pick=(a,b,m=0,l=0)=>material(dark?b:a,m,l),
 cloth=pick('e8e2d8','302440'),silk=pick('fffaf1','563565'),shade=pick('918894','181323'),
 lining=pick('544659','100f1c'),trim=pick('d79a42','896081',1),gold=pick('ffda87','d4b1c9',1),
 boot=pick('463339','19141e'),skin=pick('d19371','b27a70'),face=pick('f2bfa0','d19c8b'),
 hair=pick('d7dae2','211b2d'),hair2=pick('fff9ef','3c2c4a'),hair3=pick('878692','100f18'),
 eye=pick('36222b','130e17'),jewel=pick('22baff','bd36ff',.65,.45),spark=pick('c1fbff','ffaeff',.5,.75);
 let mesh;
 function bind(name){mesh={name,p:[],faces:[]};meshes.push(mesh)}
 function surface(rows,n,fn,color,loop=true){
  let base=mesh.p.length/3;
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
   mesh.p.push(...fn(i,j*tau/n,j));
   if(i&&(loop||j<n-1)){
    const a=base+(i-1)*n+j,b=a+(j===n-1?1-n:1),mat=typeof color==='function'?color(i,j):color;
    if(mat)mesh.faces.push([a,b,a+n,mat],[b,b+n,a+n,mat]);
   }
  }
 }
 // Each ring is [y, radius X, radius Z, shift X, shift Z].
 function lathe(rings,col,n=12){
  surface(rings.length,n,(i,t)=>{
   let [y,x,z=x,dx=0,dz=0]=rings[i];return [dx+x*sin(t),y,dz+z*cos(t)];
  },col)
 }
 function oval([x,y,z],a,b,c,col,n=10){
  lathe([-1,-.78,-.33,.25,.75,1].map(k=>{let r=Math.sqrt(1-k*k);return [y+k*b,r*a,r*c,x,z]}),col,n)
 }
 // Tapered tubes with transported local axes for locks, fingers, staffs and embroidery.
 function strand(path,col,n=6){
  let u=abs(path[1][1]-path[0][1])>abs(path[1][0]-path[0][0])?[1,0,0]:[0,1,0];
  const axes=path.map((p,i)=>{
   const dir=unit(add(path[min(i+1,path.length-1)].slice(0,3),mul(path[max(0,i-1)].slice(0,3),-1)));
   let v=unit(cross(dir,u));u=cross(v,dir);return [u,v]
  });
  surface(path.length,n,(i,t)=>{
   const [x,y,z,r]=path[i],[a,b]=axes[i];
   return [x,y,z].map((v,k)=>v+r*(a[k]*cos(t)+b[k]*sin(t)))
  },col)
 }
 function gem(x,y,z,r){
  lathe([[-1.4,0],[-.28,.96],[.35,.83],[1.35,0]].map(([h,w])=>[y+h*r,r*w,r*w*.77,x,z]),(i,j)=>j%4===0&&i===3?spark:jewel,6)
 }
 bind('base');
 for(let s of [-1,1]){
  let x=s*23,z=s*10;
  oval([x,6,z+6],10,6,16,boot);
  strand([[x,4,z,8],[x,26,z,9],[s*14,70,0,10]],shade,10)
 }
 lathe([[16,39,26],[74,20,16],[105,19,14]],lining,18);
 // Long split brocade panels with folded edges and contrasting inner lining.
 for(let s of [-1,1]){
  const heights=[8,11,13,18,40,69,88,103],width=[51,50,49,47,38,29,23,19];
  surface(8,29,(i,_,j)=>{
   const f=1-i/7,t=.04+f*.37+j/28*3.18,w=width[i]+(2+f*3)*sin(t*10)+.85*cos(t*20);
   return [s*w*sin(t)-f*f*14,heights[i]+f*(5*sin(4*t)+4*cos(t*7)+6),w*.73*cos(t)-f*f*7];
  },(i,j)=>j===0||i===2?gold:j===1||i===1||i===3?trim:j%6===0?shade:cloth,false)
 }
 // A trailing mantle, pivoted behind the shoulders.
 bind('cloak');
 for(let s of [-1,1]){
  surface(12,19,(i,_,j)=>{
   let u=i/11,v=j/18,w=u*u;
   return [s*(10+20*v+u*26*v+5*sin(u*8+v))-w*37,-u*139+w*(15*cos(v*13)+v*18),-10-u*28-5*sin(v*17+u*6)+v*12];
  },(i,j)=>j===17||i===11?trim:j===16?gold:j%5===0?shade:silk,false);
 }
 bind('torso');
 lathe([[-6,19,15],[6,18,14],[25,23,15],[40,30,18],[50,28,16],[56,13,12],[63,9,9]],(i,j)=>j===0||j===15?shade:cloth,16);
 lathe([[-5,20,16],[-3,21,17],[0,21,17],[7,21,16],[9,21,17],[11,19,15]],i=>[null,trim,gold,boot,trim,gold][i],18);
 oval([0,4,17],8,8,3,trim);gem(0,4,20,4.6);
 for(let s of [-1,1]){
  for(let q=0;q<2;q++){
   const z=q?2:0;
   strand([[s*27,51,7,3],[s*15,43,16,3.2],[0,32+z,20+z,3],[-s*18,20+z,12+z,2.4]],q?trim:shade);
   strand([[s*26,54,8,1.3],[s*15,46,17,1.3],[0,37,22,1],[-s*18,24,13,1]],gold);
  }
  strand([[s*3,0,18,1],[s*13,-8,15,1],[s*22,-9,7,1],[s*23,4,0,1]],trim);
  // Raised collar.
  strand([[s*20,64,-11,1],[s*19,57,-3,7],[s*12,49,12,5],[0,43,20,1]],silk);
  strand([[s*20,64,-11,1],[s*21,60,0,1.7],[s*12,53,13,1.6],[0,46,21,.6]],gold);
 }
 oval([0,36,22],6,7,3,trim);gem(0,36,25,3.7);
 // Wind-swept front sash.
 for(let s of [-1,1]){
  strand([[s*18,46,15,.9],[s*14,35,19,1],[s*8,28,22,1],[0,24,23,.8]],gold);
  for(let i=1;i<=3;i++)oval([s*i*3,24+i*1.45,23-i*.4],1.4,1.4,1.2,trim,6)
 }
 oval([0,24,23],4,5,2,gold,8);oval([0,24,25],2.6,3.5,1.7,jewel,7);
 bind('sash');
 surface(13,7,(i,_,j)=>{
  let f=i/12;return [-50*f*f+(j-3)*(1.7+f*1.6)+5*sin(f*6),-89*f+f*f*(j-3)*2,18+f*26+4*sin(9*f+j*.3)]
 },(i,j)=>j===0||j===5||i===11?trim:j===2?cloth:silk,false);
 bind('head');
 oval([0,-11,0],9,11,9,skin);
 oval([0,2,0],13.2,17,13,hair3,14);
 lathe([[-13,4,5,0,6],[-9,9,9,0,4],[-1,11.6,12,0,2],[7,11.6,12,0,1],[13,10,10],[16,4,5]],face,14);
 for(const s of [-1,1]){
  // Framing locks, cheek highlights and a silver edge to each brow.
  strand([[s*7,12,9,2],[s*11,7,9,2.6],[s*12,0,7,1.3],[s*15,-8,1,.1]],hair2);
  strand([[s*9,11,6,1.4],[s*14,6,-3,1.8],[s*15,2,-14,1],[s*12,5,-23,.1]],hair);
  strand([[s*3,4,14,.4],[s*6,4.8,13,.65],[s*10,5,10,.1]],hair);
  strand([[s*4,-2,13,.3],[s*8,-1,11,.9],[s*10,-3,8,.2]],skin);
  oval([s*11,0,.6],2.5,4,3,skin,7);
  strand([[s*1,3,14,1],[s*5,4,13,1.8],[s*10,4,9,.5]],hair3);
  oval([s*5,1.5,13],3,1,1,eye,7);
  oval([s*5.3,1.7,13.9],1.1,.65,.55,spark,6);
  strand([[s*10,-3,8,2],[s*8,-8,11,3],[0,-12,12,3]],hair);
  for(let j=0;j<4;j++){
   let x=s*(10-j*2);
   strand([[x,10,8,3],[x*1.2,14,0,4],[x*1.4,11-j,-10,4],[x*1.5-5,6-j*3,-19,4],[x*1.8-11,8-j*4,-30,2.5],[x*2-18,13-j*6,-39,.1]],j%2?hair:hair2);
  }
 }
 strand([[0,5,12,1],[0,-3,16,2.5],[0,-4,13,2]],skin);
 oval([0,-7.5,13],4,1,.8,eye);
 for(let j=-3;j<=3;j++){
  let y=(dark?-20:-33)+abs(j)*3;
  strand([[j*2.6,-9,11-abs(j),3],[j*2.7,-13,11,3.2],[j*2,-16,13,2.8],[j*2-4,y,16-abs(j),.1]],j%2?hair:hair2)
 }
 for(let s of [-1,1])strand([[0,-5,14,1.4],[s*4,-6,15,2],[s*9,-11,11,.3]],hair2);
 for(let s of [-1,1]){
  bind('upper'+s);
  lathe([[-35,9],[-29,11],[-15,12],[1,13],[6,8]],cloth);
  lathe([[-10,12],[-7,16],[-5,16],[0,16],[7,13],[10,4],[10,0]],i=>[null,trim,gold,shade,silk,trim,gold][i]);
  for(let k=-1;k<=1;k++)strand([[0,8,k*5,1],[s*11,6,k*6,2],[s*(dark?22:19),dark?9:2,k*7,.1]],trim);
  bind('arm'+s);
  lathe([[-32,6],[-24,8],[-10,10],[0,11],[6,7],[6,0]],i=>i===1?trim:shade);
  lathe([[-29,8],[-27,9],[-25,9],[-14,10],[-12,11],[-11,9]],i=>i===3?boot:i%2?trim:gold);
  for(let k=0;k<3;k++)oval([0,-24+k*4,9],1.4,1.4,1.2,gold,5);
  for(let d of [-1,1])strand([[0,-26,9,.6],[5*d,-20,8.8,.8],[0,-14,10.6,.6]],gold);
  oval([0,-20,10.2],2.1,2.5,1.5,jewel,7);
  bind('drape'+s);
  surface(8,11,(i,_,j)=>[s*(j-5)*(1.9+i*.18)-i*2,-i*6.7+i*.95*abs(j-5),-2-5*sin(j*1.5+i*.4)-i*2],(i,j)=>i===7||j===0||j===9?trim:cloth,false);
  bind('palm'+s);
  oval([0,-3,0],5.1,6,3.7,skin,8);
  for(let i=-1.5;i<=1.5;i++){
   let x=i*2.25;
   strand([[x,-5,1,1.45],[x*1.2,-9,1,1.27],[s===1?x*1.65:x,-(s===1?15-abs(i):10),s===1?2:5,.72]],face,5)
  }
  strand([[-3,0,0,2],[-6,-3,2,1.7],[-7,-6,4,.85]],skin)
 }
 bind('staff');
 lathe([[-135,0],[-128,3],[-121,2],[-20,2],[-18,3],[12,3],[15,2],[41,2.3],[47,5],[52,3],[57,0]],i=>i===3||i===5||i===7?boot:i%2?trim:gold,9);
 for(let k=0;k<4;k++){
  let a=k*PI/2;
  strand([[0,42,0,1],[4*cos(a),52,4*sin(a),3],[14*cos(a),62,14*sin(a),2],[17*cos(a),73,17*sin(a),1.6],[12*cos(a),83,12*sin(a),.1]],k%2?trim:gold);
 }
 const ring=[];
 for(let j=0;j<=32;j++){let a=j*tau/32;ring.push([18*sin(a),69+18*cos(a),3*sin(a*2),j%4===0?1.9:.85])}
 strand(ring,trim,5);
 strand([[0,83,0,1],[0,87,0,2.2],[0,95,0,0]],gold);
 gem(0,69,0,9.7);
 for(const m of meshes){m.p=Float32Array.from(m.p);m.screen=new Float32Array(m.p.length)}
 return meshes;
}
// Roll, turn, gaze, nod, right upper/forearm, reach, wrist, staff arm, lift, staff tilt.
const poses=[
 ['Watch',0,0,.24,0,.52,1.05,.36,-.28,-1.06,-1.77,-.09],
 ['Read the field',-.08,.18,.43,.36,.31,.74,.68,-.6,-.86,-1.81,.04],
 ['Weigh a spell',.04,-.16,.12,.23,.49,2.35,1,.26,-1.21,-1.85,-.15],
 ['Stand guard',-.04,.08,.15,-.06,.95,.25,.14,-.05,-1.29,-1.62,-.02],
 ['Study the crystal',.05,-.27,-.84,-.31,.22,.63,.1,.3,-.75,-2.04,-.23],
 ['Meditate',.04,.02,-.26,.19,.04,2.86,1.07,.02,-.62,-2.08,.16],
 ['Challenge',.09,.19,.3,-.22,1.02,1.82,.38,-.44,-1.41,-1.62,-.04],
 ['Consider',-.08,-.13,.38,.17,.21,2.99,.56,.5,-1.05,-1.75,.18],
 ['Survey',-.03,.3,.57,-.05,.77,1.23,.27,.21,-1.29,-1.62,-.16],
 ['Rest',.07,-.23,.02,.04,.3,.16,.1,.3,-.96,-1.73,.07]
];
const clamp=x=>min(1,max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
function mix(a,b,f){return a.map((x,i)=>x+(b[i]-x)*f)}
const reactions={
 capture:[.14,-.26,.4,.36,.39,2.33,.94,.24,-1.09,-1.64,-.12],
 check:[.08,.22,.52,-.08,.97,2.58,.68,-.56,-1.14,-1.96,-.24],
 victory:[-.04,.03,.33,-.32,2.07,2.65,.23,.18,-1.42,-1.91,.04],
 defeat:[-.16,-.14,.05,.65,.23,.02,.12,.12,-.94,-1.66,.19]
};
// Shoulder, elbow, wrist, torso twist and staff tilt offsets at release.
const gestures={
 Temporal:[.1,.26,-.58,-.21,.15],Spatial:[-.28,.19,.48,.31,.08],
 Necromancy:[-.48,.62,.22,-.12,.21],Elemental:[.34,-.37,-.32,.26,.18],
 Illusion:[.12,.12,.64,-.32,.34],Protective:[-.36,.71,-.58,-.28,.08],
 Arcane:[.08,.02,.18,.09,-.04],Chaos:[.42,-.24,.59,-.29,.19]
};
function rig(dark,time,opt={}){
 const cycle=time/(dark?7.6:6.8)+(dark?3:0),index=opt.pose==null?Math.floor(cycle)%10:opt.pose;
 const idle=poses[index].slice(1),breath=sin(time*1.86+dark*2),wind=sin(time*2.4);
 let p=mix(idle,poses[(index+1)%10].slice(1),opt.pose==null?smooth(smooth((cycle%1-.56)/.44)):0);
 const cast=opt.action==='cast',t=opt.elapsed||0,aim=opt.aim||0;
 let intensity=0;
 if(reactions[opt.reaction]){
  const age=opt.age||0,final=['victory','defeat'].includes(opt.reaction);
  p=mix(p,reactions[opt.reaction],smooth(age/(final?.85:.21))*(final?1:1-smooth((age-.58)/.86)))
 }
 if(opt.action){
  const cock=smooth(t/.11)*(1-smooth((t-.1)/.14));
  intensity=smooth((t-.085)/.15)*(1-smooth((t-(cast?.5:.67))/.46));
  p=mix(p,[.12,-.2,-.1,-.1,.62,2.62,.64,.23,-1.16,-2.04,.12],cock);
  p=mix(p,[-.16,.16,.61,-aim*.6+.1,1.7+aim*.64,1.68+aim,.32,.07,-1.36,cast?-2.14:-1.73,cast?-.29:.04],intensity);
  if(cast&&gestures[opt.school]){
   const g=gestures[opt.school],sweep=sin(t*12)*intensity;
   [4,5,7,1,10].forEach((k,i)=>p[k]+=intensity*g[i]);
   p[7]+=sweep*g[2];p[5]+=sweep*g[0]*.65
  }
  if(!cast)p[5]+=.24*sin(t*8)*intensity;
 }
 let [roll,turn,gaze,nod,upper,lower,reach,wrist,left,lift,tilt]=p;
 const base=joint(null,zero,0,.34+(opt.yaw||0),.035),torso=joint(base,[0,103+.85*breath,0],roll+.012*breath,turn,.035);
 const bones={base,torso,head:joint(torso,[0,73,2],-.035,gaze+.33,nod+.03*breath),
  sash:joint(torso,[0,0,0],-.04*wind-.12*intensity,.04,.06*breath),
  cloak:joint(torso,[0,49,-4],-.04-.04*wind-.13*intensity,0,.06+.06*breath)};
 for(let s of [-1,1]){
  const angle=s===1?upper:left, elbow=s===1?lower:lift;
  const u=bones['upper'+s]=joint(torso,[s*26,44,0],angle,0,-.12);
  const a=bones['arm'+s]=joint(u,[0,-31,0],elbow-angle+.032*breath,0,s===1?-reach:-.26);
  bones['drape'+s]=joint(base,point(joint(null,zero,0,-.34-(opt.yaw||0)),point(a,[0,-9,-5])),wind*.08-.17,0,.14);
  const h=bones['palm'+s]=joint(a,[0,-30,0],s===1?wrist:0);
  if(s===-1)bones.staff=joint(null,point(h,[0,-5,4]),tilt+.014*wind,.28+(opt.yaw||0));
 }
 return {bones,intensity,index};
}
function triangles(ctx,meshes,bones,dark,buf,mirror){
 const {width:w,height:h}=ctx.canvas,scale=h/288,sign=mirror?-1:1;
 const project=([x,y,z])=>[w*.5+sign*scale*x,h-11*scale-y*scale,z*scale];
 if(!buf.img||buf.img.width!==w||buf.img.height!==h){
  buf.img=ctx.createImageData(w,h);buf.color=new Uint32Array(buf.img.data.buffer);buf.depth=new Float32Array(w*h)
 }
 const {img,color,depth}=buf;
 depth.fill(-Infinity);color.fill(0);
 for(const mesh of meshes){
  const {p,faces,screen:q}=mesh,m=bones[mesh.name];
  for(let i=0;i<p.length;i+=3){
   let x=p[i],y=p[i+1],z=p[i+2];
   q[i]=w*.5+scale*(m[0]*x+m[3]*y+m[6]*z+m[9])*sign;
   q[i+1]=h-scale*(11+m[1]*x+m[4]*y+m[7]*z+m[10]);
   q[i+2]=scale*(m[2]*x+m[5]*y+m[8]*z+m[11]);
  }
  for(let i=0;i<faces.length;i++){
   const f=faces[i],a=f[0]*3,b=f[1]*3,c=f[2]*3,mat=f[3];
   const x=q[a],y=q[a+1],z=q[a+2],bx=q[b]-x,by=q[b+1]-y,bz=q[b+2]-z,cx=q[c]-x,cy=q[c+1]-y,cz=q[c+2]-z;
   const det=bx*cy-cx*by;
   if(abs(det)<.004)continue;
   let l=max(0,Math.ceil(x+min(0,bx,cx))),r=min(w-1,Math.floor(x+max(0,bx,cx)));
   let top=max(0,Math.ceil(y+min(0,by,cy))),bottom=min(h-1,Math.floor(y+max(0,by,cy)));
   if(l>r||top>bottom)continue;
   let nx=by*cz-bz*cy,ny=bz*cx-bx*cz;
   const inv=(det<0?-1:1)/Math.sqrt(nx*nx+ny*ny+det*det);
   nx*=inv*sign;ny*=-inv;
   const nz=det*inv,metal=mat[3],lum=mat[4],direct=max(0,.62*nx+.65*ny+.44*nz);
   const back=max(0,-.76*nx+.34*ny-.2*nz),rim=back*back;
   const light=.36+.73*direct+.1*ny+lum+.18*metal;
   const shine=metal*pow(max(0,.38*nx+.39*ny+.838*nz),14)*160;
   const red=min(255,mat[0]*light+shine+rim*(dark?149:67))|0;
   const green=min(255,mat[1]*light+shine+rim*(dark?65:152))|0;
   const blue=min(255,mat[2]*light+shine+rim*222+7)|0;
   const pixel=0xff000000|blue<<16|green<<8|red;
   const du=cy/det,dv=-by/det;
   for(let j=top;j<=bottom;j++){
    let u=(l-x)*du-(j-y)*cx/det,v=(l-x)*dv+(j-y)*bx/det;
    for(let k=l,idx=j*w+l;k<=r;k++,idx++,u+=du,v+=dv){
     if(u<-.0001||v<-.0001||u+v>1.0001)continue;
     const d=z+u*bz+v*cz;
     if(d>depth[idx]){depth[idx]=d;color[idx]=pixel}
    }
   }
  }
 }
 ctx.putImageData(img,0,0);
 return {hand:project(point(bones.palm1,[0,-15,1])),crystal:project(point(bones.staff,[0,69,0]))}
}
function glow(ctx,x,y,r,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'#fff');g.addColorStop(.12,color);g.addColorStop(.4,color+'75');g.addColorStop(1,color+'00');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
function create(canvas,dark){
 const ctx=canvas.getContext('2d'),meshes=sculpt(dark),buf={},tint=dark?'#cd6aff':'#5adcff';
 return function draw(time,opt={}){
  const {bones,intensity,index}=rig(dark,time,opt);
  const {hand,crystal}=triangles(ctx,meshes,bones,dark,buf,opt.mirror);
  const {width:w,height:h}=canvas,k=h/288;
  ctx.save();
  ctx.globalCompositeOperation='destination-over';
  ctx.translate(w/2,h-k*10);ctx.scale(k,k*.2);
  const g=ctx.createRadialGradient(0,0,10,0,0,97);
  g.addColorStop(0,'#060412ee');g.addColorStop(1,'#09031800');ctx.fillStyle=g;ctx.fillRect(-98,-98,196,196);
  ctx.strokeStyle=tint;ctx.globalAlpha=.48+intensity*.42;
  for(let r of [48,53]){
   ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.lineWidth=1.5;ctx.stroke()
  }
  ctx.rotate(.14*time);
  for(let i=0;i<16;i++){ctx.rotate(PI/8);ctx.beginPath();ctx.moveTo(46,-4);ctx.lineTo(58,0);ctx.lineTo(46,4);ctx.stroke()}
  ctx.restore();ctx.save();ctx.globalCompositeOperation='lighter';
  glow(ctx,...crystal.slice(0,2),k*(25+3*sin(time*3)+intensity*16),tint);
  if(intensity)glow(ctx,hand[0],hand[1],k*intensity*(opt.action==='cast'?24:12),tint);
  for(let i=0;i<13;i++){
   let a=i*2.4+time*.7,r=(14+i%5*2)*k;
   ctx.globalAlpha=.53+.42*sin(a*2);ctx.fillStyle=tint;
   ctx.beginPath();ctx.arc(crystal[0]+r*cos(a),crystal[1]+r*sin(a),k*.9,0,tau);ctx.fill()
  }
  ctx.restore();
  return {hand,crystal,index};
 }
}
root.SCFigures={create,poses:poses.map(p=>p[0])};
})(globalThis);
