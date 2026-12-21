import {chunks,scenes} from './chunks.js'
import {more} from './dictionary.js'
import {fresh,day,connect,read,save,groupSchedule,queues,valid} from './state.js'
import * as audio from './sound.js'

const $=x=>document.querySelector(x), app=$('#app'), sheet=$('#sheet'), media=matchMedia('(prefers-color-scheme:dark)')
const esc=t=>String(t??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const paths={
p:'M4 4h16v12H9l-5 4V4Zm4 4h8m-8 4h5',
train:'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5m-5 0 8-8m-3 0h3v3',
back:'M20 12H4m7-7-7 7 7 7',down:'M5 9l7 7 7-7',
voice:'M3 11v2m4-6v10m5-14v18m5-14v10m4-6v2',
v:'M3 5q5-2 9 1v15q-4-3-9-1ZM21 5q-5-2-9 1v15q4-3 9-1Z',
g:'M4 20 10 4h2l6 16M6 15h10M18 5h4m-2-2v4',
lib:'M3 4h4v16H3zM10 4h3v16h-3zM15 5l4-1 3 15-4 1z',
me:'M16.5 7.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0M4 21a8 7 0 0 1 16 0',
star:'M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17L6 21Z',
play:'M3 9H7L12 5V19L7 15H3ZM16 9q3 3 0 6M19 6q6 6 0 12',
listen:'M3 15v-4a9 9 0 0 1 18 0v4M3 13q0-1 1-1h3v8H5q-2 0-2-2ZM21 13q0-1-1-1h-3v8h2q2 0 2-2Z',
tune:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
close:'M5 5l14 14M19 5 5 19',plus:'M12 4v16M4 12h16',check:'M4 12l5 5L20 6',
eye:'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M3 3l18 18',
note:'M4 4h9M4 4v16h16V11M10 14v-3l9-9 3 3-9 9Z',dots:'M5 12h.2m6.8 0h.2m6.8 0h.2',
repeat:'M3 10q1-5 6-5h11l-3-3m3 3-3 3M21 14q-1 5-6 5H4l3 3m-3-3 3-3',
download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4'}
const icon=n=>'<svg class="ico '+n+'" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[n]+'"/></svg>'
const btn=(a,label,cl='',title='')=>'<button class="'+cl+'" data-a="'+esc(a)+'" '+(title?'aria-label="'+title+'" title="'+title+'"':'')+'>'+label+'</button>'
const ib=(a,ic,label,cl='')=>btn(a,icon(ic),'ib '+cl,label)
const play=id=>id?ib('play:'+id,'play','播放发音','speak'):''
const select=(id,opts,value)=>'<select id="'+id+'">'+Object.entries(opts).map(([k,v])=>'<option value="'+esc(k)+'" '+(k==value?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>'
const labels={ch:'语块',g:'语法',p:'句型',train:'训练',lib:'知识库',me:'我的',v:'单词'},types={word:'单词',phrase:'固定搭配',core:'核心语法',compare:'语法辨析',pattern:'实用句型',myv:'自建单词',myg:'自建语法'}
const modes={readC:'理解语块',listenC:'听辨跟读',recite:'主动回忆',swap:'替换与应用',produce:'情景输出',scene:'综合情景',meaning:'英译中',active:'中译英',hear:'声音识别',spell:'听写拼写',blank:'例句填空',recall:'结构回忆',gap:'结构填空',choice:'语法辨析',rewrite:'句子变形',correct:'错误纠正',translate:'主动构句'}
const ratings=['','忘记了','困难','记得','熟练']
const note=(s)=>'<p class="muted">'+esc(s)+'</p>',unique=a=>[...new Set(a)]
let s,D,A,U,W,E,T,tab='g',track='g',page='study',queue='new',cur,special,focusId,back='lib',hidden=false,timer,loading=false,offline='正在检查离线资源',pending,month=new Date(),historyDay='',limit=35,form={q:'',kind:'',level:'',chapter:'',state:''},libTop=0
function toast(t){let n=$('#toast');if(sheet.open){let status=sheet.querySelector('[role=status]')||sheet.appendChild(document.createElement('p'));status.setAttribute('role','status');status.textContent=t;return}n.textContent=t;n.className='on';clearTimeout(timer);timer=setTimeout(()=>n.className='',3200)}
function show(title,body){sheet.innerHTML='<div class="row"><h2>'+esc(title)+'</h2>'+ib('close','close','关闭')+'</div>'+body;if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
const tier=u=>u.kind==='pattern'?'p':['word','phrase','myv'].includes(u.kind)?'v':'g'
const first=['w-wonder-1','w-available-1','w-chance-1','p-figure-out-1','w-get-2','w-actually-1','w-suggest-1','w-appointment-1','p-pick-up-1','w-recently-1','g07','c01','p01','g08','p02','c02']
function order(){
 U={...D.units,...s.custom}
 let buckets={}
 for(let u of Object.values(U))(buckets[u.kind]??=[]).push(u)
 for(let a of Object.values(buckets))a.sort((x,y)=>(W[x.wid]?.ids.indexOf(x.id)||0)-(W[y.wid]?.ids.indexOf(y.id)||0))
 let all=first.map(id=>U[id]).filter(Boolean)
 while(Object.values(buckets).some(a=>a.length))for(let a of Object.values(buckets))if(a.length)all.push(a.shift())
 return unique(all).sort((a,b)=>Number(tier(a)==='v')-Number(tier(b)==='v'))
}
let sorted
const suspended=new Map()
const list=t=>sorted.filter(u=>tier(u)===t),stats=t=>queues(s,list(t),t)
const studied=id=>Object.keys(s.cards).some(k=>k.startsWith(id+':'))
const wrong=id=>Object.keys(s.errors).some(k=>k.startsWith(id+':')&&s.errors[k])
const nav=()=>'<nav>'+Object.entries(labels).filter(([k])=>['ch','g','train','me'].includes(k)).map(([k,v])=>btn('nav:'+k,icon(k==='ch'?'p':k)+v,(k===tab||k==='me'&&['lib','v'].includes(tab)||k==='g'&&tab==='p')?'sel':'')).join('')+'</nav>'
const stars=u=>ib('star:'+u.id,'star',s.stars[u.id]?'取消收藏':'收藏',s.stars[u.id]?'marked':'')
function theme(){
 let dark=s.theme==='dark'||(s.theme==='auto'&&media.matches)
 document.body.classList.toggle('dark',dark)
 for(const key of ['sand','blue'])document.body.classList.toggle(key,s.palette===key)
 $('meta[name="theme-color"]').content=s.palette==='sand'?(dark?'#28231f':'#fcf9f3'):s.palette==='blue'?(dark?'#17212b':'#f7fafc'):(dark?'#142322':'#f8fbf8')
 
}
function pick(extra=false){
 let st=stats(track),target
 if(special){target=special.items[special.i];if(target)track=tab=tier(U[target.id])}
 else target=queue==='due'?st.due[0]:(st.left||extra&&st.pool.length)?{id:st.pool[0].id}:null
 cur=null;hidden=false
 if(!target)return
 let u=U[target.id],mode=target.mode||'meaning',task=null
 if(u.tasks){
 let n=s.cards[u.id+':grammar']?.reps||0, pool=u.tasks.map(k=>T[k])
 task=target.task?T[target.task]:mode==='grammar'||!target.mode?pool[[0,1,5,2,6,3,7,4][n%8]]:pool.filter(t=>t.mode===mode)[s.logs.filter(l=>l.id===u.id&&l.mode===mode).length%pool.filter(t=>t.mode===mode).length]
 mode=task.mode
 }else if(tier(u)!=='v')mode='recall'
 let key=u.id+':'+(tier(u)!=='v'?'grammar':mode)
 let exs=mode==='blank'?Object.keys(u.gaps):u.examples
 let ex=exs.length?E[exs[(s.cards[key]?.reps||0)%exs.length]]:null
 if(task?.mode==='recall')ex=E[exs[s.logs.filter(l=>l.id===u.id&&l.mode==='recall').length%exs.length]]
 cur={u,task,mode,ex,key,reveal:false,input:'',flip:Math.random()<.5}
}
const unlimited=t=>t==='p'||t==='v'&&s.wordLimit!=='fixed'
const countText=(k,n)=>n+(unlimited(k)||n>s[k]?'':'/'+s[k])
function pronounce(u){
 const key=W[u?.wid]?.audio
 if(key&&s.autovoice!=='off')audio.play([key],s)
}
const belongs=(log,k)=>U[log.id]?tier(U[log.id])===k:log.track===k
const posNames={'n.':'名词','v.':'动词','adj.':'形容词','adv.':'副词','phr.':'短语','conj.':'连词'}
const pos=p=>'<span class="pos">'+esc(p)+' '+esc(posNames[p])+'</span>'
const shore='<svg aria-hidden="true" class="shore" viewBox="0 0 440 210" preserveAspectRatio="none"><path opacity=".33" d="M0 16C90 24 156 126 293 105Q368 93 440 49V210H0Z"/><path opacity=".45" d="M0 119C142 88 199 137 329 55Q393 15 440 10V210H0Z"/><path opacity=".48" d="M0 85C167 49 260 196 440 87V210H0Z"/></svg>'
const bar=(n,total)=>'<div class="hair" aria-hidden="true"><i style="width:'+Math.min(100,100*n/Math.max(1,total))+'%"></i></div>'
function top(st){
 if(special)return '<header class="drill">'+ib('end','close','退出')+'<b>'+esc(special.name)+'</b><small>'+Math.min(special.i+1,special.items.length)+' / '+special.items.length+'</small>'+bar(special.i,special.items.length)+'</header>'
 const today=day(),done=s.logs.filter(l=>belongs(l,track)&&l.day===today&&!l.new).length
 return '<header class="daily"><div class="switcher">'+btn('queue:new','新学 <b>'+countText(track,st.done)+'</b>',queue==='new'?'on':'')+btn('queue:due','复习 <b>'+st.due.length+'</b>',queue==='due'?'on':'')+'</div><div class="row tools">'+ib('listen','listen','听辨与播放设置')+(track==='v'?btn('practice',icon('tune')+'训练','training','单词专项训练'):btn('nav:'+(track==='g'?'p':'g'),track==='g'?'句型':'语法','link')+ib('catalog:'+track,'lib','查看目录'))+'</div>'+(queue==='new'?(unlimited(track)?'':bar(st.done,s[track])):bar(done,done+st.due.length))+'</header>'
}
function headword(u,w){
 const size=Math.min(15,132/Math.max(...u.en.split(' ').map(t=>t.length)))
 return '<div class="wordhead"><h1 style="--word:'+size+'vw" class="'+(u.en.length>12?'medium':'')+'">'+esc(u.en)+'</h1>'+
 (w?'<div class="phon">'+(w.us?'<span>美</span> /'+esc(w.us)+'/':'')+play(w.audio)+'</div>':'')+'</div>'
}
function lineOfSpeech(ex,u,revealed){
 return '<div class="spoken"><div lang="en">'+highlight(ex.en,u.gaps?.[ex.id]||u.en)+'</div>'+ib('play:'+ex.audio,'voice','播放例句','speak')+(revealed?'<p>'+esc(ex.zh)+'</p>':'')+'</div>'
}
function question(){
 let {u,mode,task,ex,flip}=cur,w=W[u.wid],content='',form='',answer
 let type=types[u.kind]+' · '+u.level
 if(mode==='meaning'){
 content=headword(u,w)+(ex?lineOfSpeech(ex,u,false):'')
 }else if(mode==='hear'||mode==='spell')content=ib('play:'+w.audio,'play','播放听写','bigplay')+note(mode==='hear'?'听发音，回想单词和含义':'听发音，写出英文')
 else if(mode==='active')content='<h2>'+esc(u.zh)+'</h2>'+note(u.chapter+' · '+(w?.pos||'英文'))
 else if(mode==='blank')content='<h2>'+esc(ex.en.replace(u.gaps[ex.id],' ____ '))+'</h2>'+note(ex.zh)
 else if(task){
 content='<h2>'+esc(task.q)+'</h2>'+note(task.sub)
 if(mode==='recall'&&ex)content+='<div class="intent"><small>试着用英语说</small><p>'+esc(ex.zh)+'</p></div>'
 if(task.mode==='choice')form=(flip?[task.ans,task.other]:[task.other,task.ans]).map((o,i)=>btn('choice:'+i,esc(o),'option')).join('')
 }else content='<h2>'+esc(u.zh)+'</h2>'
 if(!['hear','meaning','choice','recall'].includes(mode))form='<textarea id="answer" rows="2" spellcheck="false" autocorrect="off" autocapitalize="none" placeholder="输入英文，或在心里作答">'+esc(cur.input)+'</textarea>'
 let name=task&&mode==='recall'?types[u.kind]+' · '+u.chapter:mode==='meaning'?type:types[u.kind]===modes[mode]?modes[mode]:types[u.kind]+'　·　'+modes[mode]
 return '<section class="focus '+(mode==='meaning'?'vocab':'exercise')+'">'+(mode==='meaning'||name===special?.name?'':'<div class="caption">'+name+'</div>')+'<div class="bodyq">'+content+'</div>'+form+
 (mode==='choice'?'':'<div class="actions">'+btn('reveal',(mode==='meaning'?'查看释义':mode==='recall'?(u.kind==='pattern'?'查看句型':'查看结构'):'查看答案')+icon('down'),'primary')+'</div>')+'</section>'
}
function highlight(t,target){
 let k=t.toLowerCase().indexOf(target.toLowerCase());return k<0?esc(t):esc(t.slice(0,k))+'<strong>'+esc(t.slice(k,k+target.length))+'</strong>'+esc(t.slice(k+target.length))
}
function diagram(d){
 if(!d)return ''
 let points=[47,166,285]
 return '<svg class="diagram" viewBox="0 0 332 82" role="img" aria-label="'+esc(d.labels.join('，'))+'">'+
 (d.type==='time'?'<path d="M12 32H320" stroke="currentColor" opacity=".4"/><path d="M47 32H'+(d.kind==='past'?166:285)+'" stroke="currentColor" stroke-width="4" '+(d.kind==='future'?'stroke-dasharray="6 5"':'')+'/>':d.type==='if'?'<path d="M47 32Q104 -4 166 32T285 32" fill="none" stroke="currentColor" stroke-dasharray="4 3"/>':'<path d="M8 23v10h78v-10m39 0v10h82v-10m39 0v10h78v-10" fill="none" stroke="currentColor"/>')+
 d.labels.map((v,i)=>'<circle cx="'+points[i]+'" cy="32" r="5" fill="'+(i===1?'#d99b5d':'currentColor')+'"/><text x="'+points[i]+'" y="63" text-anchor="middle" fill="currentColor" font-size="'+(v.length>10?12:13)+'">'+esc(v)+'</text>').join('')+'</svg>'
}
const field=(name,value)=>value?'<div class="field"><small>'+esc(name)+'</small><div>'+esc(value)+'</div></div>':''
function example(ex,u){
 return '<article class="example"><div class="row"><span lang="en">'+(hidden?'•••　•••':highlight(ex.en,u.gaps?.[ex.id]||u.en))+'</span>'+play(ex.audio)+'</div>'+(!hidden?'<div>'+esc(ex.zh)+'</div>':'')+'<small>词汇 '+ex.lex+'　句法 '+ex.syntax+'</small></article>'
}
function links(ids){
 return ids.map(k=>U[k]?btn('detail:'+k,esc(U[k].en)+'　'+esc(U[k].zh),'rel'):'').join('')
}
function lesson(u,full=false){
 let w=W[u.wid],m=u.examples.slice(0,full?u.examples.length:u.tasks?2:3)
 return '<div class="row entryTools"><small>'+types[u.kind]+'　·　'+esc(u.chapter)+'　·　'+esc(u.level)+'</small><div>'+ib('note:'+u.id,'note','笔记')+stars(u)+'</div></div>'+
 '<div class="heading">'+esc(u.en)+' '+play(w?.audio)+'</div>'+
 (w?.us?'<div class="ipa">'+'美 /'+esc(w.us)+'/　英 /'+esc(w.uk)+'/</div>':'')+
 '<h3>'+(w?pos(w.pos):'')+esc(u.zh)+'</h3>'+(u.form?'<p class="formula">'+esc(u.form)+'</p>':'')+'<p>'+esc(u.meaning)+'</p>'+otherSenses(w,u.id)+field('常用搭配',u.coll)+field('什么时候用',u.usage)+diagram(u.diagram)+
 (m.length?'<div class="row line"><b>语境例句</b><div>'+btn('speed',s.speed+'×','link')+ib('hide','eye',hidden?'显示文本':'隐藏文本',hidden?'marked':'')+ib('all:'+u.id,'listen','连续播放')+'</div></div>'+m.map(id=>example(E[id],u)).join(''):'')+
 '<details '+(full?'open':'')+'><summary>'+(w?'词形与用法辨析':u.tasks?'形式、辨析与常见错误':'笔记与学习状态')+'</summary>'+
 field('词形变化',w?.forms)+field('相关词族',w?.family)+field('辨析',w?.contrast||u.contrast)+field('常见错误',u.mistake)+(u.forms?.length?u.forms.map((a,i)=>field(['肯定','否定','疑问'][i],a)).join(''):'')+
 field('我的笔记',s.notes[u.id])+
 Object.entries(s.cards).filter(([k])=>k.startsWith(u.id+':')).map(([k,v])=>field(modes[k.split(':')[1]]||'语法复习','下次 '+new Date(v.due).toLocaleString('zh-CN'))).join('')+'</details>'+
 (u.related.length?'<details><summary>关联学习</summary>'+links(u.related)+'</details>':'')+
 '<div class="row line">'+(w?btn('hard:'+u.id,s.hard[u.id]?'移出生词本':'加入生词本','link'):'')+btn('skip:'+u.id,s.skip[u.id]?'恢复学习':'已掌握，跳过','link')+'</div>'
}
function otherSenses(w,current){
 if(!w)return ''
 const ids=w.ids.filter(id=>id!==current)
 const extra=(more[w.en]||'').split('|').filter(Boolean)
 if(!ids.length&&!extra.length)return ''
 return '<section class="senses"><h3>其他常用义</h3>'+ids.map(id=>{
 const x=U[id]
 return btn('detail:'+id,pos(w.pos)+'<b>'+esc(x.zh)+'</b><small>'+esc(x.meaning)+'</small>','sense')
 }).join('')+extra.map(t=>{let [p,...zh]=t.split(' ');return '<div class="sense">'+pos(p)+'<span>'+esc(zh.join(' '))+'</span></div>'}).join('')+'</section>'
}
function transfer(u,task){
 if(!task||special)return ''
 const options=u.tasks.map(k=>T[k]).filter(t=>t.mode==='translate'&&t.id!==task.id&&t.example&&t.example!==(task.example||cur.ex?.id))
 if(!options.length)return ''
 const t=options[(s.cards[u.id+':grammar']?.reps||0)%options.length]
 const e=E[t.example]
 return '<details class="transfer"><summary>换个情境再说一句</summary><p>'+esc(t.q)+'</p><details><summary>查看参考表达</summary>'+lineOfSpeech(e,u,true)+'</details></details>'
}
function result(){
 const {u,task,ex,mode,input}=cur,w=W[u.wid]
 const ans=task?.ans||(mode==='blank'?u.gaps[ex.id]:mode==='meaning'?u.zh:u.en)
 const norm=t=>t.toLowerCase().trim().replace(/[’]/g,"'").replace(/[.!?]+$/,'').replace(/\s+/g,' ')
 const feedback=input?(norm(ans)===norm(input)?'与参考答案一致':task?.other?'本次选择不符合情境':mode==='spell'?'请核对拼写':'表达不同，请按含义和用法自评'):''
 const sample=task?.example?E[task.example]:task&&mode!=='recall'?u.examples.map(id=>E[id]).find(e=>norm(e.en)===norm(ans)):ex
 const title=task?ans:mode==='blank'?ans:u.en
 const pair=task?.other?field(input===ans?'对照表达':'你的选择',task.other):''
 const body=task?'<div class="definition">'+esc(task.why||u.meaning)+'</div>':
 '<div class="gloss">'+(w?pos(w.pos):'')+esc(u.zh)+'</div>'+'<div class="definition">'+esc(u.meaning)+'</div>'
 const summary='<div class="row minibar">'+ib('again','back','回看题目')+(special?'<small>'+(special.i+1)+' / '+special.items.length+'</small>':'')+'<div>'+stars(u)+ib('tools:'+u.id,'dots','更多操作')+'</div></div>'
 const inlineAudio=sample&&norm(sample.en)===norm(title)
 const heading=w&&mode!=='blank'?headword(u,w):'<div class="heading '+(title.length>20?'long':'')+'">'+esc(title)+(inlineAudio?play(sample.audio):mode==='blank'?'':play(w?.audio))+'</div>'
 const hint=task?'<small>'+esc(u.zh)+' · '+(task.other?(input===ans?'选择正确':'再辨一辨'):modes[mode])+'</small>':''
 const extra='<div class="extras">'+btn('detail:'+u.id,task?(u.kind==='pattern'?'句型详解　›':'语法详解　›'):w?'完整释义与用法　›':'查看详情　›','link')+(w?btn('hard:'+u.id,s.hard[u.id]?'移出生词本':'加入生词本','link'):'')+'</div>'
 return '<main class="entry review '+(w&&mode!=='blank'?'wordreview':'')+'">'+summary+'<section class="solution">'+hint+heading+pair+body+
 (input&&!task?.other?(norm(ans)===norm(input)?note(feedback):'<aside class="response">'+field('你的答案',input)+note(feedback)+'</aside>'):'')+
 (inlineAudio?note(sample.zh):sample?lineOfSpeech(sample,u,true):'')+field('笔记',s.notes[u.id])+
 (w&&u.coll?'<div class="phrasing">'+esc(u.coll)+'</div>':'')+transfer(u,task)+extra+(special?.block?note('本组按最低自评安排复习。'):'')+'</section></main>'+
 '<footer class="grading">'+[1,2,3,4].map(i=>btn('rate:'+i,ratings[i]+'<small>'+until(cur.schedule[i].card.due)+'</small>')).join('')+'</footer>'
}
function until(d){let min=Math.max(1,Math.round((d-Date.now())/60000));return min<60?min+' 分钟':min<1440?Math.round(min/60)+' 小时':Math.round(min/1440)+' 天'}
function study(){
 let st=stats(track)
 if(cur?.reveal)return shore+result()
 if(!cur&&!special&&track==='g'&&queue==='new'&&st.pool.length)return shore+'<div class="home g">'+top(st)+'<section class="focus"><h2>今天已学 '+st.done+' 个语法单元</h2>'+note('可以再学一个，或换个句型练习。')+btn('oneMore','再学一个','primary')+btn('nav:p','去学句型','link wide')+'</section></div>'
 let empty='<section class="focus"><h2>'+(special?'本组练习已完成':queue==='due'?'暂时没有到期复习':!st.pool.length?'已学完当前教材':'今日新学已完成')+'</h2>'+note(special?'已记录本组自评':st.due.length?'有 '+st.due.length+' 项等待复习':'可以继续专项训练，或稍后再来')+btn(special?'end':st.due.length?'queue:due':queue==='due'?'queue:new':'practice',special?(special.origin?.training?'返回训练':special.origin?.id?'返回详情':special.origin?'返回知识库':'回到今日学习'):st.due.length?'开始复习':queue==='due'?'查看新学':'专项训练','primary')+'</section>'
 return shore+'<div class="home '+track+'">'+top(st)+(cur?question():empty)+'</div>'
}
let drillScope='',drillAmount=5
const groups={'':'语法与句型',core:'核心语法',compare:'语法辨析',pattern:'实用句型'}
const drills={translate:'从中文出发，组织完整的英文表达',choice:'结合语境，选择最贴切的表达',gap:'补全句子里的关键结构',rewrite:'换个结构，保留原意',correct:'找出错误并改写',recall:'回想表达意图对应的结构'}
const C=Object.fromEntries([...chunks,...scenes].map(c=>[c.id,c]))
const intents=unique(chunks.map(c=>c.intent))
const levels=['未自评','读懂','听懂','主动回忆','灵活构句','真实交流']
const level=c=>[1,2,3,4,5].includes(s.levels?.[c.id])?s.levels[c.id]:0
const mark=c=>level(c)?'L'+level(c)+' · '+levels[level(c)]:'未自评'
const cStats=()=>{const q=queues(s,chunks,'ch');q.pool=q.pool.filter(c=>level(c)<5);return q}
const cRow=(action,title,desc='')=>btn(action,'<span>'+esc(title)+(desc?'<small>'+esc(desc)+'</small>':'')+'</span><i>›</i>','exerciseRow')
const examples=c=>U[c.source].examples.slice(0,3).map(k=>E[k])
let flow={},grammarPractice=false
const cHeader=()=>'<div class="row"><b class="eyebrow">LEXIS　/　语块</b>'+btn('cc:list','全部语块　'+icon('lib'),'link')+'</div>'
function directory(){
 const {pool,due}=cStats(),chosen=flow.intent
 if(flow.catalog){
  const list=chosen?chunks.filter(c=>c.intent===chosen):chunks
  return '<main class="chunks">'+btn(chosen?'cc:list':'cc:home',chosen?'‹　全部语块':'‹　回到学习','link')+'<h2>'+(chosen||'按表达意图浏览')+'</h2>'+
  (chosen?list.map(c=>cRow('cc:read:'+c.id,c.en,c.zh+'　·　'+c.type+'　·　'+mark(c))).join(''):intents.map((t,i)=>{
   let group=chunks.filter(c=>c.intent===t)
   return cRow('cc:intent:'+i,t,group.map(c=>c.zh).join(' · '))
  }).join(''))+'</main>'
 }
 if((!due.length||flow.fresh)&&pool.length)return reading(pool[0],true)
 return shore+'<main class="chunks">'+cHeader()+'<section class="lead"><small>'+(due.length?'到期复习　/　'+due.length+' 个语块':'暂无新语块')+'</small><h1>'+(due.length?C[due[0].id].intent:'换个情景说')+'</h1>'+
 note(due.length?'先看情景或中文，试着说出整句。':'挑一个日常场景，把学过的表达连起来。')+
 btn(due.length?'cc:due':'cc:scenes',due.length?'开始复习':'选择情景','primary')+(pool.length?btn('cc:fresh','先学新语块','link wide'):'')+'</section></main>'
}
function reading(c,home=false){
 const [first,...rest]=examples(c),action=(a,t,cl='link')=>btn('cc:'+a+':'+c.id,t,cl)
 const more=rest.map(e=>example(e,U[c.source])).join('')+action('audio','连播三句')+cRow('detail:'+c.grammar,'关联语法 · '+U[c.grammar].zh)
 return shore+'<main class="chunks reader '+(home?'atHome':'')+'">'+(home?cHeader():'<div class="row">'+ib('cc:exit','back','返回')+'<small>'+c.intent+'</small>'+btn('speed',s.speed+'×','link')+'</div>')+
 '<section class="piece"><small>'+c.intent+'　/　'+c.type+(level(c)?'　·　'+mark(c):'')+'</small><h1>'+esc(c.en)+'</h1><b>'+c.zh+'</b><p>'+c.usage+'</p></section>'+
 example(first,U[c.source])+'<details><summary>更多例句与语法</summary>'+more+'</details>'+
 '<div class="stepbar">'+action('speak','试着说一句','primary')+action('options','其他练法')+'</div></main>'
}
function practiceNav(){
 return '<div class="row"><h2>训练</h2>'+btn('cc:grammar',grammarPractice?'返回语块训练':'语法与句型 ›','link')+'</div>'
}
function chunkPractice(){
 const learned=chunks.filter(c=>studied(c.id)||level(c)),n=learned.length
 const list=scenes.map((c,i)=>cRow('cc:scene:'+c.id,'0'+(i+1)+'　'+c.en,(+new Date(s.cards[c.id+':chunk']?.due)<=Date.now()?'到期复习　':'')+c.ids.map(k=>C[k].zh).join(' · '))).join('')
 if(flow.scenes)return '<main class="chunks">'+btn('cc:train','‹　返回训练','link')+'<h2>综合情景</h2>'+note('试着把三个表达连成一段话。')+list+'</main>'
 return '<main class="chunks">'+practiceNav()+
 (n?'<label>练习范围'+select('chunkScope',{seen:'学过的语块 · '+n,all:'全部语块 · 20'},practiceScope)+'</label>':'')+
 note('每组 '+Math.min(5,n&&practiceScope==='seen'?n:20)+' 题，答完一题就保存。')+
 [['recite','主动回忆','看中文，说出英文'],['listenC','听辨跟读','不看文字，听完再说'],['swap','替换构句','换个内容，或用固定表达接话'],['produce','情景输出','根据场景，自由说一到两句']].map(([k,t,d])=>cRow('cc:run:'+k,t,d)).join('')+
 cRow('cc:scenes','综合情景','串起多个表达，连续说三句')+'</main>'
}
let practiceScope='seen'
function nextMode(c){
 let n=level(c),last=s.logs.findLast(l=>l.id===c.id)
 if(last?.rating<=2)return 'recite'
 return n<3?'recite':n===3?'swap':last?.mode==='produce'?'swap':'produce'
}
function chunkPage(){
 let {id,mode,shown,ix=0}=flow,c=C[id]
 if(!c)return directory()
 let scene=!!c.ids,read=mode==='readC',listen=mode==='listenC',ex=scene?null:examples(c)[ix]
 let top='<div class="row">'+ib('cc:exit','back','返回')+'<small>'+(flow.total?(flow.total-flow.batch.length)+' / '+flow.total+'　':'')+(scene?'综合情景':mode==='swap'&&c.type==='表达'?'情景接话':modes[mode])+'</small>'+btn('speed',s.speed+'×','link')+'</div>'
 
 let grade='<div class="grading">'+['没想起','有困难','做到了','很轻松'].map((t,i)=>btn('cc:grade:'+(i+1),listen?['没听懂','有困难','听懂了','很轻松'][i]:t)).join('')+'</div>'
 let html=shore+'<main class="chunks test">'+top
 if(read)return reading(c)
 let q=listen?'听一遍，再跟读':mode==='recite'?ex.zh:mode==='swap'?c.swap:c.prompt
 let answer=listen||mode==='recite'?ex.en:mode==='swap'?c.model:c.answer
 let hint=scene?c.ids.map(k=>C[k].en).join('　/　'):c.en
 html+='<section class="piece"><small>'+(scene?c.en:c.intent)+'　·　'+(listen?'听清后复述':scene?'连贯说三句':'先开口说')+'</small><h2>'+esc(q)+'</h2>'+
 (listen?btn('play:'+ex.audio,icon('voice')+' 播放整句','outline'):mode==='swap'&&c.type!=='表达'?'<p class="stem">'+esc(c.en)+'</p>':!shown?'<details><summary>语块提示</summary>'+esc(hint)+'</details>':'')+'</section>'
 if(!shown)return html+btn('cc:show',listen?'对照原文':'查看参考表达','primary wide')+'</main>'
 return html+'<small>参考表达　·　其他自然说法也可以</small><div class="row"><p class="stem">'+esc(answer)+'</p>'+((listen||mode==='recite')?play(ex.audio):'')+'</div>'+
 (scene?note(hint)+note('回想有哪些表达能直接说出来。这里只记录本次情景表现。'):note(listen?ex.zh:c.en)+note(c.usage))+
 btn('cc:again','再说一次','link wide')+note('按刚才开口的感受自评，保存后继续。')+grade+'</main>'
}
async function chunkAction(x,y){
 let c=C[flow.id],{mode,id,ix}=flow
 const open=(obj,m)=>{flow={...flow,id:obj.id,mode:m,shown:false,ix:s.logs.filter(l=>l.id===obj.id&&l.mode===m).length%3}}
 switch(x){
 case 'grammar':grammarPractice=!grammarPractice;break
 case 'home':flow={};break
 case 'intent':flow={catalog:true,intent:intents[y]};break
 case 'list':flow={catalog:true};break
 case 'fresh':flow={fresh:true};break
 case 'scenes':flow={scenes:true};page=tab='train';grammarPractice=false;break
 case 'train':flow={};break
 case 'options':{
 const obj=C[y]
 return show('其他练法',cRow('cc:listenC:'+y,'听辨跟读')+cRow('cc:recite:'+y,'主动回忆')+cRow('cc:swap:'+y,obj.type==='表达'?'情景接话':'替换构句')+cRow('cc:produce:'+y,'情景输出')+cRow('cc:understand:'+y,'只记录理解程度')+
 '<details><summary>调整掌握层级</summary>'+note('仅在真实交流中自然用过，才选 L5。')+levels.map((t,i)=>btn('cc:level:'+i+'-'+y,(i?'L'+i+'　':'')+t,'rel wide')).join('')+'</details>')}
 case 'understand':return show('读懂这个语块了吗？',['没读懂','有疑问','读懂了','很轻松'].map((t,i)=>cRow('cc:record:'+(i+1)+'-'+y,t)).join(''))
 case 'record':sheet.close();open(C[y.slice(2)],'readC');return chunkAction('grade',y[0])
 case 'speak':case 'listenC':case 'recite':case 'swap':case 'produce':{
 sheet.close();flow.single=true
 open(C[y],x==='speak'?nextMode(C[y]):x)
 if(x==='speak'&&flow.mode==='recite')flow.ix=1+s.logs.filter(l=>l.id===y&&l.mode==='recite').length%2
 break}
 case 'read':open(C[y],'readC');break
 case 'due':{
 let a=cStats().due.map(d=>d.id)
 if(a.length){flow={total:a.length,batch:a.slice(1),due:true};open(C[a[0]],nextMode(C[a[0]]))}
 break}
 case 'run':{
 let seen=chunks.filter(c=>studied(c.id)||level(c))
 let a=(practiceScope==='seen'&&seen.length?seen:[...chunks]).sort((a,b)=>s.logs.filter(l=>l.mode===y&&l.id===a.id).length-s.logs.filter(l=>l.mode===y&&l.id===b.id).length||Number(!level(a))-Number(!level(b)))
 flow={total:Math.min(5,a.length),batch:a.slice(1,5).map(o=>o.id),origin:'train'};page='ch';open(a[0],y);break}
 case 'scene':flow={origin:'train',scenes:true};page='ch';open(C[y],'scene');break
 case 'exit':if(flow.single){flow=flow.catalog?{id,mode:'readC',catalog:true,intent:flow.intent}:{fresh:flow.fresh}}
 else{page=flow.origin||'ch';flow={intent:flow.intent,catalog:flow.catalog,scenes:flow.scenes}}break
 
 case 'audio':return audio.play(examples(C[y]).map(e=>e.audio),s)
 case 'show':flow.shown=true;break
 case 'again':flow.shown=false;break
 case 'level':{
 sheet.close();let next={...s,levels:{...s.levels,[y.slice(2)]:+y[0]}}
 await save(next);s=next;toast('已更新自评');break}
 case 'grade':{
 if(!c||(!flow.shown&&mode!=='readC'))return
 loading=true
 try{
 let r=+y,time=Date.now(),key=id+':chunk',n=level(c),cap={readC:1,listenC:2,recite:3,swap:4,produce:4,scene:0}[mode]
 let updated=r>=3?Math.max(n,cap):r===1&&cap>=3?Math.min(n,cap-1):n
 let active=cap>=3||c.ids,base=s.cards[key],record=groupSchedule(base,s.ret,4,new Date(time))[r]
 let card=!active&&base?base:record.card
 let e={id,key,mode,time,track:'ch',day:day(time),rating:r,new:!base,due:card.due,fsrs:card===base?undefined:record.log,example:['recite','listenC'].includes(mode)?examples(c)[ix].id:undefined}
 let next={...s,levels:c.ids?s.levels:{...s.levels,[id]:updated},cards:{...s.cards,[key]:card},errors:{...s.errors,[key]:card===base?s.errors[key]||0:r===1?time:0}}
 await save(next,e);s=next;s.logs.push(e)
 let k=flow.batch?.shift()
 if(k)open(C[k],flow.due?nextMode(C[k]):mode)
 else{let batch=flow.total;page=flow.origin||'ch';flow={intent:flow.intent,catalog:flow.catalog,scenes:flow.scenes};toast(batch?'已完成 '+batch+' 题':c.ids?'已记录情景自评':flow.catalog?'已记录 · '+c.zh:'已保存 · 下次复习约在 '+until(+new Date(card.due))+'后')}
 }finally{loading=false}
 break}
 }
 render()
}

function training(){
 if(!grammarPractice)return chunkPractice()
 const arr=sorted.filter(u=>u.tasks&&(!drillScope||u.kind===drillScope)&&!s.skip[u.id])
 const count=arr.filter(u=>wrong(u.id)).length
 return '<main class="trainingPage">'+practiceNav()+'<h3>语法与句型</h3><div class="row">'+select('drillScope',groups,drillScope).replace('<select ','<select aria-label="训练范围" ')+select('drillAmount',{5:'5 题',10:'10 题',20:'20 题',50:'50 题'},drillAmount).replace('<select ','<select aria-label="训练题量" ')+'</div>'+
 Object.entries(drills).map(([key,text])=>btn('quick:'+key,'<span>'+modes[key]+'<small>'+text+'</small></span><i>›</i>','exerciseRow')).join('')+
 (count?btn('quick:errors','错题重练 · '+count+' 个单元','outline wide'):'')+
 btn('practice','自选范围与难度','link wide')+note('每题自评后更新复习计划。题量不足时按可用单元数练习。')+'</main>'
}
function quick(mode){
 const items=sorted.filter(u=>u.tasks&&(!drillScope||u.kind===drillScope)&&!s.skip[u.id]&&(mode!=='errors'||wrong(u.id)))
 for(let i=items.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]]}
 const a=items.slice(0,drillAmount).map(u=>{
 if(mode!=='errors')return {id:u.id,mode}
 const last=s.logs.findLast(l=>l.id===u.id&&l.task&&(l.rating===1||l.missed))
 return {id:u.id,task:last?.task}
 })
 start(a,modes[mode]||'错题重练')
}
function practice(){
 let gm=page==='train'||track!=='v'
 show('专项训练','<label>练习'+select('mode',Object.fromEntries(Object.entries(modes).slice(...(gm?[5]:[0,5]))),gm?'translate':'active')+'</label><label>题量'+select('amount',{5:5,10:10,20:20,50:50},page==='train'?drillAmount:10)+'</label><details><summary>筛选内容、范围与难度</summary><label>内容'+select('scope',gm?{'':'全部语法与句型',core:'核心语法',compare:'语法辨析',pattern:'实用句型'}:{'':'全部词汇',word:'单词',phrase:'固定搭配'},gm?(page==='train'?drillScope:track==='p'?'pattern':''):'')+'</label><label>范围'+select('subset',{'':'全部',star:'收藏',hard:'生词本',error:'错题',done:'已学习'},'')+'</label><label>难度'+select('difficulty',{'':'全部',A2:'A2',B1:'B1',B2:'B2'},'')+'</label></details>'+note('每题自评后进入复习计划。题量不足时按实际数量练习。')+btn('start','开始训练','primary wide'))
}
function matches(u,k){
 return !k||({star:s.stars[u.id],hard:s.hard[u.id],error:wrong(u.id),done:studied(u.id)||s.skip[u.id],todo:!studied(u.id)&&!s.skip[u.id],skip:s.skip[u.id]})[k]
}
function start(items,name){
 if(!items.length){if(sheet.open){let old=sheet.querySelector('.noresult');old?.remove();sheet.insertAdjacentHTML('beforeend','<div class="noresult muted">当前条件下没有匹配项，请更换范围或难度。</div>')}else toast('当前条件下没有可练习的内容');return}
 if(page==='study'&&!special&&cur)suspended.set(track,{queue,cur,day:day()})
 sheet.close();special={items,i:0,name,origin:page==='train'?{training:true}:page==='detail'?{id:focusId}:page==='lib'?{top:window.scrollY}:null}
 if(items.length>1&&items[0].task&&items.every(x=>x.id===items[0].id))special.block={id:crypto.randomUUID(),base:s.cards[items[0].id+':grammar'],lowest:4,missed:false}
 page='study';tab=track=tier(U[items[0].id]);pick();render()
}
function filter(){
 let arr=sorted.filter(u=>(!form.kind||u.kind===form.kind)&&(!form.chapter||u.chapter===form.chapter)&&(!form.level||u.level===form.level)&&matches(u,form.state)&&(!form.q||[u.en,u.zh,u.wid?more[u.en]:'',u.meaning,u.coll,u.chapter,u.form,...u.examples.map(k=>E[k].en+' '+E[k].zh),s.notes[u.id]].join(' ').toLowerCase().includes(form.q.toLowerCase())))
 return arr
}
function results(){
 const a=filter(),groups=new Map(),q=form.q.trim().toLowerCase()
 a.sort((u,v)=>Number(v.en.toLowerCase()===q)-Number(u.en.toLowerCase()===q))
 for(const u of a){
 const id=u.wid||u.id
 if(!groups.has(id))groups.set(id,[])
 groups.get(id).push(u)
 }
 const rows=[...groups.values()]
 return '<div class="row"><small>'+rows.length+' 个条目</small>'+btn('filtered','练习筛选结果','link')+'</div>'+rows.slice(0,limit).map(group=>{
 const u=group[0],w=W[u.wid]
 const matchesExtra=w&&q&&more[u.en]?.toLowerCase().includes(q)
 return '<div class="row item">'+btn('detail:'+u.id,'<span>'+esc(u.en)+'</span><div>'+(w?pos(w.pos):'')+esc(group.map(x=>x.zh).join('；'))+'</div>'+(matchesExtra?'<small>'+esc(more[u.en].replaceAll('|',' · '))+'</small>':'')+'<small>'+esc(types[u.kind])+' · '+esc(u.level)+' · '+esc(u.chapter)+(group.length>1?' · '+group.length+' 个义项':wrong(u.id)?' · 错题':s.skip[u.id]?' · 已跳过':studied(u.id)?' · 已学习':'')+'</small>')+(group.length===1?stars(u):btn('detail:'+u.id,'›','arrow','查看各义项'))+'</div>'
 }).join('')+(rows.length>limit?btn('more','继续显示','wide link'):rows.length?'':note('没有找到匹配项。试试其他关键词。'))
}
function library(){
 let chapters=unique(sorted.filter(u=>!form.kind||form.kind===u.kind).map(u=>u.chapter))
 return '<main><div class="row"><h2>知识库</h2>'+btn('add',icon('plus')+' 自建卡片','link')+'</div><div class="shelf">'+btn('catalog:g','核心语法')+btn('browse:compare','辨析')+btn('catalog:p','句型')+btn('nav:v','单词学习 ›')+'</div><input type="search" placeholder="搜索语法、句型、单词或例句" value="'+esc(form.q)+'" id="query"><div class="filters">'+select('kind',{'':'全部类别',...types},form.kind)+select('level',{'':'难度',A2:'A2',B1:'B1',B2:'B2'},form.level)+select('chapter',{'':'章节与场景',...Object.fromEntries(chapters.map(k=>[k,k]))},form.chapter)+select('state',{'':'学习状态',star:'收藏',hard:'生词本',error:'错题',done:'已学习',todo:'未学习',skip:'已跳过'},form.state)+'</div><div id="results">'+results()+'</div></main>'
}
function calendar(){
 let y=month.getFullYear(),m=month.getMonth(),active=new Set(s.logs.map(l=>l.day))
 return '<div class="row">'+btn('month:-1','上月','link')+'<b>'+y+' 年 '+(m+1)+' 月</b>'+btn('month:1','下月','link')+'</div><div class="calendar">'+[...'一二三四五六日'].map(t=>'<small>'+t+'</small>').join('')+'<i></i>'.repeat((new Date(y,m,1).getDay()+6)%7)+Array.from({length:new Date(y,m+1,0).getDate()},(_,i)=>{
 let d=day(new Date(y,m,i+1));return btn('day:'+d,i+1,(active.has(d)?'logged ':'')+(d===day()?'today':''))}).join('')+'</div>'
}
function history(){
 let a=s.logs.filter(l=>!historyDay||l.day===historyDay).reverse()
 return '<main>'+btn('stats','‹　学习记录','link')+'<h2>'+(historyDay||'全部答题记录')+'</h2>'+note(a.length+' 次作答')+a.slice(0,limit).map(l=>'<div class="record"><small>'+new Date(l.time).toLocaleString('zh-CN')+' · '+esc(modes[l.mode])+' · '+esc(ratings[l.rating])+'</small><h3>'+esc(C[l.id]?.en||U[l.id]?.en||l.id)+'</h3>'+field('题目',T[l.task]?.q||(l.mode==='recite'?E[l.example]?.zh:l.mode==='swap'?C[l.id]?.swap:C[l.id]?.prompt||E[l.example]?.en))+field('作答',l.input)+field('参考',T[l.task]?.ans||(l.mode==='swap'?C[l.id]?.model:E[l.example]&&l.track==='ch'?E[l.example].en:C[l.id]?.answer||C[l.id]?.en)||(l.mode==='meaning'?U[l.id]?.zh:l.mode==='blank'?U[l.id]?.gaps?.[l.example]:U[l.id]?.en))+field('下次复习',new Date(l.due).toLocaleString('zh-CN'))+'</div>').join('')+(a.length>limit?btn('more','继续显示','link wide'):'')+'</main>'
}
const packs=()=>Object.entries(A.packs)
const cleanup={
 oldAudio:['清理过期音频','只移除当前教材不再引用的旧音频包。'],
 allAudio:['删除全部音频','删除本机已下载的 Lexis 音频包。学习记录和教材会保留，以后可以重新下载。'],
 learning:['清空学习数据','永久删除本机学习记录、复习进度、笔记、收藏、自建卡和设置。保留已下载的音频。建议先导出备份。']
}
function storage(){
 return '<main class="storage">'+btn('profile','返回我的','link')+'<h2>离线资源与存储</h2>'+cRow('packs','下载与管理音频','语块、语法与单词')+note(offline)+'<a href="./offline.html">检查离线启动</a><section id="meter">正在读取本机数据…</section>'+

 '<h3>释放空间</h3>'+btn('wipe:oldAudio','清理过期音频','rel wide')+btn('wipe:allAudio','删除全部音频','rel wide')+
 '<h3>学习数据</h3>'+note('只管理当前设备上的这份 Lexis。Safari 和主屏幕 App 可能各自保存数据。')+
 btn('backup','导出学习备份','outline wide')+btn('wipe:learning','清空学习数据','rel danger wide')+'</main>'
}
const sizeText=n=>n<1000?n+' B':n<1e6?(n/1000).toFixed(1)+' KB':audio.mb(n)
const activePaths=()=>packs().map(([,p])=>p.path)
async function meter(){
 const el=$('#meter');if(!el)return
 let active=0,old=0,shell=0,known=true
 try{
 for(const path of await read('sounds',undefined,'getAllKeys')){
  const n=(await read('sounds',path))?.byteLength||0
  if(activePaths().includes(path))active+=n;else old+=n
 }
 const profileBytes=new Blob([JSON.stringify({...s,logs:undefined})]).size
 const records=new Blob([JSON.stringify(s.logs)]).size
 try{
 const names=(await caches.keys()).filter(k=>k.startsWith('lexis-pages-'))
 if(!names.length)known=false
 for(const k of names){
 const bank=await caches.open(k)
 for(const req of await bank.keys()){
  const r=await bank.match(req)
  if(r)shell+=(await r.blob()).size
 }
 }
 }catch{known=false}
 const total=active+old+records+profileBytes+(known?shell:0)
 const row=(name,num)=>'<div class="row item">'+name+'<b>'+(num==null?'无法读取':sizeText(num))+'</b></div>'
 el.innerHTML='<small>本机已存内容'+(known?'':'（不含离线缓存）')+'</small><div class="bytes">'+sizeText(total)+'</div>'+
 row('应用与教材缓存',known?shell:null)+row('当前音频',active)+row('过期音频',old)+row('答题记录 · '+s.logs.length+' 条',records)+row('卡片、笔记与设置',profileBytes)+
 note('按缓存和音频文件字节统计，个人数据按导出大小估算。未计系统开销和另存的备份。')
 }catch{el.textContent='无法读取存储明细，请重新进入此页。'}
}
function confirmClear(kind){
 if(audio.busy)return toast('请等待下载完成')
 const [name,info]=cleanup[kind]
 show(name,note(info)+(kind==='learning'?btn('backup','导出备份','outline wide')+'<label>输入「清空」确认<input id="erase" autocomplete="off" style="width:42%"></label>':'')+btn('clear:'+kind,'确认'+name,'outline wide danger')+btn('close','取消','link wide'))
}
async function clearLocal(kind){
 if(audio.busy||page!=='storage'||!sheet.open||!cleanup[kind])return
 if(kind==='learning'&&$('#erase')?.value.trim()!=='清空')return toast('请输入「清空」确认')
 loading=true
 try{
 await clearStored(kind,activePaths())
 if(kind==='learning'){
 s=fresh();pending=null;cur=null;special=null;suspended.clear();focusId=null
 historyDay='';hidden=false;form={q:'',kind:'',state:'',chapter:'',level:''}
 sorted=order();audio.setGuard(s.guard)
 }else await audio.refreshSaved()
 sheet.close();render(false);toast('已完成')
 }finally{loading=false}
}

function audioGroups(){
 const packsFor=keys=>unique(keys.filter(Boolean).map(key=>A.index[key][0]))
 const modules=grammar=>Object.values(D.units).filter(u=>!!u.tasks===grammar).flatMap(u=>[W[u.wid]?.audio,...u.examples.map(id=>E[id].audio)])
 return {ch:packsFor(chunks.flatMap(c=>examples(c).map(e=>e.audio))),g:packsFor(modules(true)),v:packsFor(modules(false)),all:Object.keys(A.packs)}
}
const missing=keys=>keys.filter(k=>!audio.saved.has(A.packs[k].path))
const bytesFor=keys=>keys.reduce((sum,k)=>sum+A.packs[k].size,0)
let transferProgress=''
function resources(){
 const groups=audioGroups(),total=bytesFor(groups.all),left=bytesFor(missing(groups.all))
 return '<main class="chunks">'+btn('storage','‹　离线与存储','link')+'<h2>离线音频</h2>'+
 note('已下载 '+audio.mb(total-left)+' / '+audio.mb(total)+'。共享录音只保存一次。')+
 '<div id="progress" role="status">'+transferProgress+'</div>'+
 Object.entries({ch:'语块',g:'语法与句型',v:'单词与搭配'}).map(([k,name])=>{
 const need=missing(groups[k])
 return '<div class="row item"><b>'+name+'</b>'+(need.length?btn('download:'+k,'下载 '+audio.mb(bytesFor(need)),'link'):'<small>可离线播放</small>')+'</div>'
 }).join('')+(left?btn('download:all','下载全部剩余音频','primary wide'):'')+
 '<details><summary>管理共享资源包</summary>'+note('删除后，相关模块需要联网播放。学习记录会保留。')+
 packs().map(([k,p])=>'<div class="row item"><div>'+audio.names[k]+'<br><small>'+p.count+' 段 · '+audio.mb(p.size)+'</small></div>'+(audio.saved.has(p.path)?btn('remove:'+k,'删除','link'):btn('download:'+k,'下载','link'))+'</div>').join('')+'</details></main>'
}
async function downloadGroup(x){
 if(audio.busy)return toast('正在下载，请稍候')
 const keys=missing(audioGroups()[x]||[x]),total=bytesFor(keys)
 if(!total)return
 function progress(k,n){
 const done=bytesFor(keys.slice(0,keys.indexOf(k)))+n
 transferProgress=audio.names[k]+' · '+Math.floor(done/total*100)+'%<progress value="'+done+'" max="'+total+'"></progress>'
 const el=$('#progress');if(el)el.innerHTML=transferProgress
 }
 progress(keys[0],0)
 try{await audio.download(keys,progress);toast('下载完成，已校验')}
 catch{toast('下载中断，已完成的资源包会保留')}
 finally{transferProgress='';if(page==='packs'||page==='storage')render(false)}
}
function profile(){
 return '<main class="chunks"><h2>我的</h2>'+
 cRow('stats','学习记录','今天已作答 '+s.logs.filter(l=>l.day===day()).length+' 次')+
 cRow('nav:lib','知识库','查词、查语法、收藏与错题')+
 cRow('nav:v','单词学习','词义、拼写与搭配')+
 '<h3>设置</h3>'+cRow('prefs','学习与外观')+cRow('voice','发音与语速')+cRow('storage','离线资源与存储')+cRow('data','备份与恢复')+
 '<p><a href="./guide.html">使用说明</a></p>'+note('Lexis　0.9.0')+'</main>'
}
function section(title){return '<main class="chunks">'+btn('profile','‹　我的','link')+'<h2>'+title+'</h2>'}
function data(){
 return section('备份与恢复')+note('学习数据保存在此设备。换机或清理缓存前，请先导出备份。')+btn('backup','导出学习记录','primary wide')+btn('restore','从备份恢复','link wide')+'</main>'
}

function voice(){return section('发音与语速')+'<label>播放语速'+select('speed',{'0.75':'0.75×',1:'1×',1.25:'1.25×'},s.speed)+'</label>'+'<label>首音保护'+select('guard',{0:'关闭',15:'标准 · 0.36 秒',30:'加长 · 0.72 秒'},[0,15,30].includes(s.guard)?s.guard:15)+'</label>'+note('在学习音频前加入短暂停顿，不改变语速。若开头仍不清楚，请选加长。')+'<label>点开词条自动发音'+select('autovoice',{on:'开启',off:'关闭'},s.autovoice||'on')+'</label><label>播放方式'+select('player',{media:'系统播放器',effectOptIn:'短音效 · Web Audio'},audio.effectMode(s)?'effectOptIn':'media')+'</label>'+note(audio.effectMode(s)?'单词、例句和连播均使用短音效。听不到时请关闭 iPhone 静音模式，再播放例句。变速会改变音高。仍无声可切换系统播放器。':'系统播放器可能显示在灵动岛。想减少提示，请选短音效。')+'</main>'}
function records(){return section('学习记录')+'<div class="row"><b>今日学习</b>'+btn('history','答题记录','link')+'</div>'+cRow('nav:ch','语块','已自评 '+chunks.filter(c=>level(c)).length+' / 20　到期 '+cStats().due.length+'　今日作答 '+s.logs.filter(l=>l.track==='ch'&&l.day===day()).length)+['g','p','v'].map(k=>{
 let st=stats(k),a=s.logs.filter(l=>belongs(l,k))
 return '<div class="row item">'+btn('nav:'+k,labels[k]+'<br><small>新学 '+countText(k,st.done)+'　到期 '+st.due.length+'　累计作答 '+a.length+' 次</small>')+'</div>'}).join('')+
 calendar()+'</main>'}
function prefs(){return section('学习与外观')+'<label>单词新学'+select('wordLimit',{free:'不限量',fixed:'每日定量'},s.wordLimit||'free')+'</label>'+['v','g','ret'].map((k,i)=>k==='v'&&unlimited(k)?'':'<label>'+['每日新词义与搭配','每日新语法与辨析','目标记忆保持率 (%)'][i]+'<input id="'+k+'" type="number" min="'+(i===2?75:1)+'" max="'+(i===2?97:100)+'" value="'+s[k]+'"></label>').join('')+
 note('句型不限量，语法和句型分别复习。FSRS 根据自评安排复习。保持率可设为 75% 至 97%，不代表口语水平。')+
 '<label>外观'+select('theme',{auto:'跟随系统',light:'浅色',dark:'深色'},s.theme)+'</label><label>配色'+select('palette',{mist:'青雾',sand:'暖砂',blue:'远海'},s.palette||'mist')+'</label></main>'}
function detail(){
 let u=U[focusId]
 return shore+'<main class="entry lookup">'+ib('back','back',back==='study'?'返回答题':back==='ch'?'返回语块':'返回知识库','goBack')+lesson(u,true)+(back==='ch'?btn('back','返回语块','primary wide'):back==='study'?btn('back','返回答题','primary wide'):btn('train:'+u.id,u.tasks?'单元练习 · 8 题':'练习此卡','primary wide'))+'</main>'
}
function render(reset=true){
 const y=window.scrollY
 const content=({ch:chunkPage,study,detail,lib:library,me:profile,history,storage,stats:records,data,prefs,voice,train:training,packs:resources})[page]()
 const focus=page==='ch'&&flow.id||page==='study'&&(special||cur?.reveal)||page==='detail'&&back==='study'
 app.classList.toggle('immersive',!!focus);app.classList.toggle('reading',page==='ch'||page==='study'||page==='detail');app.classList.toggle('lookupPage',page==='detail'||page==='ch')
 app.classList.toggle('still',!reset)
 app.innerHTML=content+(focus?'':nav())
 theme();if(page==="storage")meter();audio.warm();window.scrollTo(0,reset?0:y)
}
function navigate(k){
 if(page==='study'&&!special&&cur&&!cur.reveal)suspended.set(track,{queue,cur,day:day()})
 flow={};if(k==='train')grammarPractice=false;tab=k;special=null;hidden=false
 if(k==='v'||k==='g'||k==='p'){track=k;page='study'
 const resume=suspended.get(k);suspended.delete(k)
 if(resume&&resume.day===day()&&!s.skip[resume.cur.u.id]&&(!resume.cur.task||resume.queue==='due'||!studied(resume.cur.u.id))&&
 (resume.queue==='new'?stats(k).left&&!studied(resume.cur.u.id):stats(k).due.some(t=>t.id===resume.cur.u.id&&t.mode===resume.cur.key.split(':')[1]))){
 queue=resume.queue;cur=resume.cur
 }else{queue=stats(k).due.length?'due':'new';pick()}}
 else page=k
 render()
}
function reveal(){
 if(!cur||cur.reveal||cur.mode==='choice'&&!cur.input)return
 cur.reveal=true
 const block=special?.block
 cur.schedule=groupSchedule(block?block.base:s.cards[cur.key],s.ret,block?.lowest)
 render();if(cur.mode!=='hear'&&cur.mode!=='spell')pronounce(cur.u)
}
async function rate(r){
 if(!cur?.reveal||loading)return
 audio.stop()
 loading=true
 try{
 const {u,key,mode,input,task,ex}=cur,time=Date.now(),block=special?.block
 const record=groupSchedule(block?block.base:s.cards[key],s.ret,block?.lowest,new Date(time))[r]
 let entry={id:u.id,key,mode,time,day:day(time),track,input,rating:r,new:!studied(u.id),due:record.card.due,fsrs:record.log,task:task?.id,example:ex?.id}
 const miss=(mode==='choice'&&input&&input!==task.ans)||(mode==='spell'&&input.trim()&&input.trim().toLowerCase().replace(/[’]/g,"'")!==u.en.toLowerCase())
 entry.missed=!!miss
 if(block){entry.block=block.id;entry.blockRating=record.log.rating}
 const next={...s,cards:{...s.cards,[key]:record.card},errors:{...s.errors,[key]:record.log.rating===1||miss||block?.missed?time:0},skip:{...s.skip,[u.id]:false}}
 await save(next,entry);s=next;s.logs.push(entry)
 if(block){block.lowest=record.log.rating;block.missed=block.missed||!!miss}
 if(special)special.i++
 pick();render()
 }finally{loading=false}
}
function audioPanel(){
 let u=cur?.u
 show('听辨与播放','<label>语速'+select('speedSheet',{'0.75':'0.75×','1':'1×','1.25':'1.25×'},s.speed)+'</label>'+
 (u?.examples.length?btn('blind:'+u.id,icon('listen')+' 隐藏文本听例句','wide outline')+btn('all:'+u.id,'连续播放本组','wide outline'):'')+
 (track==='v'?btn('hear','单词听辨训练','wide outline'):'')+btn('packs','离线音频','wide outline'))
}
function blind(id,i=0){
 let u=U[id],arr=u.examples.slice(0,u.tasks?2:undefined),x=E[arr[i]]
 show('听辨　'+(i+1)+' / '+arr.length,'<center>'+ib('play:'+x.audio,'play','播放','bigplay')+'</center><details><summary>显示例句</summary>'+esc(x.en)+note(x.zh)+'</details><div class="row">'+btn('play:'+x.audio,'重听','link')+btn('speed',s.speed+'×','link')+(arr.length>1?btn('blind:'+id+':'+((i+1)%arr.length),'下一句','link'):'')+'</div>')
 audio.play([x.audio],s)
}
function backup(){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}))
 a.download='Lexis-'+day()+'.json';a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
async function action(b){
 let [act,x,y]=b.dataset.a.split(':'),u=U[x]||cur?.u
 if(loading)return
 if(!['play','speed','all','blind','reveal','star','hard'].includes(act))audio.stop()
 if(act==='cc')return chunkAction(x,y)
 switch(act){
 case 'close':sheet.close();break
 case 'nav':if(x==='lib'){form={kind:'',q:'',level:'',state:'',chapter:''};limit=35}if(page==='study'&&tab===x)break;navigate(x);break
 case 'queue':if(queue===x&&cur)break;queue=x;pick();render();break
 case 'oneMore':pick(true);render();break
 case 'quick':quick(x);break
 case 'browse':form={kind:x,q:'',level:'',state:'',chapter:''};limit=35;render();break
 case 'catalog':form={kind:x==='p'?'pattern':'core',q:'',level:'',state:'',chapter:''};limit=35;navigate('lib');break
 case 'practice':practice();break
 case 'tools':show('更多操作',btn('note:'+x,'个人笔记','rel wide')+(!special?btn('skip:'+x,'已掌握，跳过','rel wide'):'')+btn('detail:'+x,'查看详情','rel wide'));break
 case 'start':{
 let kind=$('#scope').value,mode=$('#mode').value,diff=$('#difficulty').value
 let a=(page==='train'||track!=='v'?sorted.filter(u=>u.tasks):list('v')).filter(u=>!u.kind.startsWith('my')&&(!kind||u.kind===kind)&&(!diff||u.level===diff)&&matches(u,$('#subset').value)&&(!s.skip[u.id]||$('#subset').value))
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 if(['hear','spell'].includes(mode))a=a.filter((u,i)=>a.findIndex(v=>v.wid===u.wid)===i)
 start(a.slice(0,+$('#amount').value).map(u=>({id:u.id,mode})),modes[mode]);break}
 case 'filtered':{
 let a=filter()
 if(!a.length)return toast('没有匹配项')
 start(a.map(u=>({id:u.id})), '筛选练习');break}
 case 'train':start(u.tasks?u.tasks.map(task=>({id:x,task})):[{id:x}],'单元练习');break
 case 'end':{
 const origin=special?.origin;special=null
 if(origin?.training){cur=null;page=tab='train';grammarPractice=true;render()}else if(origin){tab='lib';page=origin.id?'detail':'lib';if(origin.id)focusId=origin.id;render();window.scrollTo(0,origin.top||0)}
 else{cur=null;navigate(track)}
 break}
 case 'hear':start(list('v').filter(u=>u.wid&&!s.skip[u.id]).sort((a,b)=>(s.cards[a.id+':hear']?.reps||0)-(s.cards[b.id+':hear']?.reps||0)).slice(0,10).map(u=>({id:u.id,mode:'hear'})),'声音识别');break
 case 'play':audio.play([x],s);break
 case 'all':{
 let ids=u.examples.slice(0,u.tasks&&page==='study'?2:undefined).map(k=>E[k].audio)
 audio.play(ids,s);toast('连续播放 · 点任一发音键可切换');break}
 case 'blind':blind(x,Number(y)||0);break
 case 'listen':audioPanel();break
 case 'speed':s.speed=s.speed===1?1.25:s.speed===1.25?.75:1;audio.rate(s.speed);b.textContent=s.speed+'×';await save(s);break
 case 'hide':hidden=!hidden;render(false);break
 case 'choice':cur.input=(+x===0)===cur.flip?cur.task.ans:cur.task.other;reveal();break
 case 'reveal':reveal();break
 case 'again':cur.reveal=false;if(cur.mode==='choice')cur.input='';render();break
 case 'rate':await rate(+x);break
 case 'star':case 'hard':{
 let map=act==='star'?s.stars:s.hard
 map[x]=!map[x];await save(s)
 if(page==='lib')$('#results').innerHTML=results()
 else if(act==='star'){b.classList.toggle('marked',map[x]);b.setAttribute('aria-label',map[x]?'取消收藏':'收藏')}
 else document.querySelectorAll('[data-a="hard:'+x+'"]').forEach(n=>n.textContent=map[x]?'移出生词本':'加入生词本')
 toast(map[x]?(act==='star'?'已收藏':'已加入生词本'):'已移除');break}
 case 'skip':{
 sheet.close()
 let id=u.id;s.skip[id]=!s.skip[id];await save(s)
 if(page==='study'){if(special)special.i++;pick()}else if(back==='study'&&id===cur?.u.id&&s.skip[id]){page='study';if(special)special.i++;pick()}
 render();toast(s.skip[id]?'已跳过，可在知识库恢复':'已恢复学习');break}
 case 'note':show('个人笔记','<textarea id="note" rows="6" placeholder="记录易错点或自己的例句">'+esc(s.notes[x])+'</textarea>'+btn('write:'+x,'保存笔记','primary wide'));break
 case 'write':s.notes[x]=$('#note').value;await save(s);sheet.close();render(false);toast('笔记已保存');break
 case 'detail':sheet.close();if(page!=='detail'){back=page;libTop=window.scrollY}focusId=x;page='detail';hidden=false;render();pronounce(U[x]);break
 case 'back':page=back;render();window.scrollTo(0,libTop);break
 case 'more':limit+=50;render(false);break
 case 'add':show('自建卡片','<label>类型'+select('newKind',{myv:'单词或搭配',myg:'语法或句型'},'myv')+'</label><input id="english" placeholder="英文或结构" maxlength="140"><input id="chinese" placeholder="中文释义或交流意图" maxlength="140"><textarea id="memo" placeholder="用法与例句（可选）"></textarea>'+note('自建内容使用主动回忆和独立复习，不含合成音频。')+btn('create','添加卡片','primary wide'));break
 case 'create':{
 let en=$('#english').value.trim(),zh=$('#chinese').value.trim(),id='u-'+crypto.randomUUID(),kind=$('#newKind').value
 if(!en||!zh){let inp=$(en?'#chinese':'#english');inp.placeholder='请在此填写必填内容';inp.focus();return}
 s.custom[id]={id,en,zh,kind,level:'自建',chapter:'个人卡片',v:1,meaning:$('#memo').value,examples:[],related:[]}
 await save(s);sorted=order();sheet.close();form={kind,q:'',state:'',level:'',chapter:''};render();break}
 case 'stats':case 'prefs':case 'voice':case 'data':case 'storage':page=act;tab='me';render();break
 case 'wipe':confirmClear(x);break
 case 'clear':await clearLocal(x);break
 case 'profile':navigate('me');break
 case 'packs':sheet.close();page='packs';tab='me';render();break
 case 'day':case 'history':historyDay=x||'';page='history';limit=35;render();break
 case 'month':month=new Date(month.getFullYear(),month.getMonth()+Number(x),1);render(false);break
 case 'download':return downloadGroup(x)
 case 'remove':show('删除「'+audio.names[x]+'」音频？',note('影响离线播放的模块有 '+Object.entries({ch:'语块',g:'语法与句型',v:'单词与搭配'}).filter(([k])=>audioGroups()[k].includes(x)).map(([,t])=>t).join('、')+'。学习记录保持不变。')+btn('removeYes:'+x,'删除本地音频','outline wide'));break
 case 'removeYes':await audio.remove(x);sheet.close();render(false);break
 case 'backup':backup();break
 case 'restore':$('#restore').click();break
 case 'confirm':if(pending){await save(pending,null,true);s=pending;suspended.clear();audio.setGuard(s.guard);pending=null;sorted=order();sheet.close();navigate('me');toast('备份已恢复')}break
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(b)action(b).catch(err=>{console.error(err);toast('操作未完成，请检查本地存储或网络')})
})
sheet.addEventListener('cancel',audio.stop)
document.addEventListener('input',e=>{
 if(e.target.id==='answer'&&cur)cur.input=e.target.value
 if(e.target.id==='query'){form.q=e.target.value;limit=35;$('#results').innerHTML=results()}
})
document.addEventListener('change',async e=>{
 const {id,value}=e.target
 if(id==='chunkScope'){practiceScope=value;render(false);return}
 if(id==='drillScope'){drillScope=value;render(false);return}
 if(id==='drillAmount'){drillAmount=+value;return}
 if(id==='restore'){
 try{let file=e.target.files[0];if(!file)return
 let data=JSON.parse(await file.text())
 if(!valid(data))throw Error()
 pending=data
 show('恢复学习数据？',note('将用备份中的 '+data.logs.length+' 次作答和 '+Object.keys(data.custom).length+' 张自建卡片替换当前数据。音频保持不变。')+btn('backup','先导出当前数据','wide outline')+btn('confirm','确认替换','wide primary'))
 }catch{pending=null;toast('文件无效，当前数据未改变')}
 e.target.value=''
 }else if(['kind','level','chapter','state'].includes(id)){
 form[id]=value;if(id==='kind')form.chapter='';limit=35;render()
 }else if(['v','g','ret','guard','speed','speedSheet','theme','palette','wordLimit','player','autovoice'].includes(id)){
 let k=id==='speedSheet'?'speed':id
 if(!e.target.checkValidity()||!value){e.target.value=s[k];toast('请输入范围内的整数');return}
 s[k]=['theme','palette','wordLimit','player','autovoice'].includes(k)?value:+value;audio.rate(s.speed)
 if(k==='player')audio.stop()
 if(k==='wordLimit')suspended.delete('v')
 if(k==="guard"){audio.setGuard(s.guard);audio.warm()}
 try{await save(s);if(['prefs','voice'].includes(page))render(false);toast('已保存')}catch{toast('保存失败')}
 }
})
window.addEventListener('resize',()=>theme())
media.addEventListener('change',()=>theme())
document.addEventListener('keydown',e=>{
 if(sheet.open||/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)||page!=='study'||!cur)return
 if(e.key===' '&&!cur.reveal){e.preventDefault();reveal()}
 if(cur.reveal&&/^[1-4]$/.test(e.key))rate(+e.key)
})
async function boot(){
 await connect()
 ;[D,A]=await Promise.all(['lessons','audio'].map(n=>fetch('./'+n+'.json').then(r=>r.json())))
 W=D.words;E=D.sent;T=D.tasks
 s={...fresh(),...await read('data',1),logs:await read('log',undefined,'getAll')}
 sorted=order()
 await audio.init(A,toast)
 audio.setGuard(s.guard)
 navigate('ch')
 try{
 if(!('serviceWorker'in navigator))throw Error()
 const registration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
 if(registration.active&&navigator.onLine)registration.update().catch(()=>{})
 await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,15000))])
 offline='应用与教材已缓存 · 音频需单独下载'
 }catch{offline='离线启动未就绪，请联网刷新。若仍提示，当前环境可能限制了 Service Worker。'}
 if(page==='storage')render(false)
}
boot().catch(e=>{console.error(e);app.innerHTML='<main><h2>Lexis</h2>未能载入教材或本地记录。请检查连接和浏览器存储权限。<p><a href="./">重新载入</a></p></main>'})
