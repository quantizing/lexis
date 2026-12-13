import {soundWrite,read} from './state.js'
export const names={verbs:'高频动词',nouns:'日常名词',adj:'形容词与副词',phrases:'搭配与短语',core:'核心语法',comparisons:'语法辨析',patterns:'实用句型'}
let ctx,source,seq=0,atlas,cb,mem=new Map()
export let saved=new Set(),busy=false
export const mb=n=>(n/1e6).toFixed(2)+' MB'
export async function init(a,fn){
 atlas=a;cb=fn
 saved=new Set(await read('sounds',undefined,'getAllKeys'))
}
async function bytes(name,prog=()=>{}){
 const p=atlas.packs[name]
 if(mem.has(name))return mem.get(name)
 let b=saved.has(p.path)?await read('sounds',p.path):null
 if(!b){
 let r=await fetch(p.path,{cache:'no-store'})
 if(!r.ok)throw Error('下载出错，请联网重试')
 if(r.body){
 let reader=r.body.getReader(),n=0,a=new Uint8Array(p.size)
 while(true){let {value,done}=await reader.read();if(done)break
 a.set(value,n);n+=value.length;prog(n)}
 b=a.buffer
 }else b=await r.arrayBuffer()
 }
 if(b.byteLength!==p.size||Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('')!==p.sha)throw Error('音频完整性检查未通过')
 if(mem.size>=2)mem.delete(mem.keys().next().value)
 mem.set(name,b);return b
}
export async function download(name,prog){
 if(busy)return
 busy=true
 try{
 for(let n of name==='all'?Object.keys(names):[name]){
 let p=atlas.packs[n]
 if(saved.has(p.path))continue
 let b=await bytes(n,x=>prog(n,x))
 await soundWrite(p.path,b);saved.add(p.path);prog(n,p.size)
 }
 }finally{busy=false}
}
export async function remove(n){
 if(busy)throw Error('请等下载结束后再删除')
 let p=atlas.packs[n].path;await soundWrite(p);saved.delete(p);mem.delete(n)
}
export function stop(){
 seq++;if(source){try{source.stop()}catch{}source=null}
 document.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'))
}
export function rate(speed){if(source)source.playbackRate.value=speed}
export async function play(list,s){
 stop()
 let turn=seq
 try{
 ctx??=new (window.AudioContext||window.webkitAudioContext)()
 await ctx.resume()
 for(let key of list){
 if(turn!==seq)break
 let [pack,offset,len]=atlas.index[key]
 let btn=document.querySelector('[data-a="play:'+key+'"]')
 btn?.classList.add('playing')
 let data=await bytes(pack)
 let buffer=await ctx.decodeAudioData(data.slice(offset,offset+len))
 if(turn!==seq)break
 source=ctx.createBufferSource();source.buffer=buffer;source.playbackRate.value=s.speed;source.connect(ctx.destination)
 await new Promise(done=>{source.onended=done;source.start()})
 btn?.classList.remove('playing')
 }
 }catch(e){stop();cb(navigator.onLine?'播放失败，请检查音频包或重新登录':'此段音频尚未下载，请联网后在「我的」下载')}
}
