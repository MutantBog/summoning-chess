'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),Duel=require('../online/duel.cjs');
const read=p=>fs.readFileSync(p,'utf8');
const files=['cards/shared-art',...['temporal','spatial','necromancy','elemental','illusion','protective','arcane','chaos'].map(n=>'cards/'+n),'interface/chaos-catalog','interface/illustrations','interface/chaos-demo','audio/spell-sounds','effects/spell-effects'];
const cards=vm.runInNewContext(files.map(f=>read('assets/'+f+'.js')).join('\n;\n')+`
 cards.map(c=>{
 const n=c.name,[shape,frame]=SpellFX.defs[n];
 if(!Grimoire.shapes[shape]||!SpellFX.frames[frame]||!SpellAudio.scores[n]||!castingByName[n]||!c.description||!Grimoire.art(n).includes('<svg'))throw Error(n);
 ChaosDemo.scene(n,illustrations[n]);return n
 })`);
for(const page of ['chaos','arcane','online','index']){
 const scripts=[...read(page+'.html').matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].map(([,attrs,body])=>{
 const src=attrs.match(/src="([^"?]+)/)?.[1];return src?read(src):body
 });new vm.Script(scripts.join('\n;\n'),{filename:page})
}
const fresh=(mode='chaos')=>new Duel(mode,['Balanced','Balanced']);
const move=(from,to)=>({type:'move',from,to});
const targets={
 Haste:[48],Slow:[8],Stasis:[8],'Eternal Prison':[8],Blink:[48,40],Transposition:[48,49],Recall:[40,48],Portal:[21,22],'Gravity Well':[8,16],Banishment:[8],'Dimensional Rift':[24],'Vengeful Spirit':[48],'Soul Exchange':[48],Possession:[8],'Phoenix Rising':[48],Frostbite:[8],'Lightning Strike':[8],Gust:[8,16],Firewall:[24],'Chain Lightning':[8],Earthquake:[8],Meteor:[9],'Mirror Image':[8],Phantom:[56],Mimic:[48,3],Polymorph:[1],Ascension:[48],'Mind Control':[8,16],Sanctuary:[48],Ward:[48],Fortify:[48],'Divine Shield':[48],'Holy Ground':[48],Dispel:[8],'Remove Enchantment':[48],'Black Hole':[9],Echo:[8],'Break Hades':[40]};
function mate(g){
 const b=g.b.slice();g.b.fill(null);
 g.b[56]=b[60];g.b[40]=b[0];g.b[50]=b[4];g.b[40].c=2;
 g.b[40].h=1
}
function set(g,k){
 g.hand=[[k],['Slow']];g.turn=[7,7];
 if(['Awakening','Time Collapse','Haste'].includes(k))g.b[48].c=2;
 if(['Time Warp','Possession'].includes(k))g.b[8].moved=true;
 if(['Purify','Remove Enchantment'].includes(k))g.b[48].f=1;
 if(['Chain Lightning','Lightning Strike','Dispel'].includes(k))g.b[8].c=2;
 if(k==='Recall'){g.b[40]=g.b[48];g.b[48]=null}
 if(['Raise Dead','Army of the Fallen','Undead Legion'].includes(k))for(let i=48;i<51;i++){g.grave[0].push(g.b[i]);g.b[i]=null}
 if(['Soul Exchange','Resurrection'].includes(k)){g.grave[0].push(g.b[57]);g.b[57]=null}
 if(k==='Apocalypse'){g.b[27]=g.b[8];g.b[8]=null}
 if(k==='Temporal Reversal'){g.prev={i:8,j:16,p:structuredClone(g.b[8]),q:null};g.b[16]=g.b[8];g.b[8]=null}
 if(k==='Spell Recall'){g.lastBy=['Haste',null];g.discard[0]=['Stasis','Haste']}
 if(k==='Echo')g.last='Stasis';
 if(k==='Break Hades')mate(g)
}
const cast=(d,t=[],choice)=>d.act(0,{type:'cast',index:0,targets:t,choice});
(async()=>{
 const failed=[];
 for(const k of cards){
 try{
 const d=fresh(),r=d.rules,g=r.snapshot();set(g,k);
 if(k==='Counterspell'){g.hand=[['Stasis'],[k]];await cast(d,[8]);await d.act(1,{type:'counter'});assert(!r.snapshot().b[8].f);continue}
 const t=targets[k]||[],menu=r.spellChoice(k,t);
 assert.equal(t.length,r.arity(k));const prior=structuredClone(g);
 assert(r.trial(k,t,false,menu?.options[0]));
 await cast(d,t,menu?.options[0]);const after=r.snapshot();
 assert.equal(after.last,k);assert(after.discard[0].includes(k));
 const effect=state=>JSON.stringify([state.b,state.ban,state.draw,state.hand[1],state.silence,state.guard,state.mistMoves,state.over,state.portal,state.grave]);
 if(k==='Spell Recall')assert.deepEqual(after.hand[0],['Haste']);else assert.notEqual(effect(prior),effect(after),'no effect '+k)
 }catch(e){failed.push([k,e.message.slice(0,110)])}
 }
 assert.deepEqual(failed,[]);console.log('PASS',cards.length,'Chaos casts and card presentation definitions');
 for(const k of ['Stasis','Haste','Awakening','Dispel','Sanctuary','Counterspell']){
  const d=fresh('arcane'),r=d.rules,g=r.snapshot();
  r.hand(0).splice(0,99,k==='Counterspell'?'Stasis':k);r.hand(1).splice(0,99,...k==='Counterspell'?[k]:[]);
  if(k==='Haste'||k==='Awakening')g.st.c[48]=2;if(k==='Dispel')g.st.c[8]=2;
  await cast(d,k==='Awakening'?[]:['Haste','Sanctuary'].includes(k)?[48]:[8]);
  if(k==='Counterspell')await d.act(1,{type:'counter'});
  assert(r.used());assert.equal(r.snapshot().st.f[8]||0,k==='Stasis'?1:0)
 }
 for(const mode of ['arcane','chaos']){
  const d=fresh(mode);d.rules.hand(0).splice(0,99,'Counterspell');await d.act(0,move(52,36));assert.equal(d.rules.active(),1)
 }
 let d=fresh(),r=d.rules,g=r.snapshot();
 g.hand=[['Meteor'],[]];g.guard=[false,true];await cast(d,[9]);assert(r.snapshot().b[8]);assert(!r.snapshot().guard[1]);
 g.hand=[['Ward'],['Counterspell']];await cast(freshWith(g),[48]);
 function freshWith(state){const n=fresh();Object.assign(n.rules.snapshot(),state,{used:false,casts:0});return n}
 d=fresh();r=d.rules;g=r.snapshot();g.hand=[['On Guard'],['Counterspell']];await cast(d);assert(!JSON.stringify(d.view(1).events).includes('On Guard'));await d.act(1,{type:'counter'});assert(d.history.some(e=>e.reveal&&e.spell==='On Guard'));
 g=fresh().rules.snapshot();g.b[8].w=4;g.b[9].c=1;g.b[9].moved=true;g.b[10].moved=true;
 r=freshWith(g).rules;
 let a=r.trial('Earthquake',[9]);assert.equal(a.b[8].c,0);assert.equal(a.b[9].c,3);assert.equal(a.b[8].w,4);
 assert.equal(r.trial('Time Warp',[]).b[10].c,1);
 g.mistMoves=[4,5];d=freshWith(g);await d.rules.move([52,36]);assert(!d.rules.mist());
 g=fresh().rules.snapshot();g.hand=[['Resurrection'],[]];g.grave[0].push(g.b[57]);g.b[57]=g.b[48];g.b[48]=null;g.b[49]=null;
 d=freshWith(g);await cast(d,[],'n');assert.equal(d.response().kind,'placement');await d.act(0,{type:'decision',target:48,promote:''});assert.equal(d.rules.snapshot().b[48].k,'n');
 d=fresh();r=d.rules;g=r.snapshot();
 assert.equal(r.trial('Purify',[]),null);assert.equal(r.trial('Time Collapse',[]),null);
 g.hand=[['Stasis'],['Temporal Reversal']];g.draw=[[],[]];
 await d.act(0,move(52,36));await d.act(0,{type:'end'});await d.act(1,move(12,28));
 assert.equal(r.active(),1);await d.act(1,{type:'cast',index:0,targets:[]});
 assert(r.snapshot().b[52]&&r.snapshot().b[28]&&!r.snapshot().b[36]);
 assert(!r.snapshot().moved&&r.used());
 console.log('PASS Arcane, automatic ending, reactions, Ward, Mist, return choices')
})().catch(e=>{console.error(e);process.exitCode=1})
