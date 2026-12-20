const display=document.querySelector('pre')
function report(message){display.textContent+=message+'\n'}
async function check(){
 display.textContent=''
 try{
 if(!navigator.serviceWorker)throw Error('当前浏览器不支持离线启动')
 const r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
 report('注册成功')
 r.addEventListener('updatefound',()=>{
 const w=r.installing;w.addEventListener('statechange',()=>report('更新状态 '+w.state))
 })
 if(navigator.onLine)await r.update().catch(()=>report('无法联系源站，检查已有缓存'))
 let w=r.installing||r.waiting
 if(w&&w.state!=='activated'&&w.state!=='redundant')await new Promise(ok=>{w.addEventListener('statechange',()=>{if(['activated','redundant'].includes(w.state))ok()});setTimeout(ok,12000)})
 for(let k of await caches.keys())if(k.startsWith('lexis-pages-')){
 let c=await caches.open(k),keys=await c.keys()
 report(k+' 已缓存 '+keys.length+' 个文件'+(keys.length===19&&r.active?' · 完整，请返回学习页':' · 尚未完成'))
 for(let f of ["./", "./192.png", "./512.png", "./app.js", "./chunks.js", "./dictionary.js", "./app.webmanifest", "./apple.png", "./audio.json", "./fsrs-license.txt", "./fsrs.mjs", "./guide.html", "./index.html", "./lessons.json", "./offline.html", "./offline.js", "./sound.js", "./state.js", "./style.css"]){
 if(!await c.match(f))report('缺失 '+f)
 }
 }
 }catch(e){report('未能完成检查，请联网后重试。'+e.message)}
}
document.querySelector('button').onclick=check

