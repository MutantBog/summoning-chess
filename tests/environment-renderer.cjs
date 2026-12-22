/* Optional native Canvas fixture; requires Node + @napi-rs/canvas.
   Exercises the actual integrated adapter in a simulated DOM, not a browser. */
const {createCanvas,Image:NativeImage}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const srcDescriptor=Object.getOwnPropertyDescriptor(NativeImage.prototype,'src');
let layers=[],observers=[],w=960,h=540,raf=0,reduced=false,motionListeners=[],events={};
const storage=new Map();
global.window=global;global.devicePixelRatio=1;global.location={search:'?environment=02-volcanic-fortress'};
global.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
global.sessionStorage=global.localStorage;
global.Image=function(){const im=new NativeImage();Object.defineProperty(im,'src',{get(){return srcDescriptor.get.call(im);},set(src){srcDescriptor.set.call(im,fs.readFileSync(path.join(root,src)));}});return im;};
function node(){
 const children=[],handlers={};
 return {style:{},dataset:{},children,handlers,setAttribute(){},appendChild(c){children.push(c)},querySelectorAll(){return children.filter(c=>typeof c.getContext==='function')},addEventListener(k,f){handlers[k]=f},get clientWidth(){return w},get clientHeight(){return h},getBoundingClientRect(){return{width:w,height:h}}};
}
const body=node();body.prepend=c=>layers.unshift(c);body.classList={add(){}};
const labels=[node(),node()],buttons=[node(),node()];
global.document={body,hidden:false,createElement(tag){if(tag!=='canvas')return node();const c=createCanvas(1,1);c.style={};c.setAttribute=()=>{};c.remove=()=>{for(let layer of layers)layer.children=layer.children.filter(x=>x!==c);};return c;},querySelectorAll(q){return q==='[data-sc-graphics]'?buttons:q==='[data-sc-environment-name]'?labels:[];},addEventListener(){},removeEventListener(){}};
global.ResizeObserver=class{constructor(fn){this.fn=fn;observers.push(this);}observe(){}disconnect(){this.disconnected=true;}};
global.matchMedia=()=>({get matches(){return reduced},addEventListener(k,f){motionListeners.push(f)},removeEventListener(){}});
global.requestAnimationFrame=()=>++raf;global.cancelAnimationFrame=()=>{};
global.addEventListener=(k,f)=>{events[k]=f};global.removeEventListener=()=>{};
for(const p of ['environment-config','rotation','environment-engine','game-environment'])require('../assets/environments/'+p+'.js');
const wait=async(fn)=>{for(let i=0;i<100;i++){if(fn())return;await new Promise(r=>setTimeout(r,10));}throw Error('Timed out waiting for renderer')};
(async()=>{
 const game=global.SCGameEnvironment;await wait(()=>game.getStats().frames>0);
 assert.equal(game.id,'02-volcanic-fortress');assert.equal(game.getStats().orientation,'landscape');
 assert.equal(labels[0].textContent,'Volcanic Fortress');assert.equal(labels[1].textContent,'Volcanic Fortress');
 assert.equal(layers[0].dataset.environment,game.id);assert.equal(layers[0].children.length,1);
 console.log('PASS integrated initialization and labels');
 w=540;h=960;observers[0].fn();events.resize();
 await wait(()=>game.getStats().orientation==='portrait');
 assert.equal(game.id,'02-volcanic-fortress');assert.equal(layers[0].dataset.orientation,'portrait');
 console.log('PASS automatic portrait switching without rotating environment');
 buttons[0].handlers.click();assert.equal(game.getStats().quality,'ultra');
 assert.equal(buttons[1].textContent,'Graphics: Ultra');
 buttons[1].handlers.click();assert.equal(game.getStats().quality,'static');
 assert.equal(game.pulse('capture'),false);
 assert.equal(global.SCEnvironmentRotation.quality(),'static');
 game.setQuality('high');assert.equal(game.pulse('awakening'),true);
 reduced=true;motionListeners.forEach(fn=>fn({matches:true}));assert.equal(game.getStats().reducedMotion,true);assert.equal(game.pulse('check'),false);
 reduced=false;motionListeners.forEach(fn=>fn({matches:false}));assert.equal(game.getStats().reducedMotion,false);
 console.log('PASS shared graphics, event suppression in static/reduced motion');
 events.pagehide({persisted:true});assert.equal(game.getStats().paused,true);
 events.pageshow({persisted:true});assert.equal(game.getStats().paused,false);
 events.pagehide({persisted:false});assert(observers[0].disconnected);
 console.log('PASS page lifecycle pause/resume/disposal');
})().catch(e=>{console.error(e);process.exitCode=1;});
