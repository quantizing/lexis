import {fsrs,createEmptyCard} from './fsrs.mjs'
export const day=(t=Date.now())=>{let d=new Date(t);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export const fresh=()=>({version:1,v:10,g:3,ret:90,theme:'auto',speed:1,stars:{},hard:{},notes:{},custom:{},skip:{},cards:{},errors:{},logs:[]})
export function scheduler(card,ret,time=new Date()){
 return fsrs({request_retention:ret/100,enable_fuzz:false}).repeat(card||createEmptyCard(time),time)
}
export function queues(s,items,track,now=Date.now()){
 const byId=new Map(items.map(u=>[u.id,u])),seen=new Set(),due=[]
 for(let [k,c] of Object.entries(s.cards)){
  let [id,mode]=k.split(':')
  if(!byId.has(id))continue
  seen.add(id)
  if(!s.skip[id]&& +new Date(c.due)<=now)due.push({id,mode,due:+new Date(c.due),err:s.errors[k]||0})
 }
 due.sort((a,b)=>b.err-a.err||a.due-b.due)
 let done=new Set(s.logs.filter(l=>l.new&&l.day===day(now)&&byId.has(l.id)).map(l=>l.id)).size
 let pool=items.filter(u=>!s.skip[u.id]&&!seen.has(u.id))
 return {done,due,pool,left:track==='p'||track==='v'&&s.wordLimit!=='fixed'?pool.length:Math.min(pool.length,Math.max(0,s[track]-done))}
}
let db
export function connect(){
 return new Promise((resolve,reject)=>{
 let r=indexedDB.open('lexis-01',1)
 r.onupgradeneeded=()=>{r.result.createObjectStore('data');r.result.createObjectStore('log',{autoIncrement:true});r.result.createObjectStore('sounds')}
 r.onerror=()=>reject(r.error)
 r.onsuccess=()=>{db=r.result;db.onversionchange=()=>db.close();resolve()}
 })
}
export function read(table,k,method='get'){
 return new Promise((resolve,reject)=>{
 let r=db.transaction(table).objectStore(table)[method](k)
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
 })
}
export function save(s,entry,replace=false){
 return new Promise((resolve,reject)=>{
 let t=db.transaction(['data','log'],'readwrite'),{logs,...profile}=s
 t.objectStore('data').put(profile,1)
 if(replace){t.objectStore('log').clear();for(let x of logs)t.objectStore('log').add(x)}
 else if(entry)t.objectStore('log').add(entry)
 t.oncomplete=resolve;t.onabort=()=>reject(t.error)
 })
}
export function soundWrite(path,buffer){
 return new Promise((resolve,reject)=>{
 let tx=db.transaction('sounds','readwrite'),o=tx.objectStore('sounds')
 if(buffer)o.put(buffer,path);else o.delete(path)
 tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)
 })
}
export function valid(s){
 if(s?.version!==1||!Array.isArray(s.logs)||!['auto','light','dark'].includes(s.theme)||![.75,1,1.25].includes(s.speed))return false
 if(![s.v,s.g,s.ret].every(x=>Number.isInteger(x)&&x>0&&x<=100)||s.ret<75||s.ret>97)return false
 for(let name of ['cards','custom','stars','notes','hard','errors','skip']){
 let d=s[name];if(!d||Object.getPrototypeOf(d)!==Object.prototype||Object.keys(d).some(k=>!/^[\w:-]+$/.test(k)||k in Object.prototype))return false
 }
 if(!Object.values(s.cards).every(c=>c&&isFinite(+new Date(c.due))&&isFinite(+new Date(c.last_review))&&[c.reps,c.stability,c.difficulty,c.state,c.elapsed_days,c.lapses,c.scheduled_days].every(Number.isFinite)))return false
 if(!s.logs.every(x=>x&&typeof x.id==='string'&&Number.isFinite(x.time)&&typeof x.day==='string'&&[1,2,3,4].includes(x.rating)))return false
 return Object.entries(s.custom).every(([id,x])=>id===x?.id&&/^u-[a-z0-9-]+$/.test(id)&&['myv','myg'].includes(x.kind)&&!x.wid&&!x.tasks&&Array.isArray(x.examples)&&!x.examples.length&&Array.isArray(x.related)&&!x.related.length&&[x.zh,x.en,x.meaning].every(a=>typeof a==='string'))
}

// An eight-question unit is a single recall event. Keep individual responses in the log.
export function groupSchedule(base,ret,lowest=4,when=new Date()){
 const a=scheduler(base,ret,when)
 return Object.fromEntries([1,2,3,4].map(r=>[r,a[Math.min(lowest,r)]]))
}

export function clearStored(kind,keep){
 if(!['learning','allAudio','oldAudio'].includes(kind))throw Error('未知操作')
 return new Promise((ok,no)=>{
 const tx=db.transaction(kind==='learning'?['data','log']:['sounds'],'readwrite')
 tx.oncomplete=()=>ok();tx.onabort=()=>no(tx.error)
 if(kind==='learning'){tx.objectStore('data').clear();tx.objectStore('log').clear();return}
 const bank=tx.objectStore('sounds')
 if(kind==='allAudio'){bank.clear();return}
 const keys=bank.getAllKeys()
 keys.onsuccess=()=>{for(const key of keys.result)if(!keep.includes(key))bank.delete(key)}
 })
}
