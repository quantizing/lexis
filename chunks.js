// Stable source keys also identify the original audio-backed examples.
const rows = `
发起邀约|p14|框架|How about …?|提个建议|邀请对方一起做事。接名词或动词的 -ing 形式，别直接接原形。|g14|把午饭换成周末去徒步。|How about going hiking this weekend?|你们原定去公园，突然下雨。提个室内的备选方案。|How about checking out that new café instead?
发起邀约|p02|框架|I was wondering if …|委婉地问能否…|想给对方拒绝的余地。if 后用陈述语序，过去进行时在这里能缓和语气。|g22|请同事帮你换班。|I was wondering if you could switch shifts with me.|你明早要看牙，试着跟导师商量改一下见面时间。|I was wondering if we could meet in the afternoon instead.
发起邀约|p01|框架|I've been meaning to …|一直想做，还没做|适合重新联系朋友。to 后接动词原形，强调持续的打算，并不表示一直在做。|g08|把打电话换成约你喝咖啡。|I've been meaning to ask you out for coffee.|朋友问你怎么一直没消息。说出你早想做的事和拖延的原因。|I've been meaning to text you, but work's been hectic.
发起邀约|keep-in-touch|搭配|keep in touch|保持联系|分别时表达继续来往的意愿。说联系对象用 with，强调持续联系，初次联络可用 get in touch。|g03|说你和以前的室友还常联系。|I still keep in touch with my old roommate.|短途旅行结束了，向新认识的朋友告别，再提议一种联系方式。|Let's keep in touch. Are you on Instagram?
表达偏好|p08|框架|I'd rather … than …|比起后者，我宁愿…|直接比较两个选择。这里主语相同，两处动词都用原形，rather 后不加 to。|p25|宁愿坐火车，也不开车。|I'd rather take the train than drive.|朋友想点外卖。说说你更想怎么吃，并解释原因。|I'd rather cook than order in. We have plenty of food.
表达偏好|to-be-honest|表达|To be honest, …|坦白地说|准备说出可能不合对方心意的想法。可放句首或句末，语气太硬仍会让人觉得冒犯。|p24|朋友问你喜不喜欢他推荐的餐厅。坦率又温和地说不太适合自己。|To be honest, it wasn't really my kind of place.|同事邀你今晚出去，你已经很累了。解释感受并改约。|To be honest, I'm exhausted. Could we do Friday?
表达偏好|change-your-mind|搭配|change your mind|改变主意|说某人的决定变了。物主词跟着人变，针对哪件事用 about。|g07|告诉朋友你改主意了，想去参加聚会。|I've changed my mind. I'd love to go to the party.|朋友暂时不想一起去海边。给对方留个之后加入的机会。|If you change your mind, just give me a call.
讲述经历|p05|框架|end up doing …|最后却…|讲实际结局，常带意外感。动作用 -ing，也能直接接地点。|g14|本来只想看看，结果买了两双鞋。|I was just looking, but I ended up buying two pairs of shoes.|说说上周末的计划和实际发生的事。|We planned to go out, but we ended up watching a movie at home.
讲述经历|p19|框架|I'm getting used to …|正在慢慢适应|强调变化还在进行。这里 to 是介词，接名词或 -ing。used to do 则讲过去的习惯。|c04|把早起换成一个人住。|I'm getting used to living alone.|朋友问你新工作如何。说一件正在适应的事和一件仍然困难的事。|I'm getting used to the commute, but the hours are still tough.
讲述经历|p03|框架|I find it difficult to …|我觉得做…很难|描述个人体会。it 先占位置，真正困难的事情放到 to 后面，保留 it。|p04|换成记住别人的名字。|I find it difficult to remember people's names.|你刚加入英语角。说出一个具体障碍，请对方帮忙。|I find it difficult to follow fast speech. Could you slow down a little?
推测与保留|p21|框架|It looks like …|看起来好像…|根据眼前迹象推断。like 后可接完整句，推断仍可能有误。|g11|从排队的人数推测要等很久。|It looks like we'll have to wait a while.|到店时发现灯都关了。告诉同伴你的判断和下一步打算。|It looks like they're closed. Let's try next door.
推测与保留|p07|框架|I'm not sure whether …|我不确定是否…|有两种可能，暂时无法确定。接陈述语序的从句，自己面临选择时也可接 whether to do。|g22|不确定要不要带外套。|I'm not sure whether to bring a jacket.|朋友问你明天能否到场，你还得查日程。说明情况。|I'm not sure whether I can make it. Let me check my calendar.
推测与保留|as-far-as-i-know|表达|As far as I know, …|据我所知|回答事实问题时限定信息范围。暗示可能有更新，别用它来保证消息准确。|p22|同事问会还开不开，你没收到取消通知。给出有限度的回答。|As far as I know, the meeting's still on.|游客打听周末停车是否免费。告诉他你知道的情况，建议再确认。|As far as I know, it's free on Sundays, but check the sign.
澄清信息|p26|框架|Do you mean (that) …?|你的意思是…吗|用自己的话复述并确认。that 常省略，后面保留主语在前的语序。|g20|确认对方是否在说费用包含早餐。|Do you mean breakfast is included?|有人说截止日期变了。问清楚是不是多了一周时间。|Do you mean we have an extra week?
澄清信息|p23|表达|In other words, …|换句话说|将同一信息说得更直白，前后含义要一致。单纯补充新信息时不适合用。|p26|把“仅限会员”解释给第一次来的朋友听。|It's members only. In other words, you have to be a member to get in.|向室友解释房租按人平分，两个人各出多少比例。|We're splitting the rent equally. In other words, we each pay half.
澄清信息|p06|框架|It turns out (that) …|原来…|核实后讲出刚发现的事实。that 可省，回顾过去的发现也可以说 turned out。|g05|刚发现今天不用上课。|It turns out we don't have class today.|你以为手机丢了，后来找到了。给帮你找的人报个信。|It turns out my phone was in my backpack the whole time. Thanks for helping!
解决问题|figure-out|短语|figure out|弄明白，找到办法|通过思考解决问题。接疑问词从句时用陈述语序，代词放中间，如 figure it out。|g22|不知道怎么重置密码。|I can't figure out how to reset my password.|朋友为组装家具发愁。安慰他并提出一起想办法。|Don't worry. We'll figure it out together.
解决问题|come-up-with|短语|come up with|想出|提出一个新主意或方案。想出的东西放在 with 后，三个词保持这个顺序。|g05|说团队昨天想到了一个更简单的办法。|We came up with a simpler solution yesterday.|活动预算被削减了。请大家想个省钱的方案。|Can we come up with a cheaper way to do this?
解决问题|get-back-to|短语|get back to someone|稍后给人答复|需要先查证时约定回复。to 后接人，换成事情常表示回去继续做。|c03|把明天回复改成午饭前回复。|I'll get back to you before lunch.|客户问一个你没把握的问题。告诉他你要找谁核实，何时回复。|Let me check with my manager. I'll get back to you this afternoon.
解决问题|take-a-break|搭配|take a break|休息一下|活动中暂时停一停。一次休息要有 a，暂停某项活动可接 from 和名词或 -ing。|g15|建议休息十分钟。|Let's take a ten-minute break.|开了很久的车，你有点累。跟同伴商量在哪儿休息。|I'm getting tired. Can we take a break at the next exit?
`
export const chunks=rows.trim().split('\n').map(line=>{
 let [intent,key,type,en,zh,usage,grammar,swap,model,prompt,answer]=line.split('|')
 return {id:'ch-'+key,v:1,intent,type,en,zh,usage,grammar,swap,model,prompt,answer,source:/^p\d+$/.test(key)?key:'p-'+key+'-1'}
})
export const scenes=[
 ['改约咖啡','周六约好了喝咖啡，你可能要加班。先说明不确定，再委婉改约，给个具体时间。','p07 p02 p14',"I'm not sure whether I can leave work on time. I was wondering if we could meet on Sunday instead. How about meeting at ten?"],
 ['搬家后的第一周','朋友问你住得习惯吗。说一个变化、一个困难，再讲讲你想出的办法。','p19 p03 come-up-with',"I'm getting used to the neighborhood. I find it difficult to sleep with all the traffic, but I've come up with a solution. I use earplugs."],
 ['错过末班车','站台空无一人。说出你的判断，比较两个回家方案，最后讲讲实际怎么回去的。','p21 p08 p05',"It looks like we missed the last bus. I'd rather walk than pay for a cab. We ended up walking home together."],
 ['弄清订票规则','朋友说票只能改一次。先确认能否改日期，再转述你查到的规则，用一句话解释实际影响。','p26 p06 p23',"Do you mean we can change the date? I checked. It turns out we get one free change. In other words, the first change costs us nothing."],
 ['帮同事排查问题','同事打不开共享文件。坦白你还没找到原因，提出一起排查，再约好回复时间。','to-be-honest figure-out get-back-to',"To be honest, I don't know what's wrong yet. Let's see if we can figure it out together. If we can't, I'll ask IT and get back to you by four."]
].map(([en,prompt,keys,answer],i)=>({id:'scene-'+(i+1),v:1,en,prompt,answer,ids:keys.split(' ').map(k=>'ch-'+k)}))
