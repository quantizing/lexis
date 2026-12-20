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
 let p=atlas.packs[n].path;await soundWrite(p);saved.delete(p);mem.delete(n);clearClips(n)
}

const clips=new Map(),pending=new Map(),localReads=new Map()
let current,cancel,probeURL,guard=15
// V1 clips are 24 kHz mono MPEG-2 Layer III, 56 kb/s, 576 samples/frame.
// Empty frames keep the media clock running before the unchanged recording.
function protectedClip(raw){
 const src=new Uint8Array(raw)
 if(!guard||src.length%168||new DataView(raw).getUint32(0)!==0xfff374c4)return raw
 const bytes=new Uint8Array(guard*168+src.length)
 for(let i=0;i<guard;i++)bytes.set(src.subarray(0,4),168*i)
 bytes.set(src,guard*168)
 return bytes.buffer
}
export function setGuard(value){
 const n=[0,15,30].includes(value)?value:15
 if(n===guard)return
 stop();guard=n
 for(const c of clips.values())c.url&&URL.revokeObjectURL(c.url)
 clips.clear()
}
function clearClips(pack){
 for(const [key,c] of clips)if(atlas.index[key][0]===pack){c.url&&URL.revokeObjectURL(c.url);clips.delete(key)}
}
async function range(name,start,len){
 const p=atlas.packs[name]
 if(saved.has(p.path)||mem.has(name)){
  if(!localReads.has(name))localReads.set(name,bytes(name).finally(()=>localReads.delete(name)))
  const data=await localReads.get(name)
  return data.slice(start,start+len)
 }
 const end=start+len-1
 const r=await fetch(p.path,{headers:{Range:'bytes='+start+'-'+end}})
 if(!r.ok)throw Error('音频请求失败 '+r.status)
 const b=await r.arrayBuffer()
 if(r.status===206&&b.byteLength===len&&r.headers.get('Content-Range')==='bytes '+start+'-'+end+'/'+p.size)return b
 if(r.status===200&&b.byteLength===p.size)return b.slice(start,start+len)
 throw Error('音频片段不完整，请下载对应资源包')
}
function prepare(key){
 if(clips.has(key))return Promise.resolve(clips.get(key))
 if(pending.has(key))return pending.get(key)
 const job=range(...atlas.index[key]).then(raw=>{
  const c={raw}
  clips.set(key,c)
  if(clips.size>16)for(const [k,v] of clips){
   if((!current||v.el!==current)&&k!==key){v.url&&URL.revokeObjectURL(v.url);clips.delete(k);break}
  }
  return c
 }).finally(()=>pending.delete(key))
 pending.set(key,job);return job
}
export function warm(){
 for(const b of document.querySelectorAll('[data-a^="play:"]')){
  const key=b.dataset.a.slice(5)
  if(atlas.index[key])prepare(key).catch(()=>{})
 }
}
function session(type='playback'){
 try{if(navigator.audioSession)navigator.audioSession.type=type}catch{}
}
let lastRoute=''
export const route=()=>lastRoute
function reportRoute(engine){
 let type
 try{type=navigator.audioSession?.type}catch{}
 lastRoute=engine+' · '+(type||'浏览器未提供会话类型')
 const el=document.querySelector('#route')
 if(el)el.textContent=lastRoute
}
function idle(turn){
 if(turn!==seq)return
 const release=()=>{if(turn===seq)session('auto')}
 if(ctx&&ctx.state==='running')ctx.suspend().then(release,release)
 else release()
}
export function stop(){
 halt()
 idle(seq)
}
function halt(){
 seq++
 cancel?.();cancel=null
 if(current){current.pause();current=null}
 if(source){try{source.stop()}catch{}source=null}
 document.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'))
}
export function rate(speed){
 if(current)current.playbackRate=speed
 if(source)source.playbackRate.value=speed

}
function native(c,s,player){
 c.url??=URL.createObjectURL(new Blob([protectedClip(c.raw)],{type:'audio/mpeg'}))
 const a=current=player||(c.el??=new Audio())
 return new Promise((resolve,reject)=>{
  let timer
  function done(err){
   clearTimeout(timer)
   a.onended=a.onerror=a.onplaying=null
   if(cancel===abort)cancel=null
   if(err){a.pause();reject(err)}else resolve()
  }
  const abort=()=>done()
  cancel=abort
  a.onended=()=>done()
  a.onerror=()=>done(Error('系统播放器无法读取 MP3'))
  a.onplaying=()=>{reportRoute('系统播放器');clearTimeout(timer);timer=setTimeout(()=>done(Error('音频播放中断')),18000)}
  timer=setTimeout(()=>done(Error('系统播放器启动超时')),3000)
  if(a.src!==c.url)a.src=c.url
  if(a.currentTime>0)a.currentTime=0
  a.muted=false;a.volume=1;a.playbackRate=s.speed
  try{a.play()?.catch(e=>{if(cancel===abort)done(e)})}catch(e){done(e)}
 })
}
function resume(){
 try{
 if(!ctx||ctx.state==='closed')ctx=new (window.AudioContext||window.webkitAudioContext)()
 return Promise.race([ctx.resume().then(()=>ctx.state==='running'),new Promise(ok=>setTimeout(()=>ok(false),800))]).catch(()=>false)
 }catch{return Promise.resolve(false)}
}
async function effect(c,turn,speed=1){
 const buf=c.buffer??=await ctx.decodeAudioData(c.raw.slice(0))
 if(turn!==seq)return
 if(ctx.state!=='running')throw Error('音效暂停')
 let padded=buf
 if(guard){
  const offset=Math.round(guard*.024*buf.sampleRate)
  padded=ctx.createBuffer(buf.numberOfChannels,buf.length+offset,buf.sampleRate)
  for(let i=0;i<buf.numberOfChannels;i++)padded.getChannelData(i).set(buf.getChannelData(i),offset)
 }
 const node=source=ctx.createBufferSource()
 node.buffer=padded;node.playbackRate.value=speed;node.connect(ctx.destination)
 await new Promise((ok,no)=>{
 let timer
 function finish(err){
  node.onended=null;clearTimeout(timer)
  if(source===node)source=null
  if(cancel===abort)cancel=null
  node.disconnect()
  if(err)no(err);else ok()
 }
 const abort=()=>{try{node.stop()}catch{}finish()}
 cancel=abort
 node.onended=()=>finish()
 timer=setTimeout(()=>finish(Error('播放中断')),buf.duration*1000/.75+3000)
 try{node.start();reportRoute('Web Audio')}catch(e){finish(e)}
 })
}
export async function refreshSaved(){
 stop()
 for(const c of clips.values())c.url&&URL.revokeObjectURL(c.url)
 clips.clear();mem.clear()
 saved=new Set(await read('sounds',undefined,'getAllKeys'))
}
export const effectMode=s=>s.player==='effectOptIn'||(s.player!=='media'&&(/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))
export async function play(list,s){
 document.querySelector('#probe')?.pause()
 halt()
 const short=effectMode(s)
 session(short?'transient':'playback')
 const ready=short?resume():null
 let turn=seq,player
 try{
 for(const key of list){
  if(turn!==seq)return
  const buttons=document.querySelectorAll('[data-a="play:'+key+'"]')
  buttons.forEach(b=>b.classList.add('playing'))
  const c=clips.get(key)||await prepare(key)
  if(turn!==seq)return
  if(short){
   if(!await ready)throw Error('请再点一次或在「我的」切换系统播放器')
   if(turn!==seq)return
   await effect(c,turn,s.speed)
  }else{
  try{await native(c,s,player);player=current}
  catch(e){
   if(turn!==seq)return
   if(e.name==='NotAllowedError')throw Error('发音已就绪，请再点一次播放')
   if(s.speed!==1||!await resume())throw e
   if(turn===seq)await effect(c,turn)
  }
  }
  if(turn!==seq)return
  buttons.forEach(b=>b.classList.remove('playing'))
 }
 }catch(e){
 if(turn!==seq)return
 stop();cb(navigator.onLine?'播放失败 · '+e.message:'请检查是否已下载对应音频 · '+e.message)
 }finally{if(turn===seq){current=null;idle(turn)}}
}
export async function probe(){
 const a=document.querySelector('#probe'),msg=document.querySelector('#probeMsg')
 if(!a)return
 const key='6cb09fe72a3471a776f9'
 try{
 const c=await prepare(key)
 if(!a.isConnected)return
 if(probeURL)URL.revokeObjectURL(probeURL)
 probeURL=URL.createObjectURL(new Blob([c.raw],{type:'audio/mpeg'}))
 a.onplay=()=>{halt();session();reportRoute('系统试听')}
 a.onpause=()=>session('auto')
 a.onplaying=()=>msg.textContent='正在播放 chance'
 a.onended=()=>msg.textContent='播放已结束。若仍无声，请检查媒体音量与音频输出设备。'
 a.onerror=()=>msg.textContent='系统播放错误 '+a.error?.code
 a.src=probeURL
 msg.textContent='chance · '+(saved.has(atlas.packs.nouns.path)?'名词包已下载':'在线音频')+' · 点击下方播放'
 }catch(e){msg.textContent='试听载入失败 · '+e.message}
}
