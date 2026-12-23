/* Single browser-local checkpoint, committed atomically as one JSON value. */
(function(root){
'use strict';
const key='summoning-last-match-v1', schema=1, modes=['arcane','chaos'];
function valid(x){
 return !!(x&&x.schema===schema&&modes.includes(x.mode)&&Number.isFinite(x.savedAt)&&x.state&&typeof x.state==='object'&&
 typeof x.environment==='string'&&/^[a-z0-9-]*$/.test(x.environment));
}
function read(mode){
 try {const x=JSON.parse(root.localStorage.getItem(key)||'null');return valid(x)&&(!mode||x.mode===mode)?x:null}catch{return null}
}
function save(mode,state,meta={}){
 try {
  let environment=new URLSearchParams(root.location?.search||'').get('environment')||'';
  if(!/^[a-z0-9-]*$/.test(environment))environment='';
  const record={schema,mode,savedAt:Date.now(),environment,meta,state};
  if(!valid(record))return false;
  // setItem is atomic: a quota/security error must leave the previous checkpoint intact.
  root.localStorage.setItem(key,JSON.stringify(record));return true;
 }catch{return false}
}
function clear(mode){try{if(read(mode))root.localStorage.removeItem(key)}catch{}}
function requested(mode){const q=new URLSearchParams(root.location?.search||'');return q.get('new')==='1'?null:read(mode)}
function consumeNew(){try{const u=new URL(root.location.href);if(u.searchParams.has('new')||u.searchParams.has('resume')){u.searchParams.delete('new');u.searchParams.delete('resume');root.history.replaceState(null,'',u.href)}}catch{}}

function url(record){return record.mode+'.html?resume=1'+(record.environment?'&environment='+encodeURIComponent(record.environment):'')}
const api={key,read,save,clear,requested,consumeNew,url};
root.SCGameSave=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
