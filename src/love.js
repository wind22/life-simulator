// Costs in action descriptors are one-off. Ongoing household bills come from loveCost.
const cast = {
  gao: { name: '高不帅', age: 23, job: '花店少东家', trait: '嘴甜，怕谈钱', date: '去花市扎花', note: '他把最贵的玫瑰都塞给你，自己留了一枝歪头的小雏菊。', cost: 80, support: 0 },
  lu: { name: '陆川', age: 24, job: '摄影师', trait: '细心，有点黏人', date: '拍日落', note: '翻完相机里的整卷底片，原来他拍的夕阳里都有你。', cost: 120, support: 2500 },
  xu: { name: '许澈', age: 25, job: '钢琴家', trait: '敏感，重视仪式', date: '听独奏', note: '安可曲叫《小满》。全场还没散，他就跑来问你喜欢哪一段。', cost: 360, support: 4000 },
  cheng: { name: '程野', age: 26, job: '潜水教练', trait: '坦率，爱冒险', date: '去潜水', note: '程野拉着你的手，在海面下看了一整片发光的星空。', cost: 580, support: 3500 },
  qiao: { name: '乔安', age: 27, job: '甜品师', trait: '慢热，擅长照顾人', date: '烤蛋糕', note: '不多一勺糖的玫瑰蛋糕，刚好够两个人分。', cost: 60, support: 1800 },
  shen: { name: '沈星', age: 28, job: '插画师', trait: '浪漫，不喜争抢', date: '画街景', note: '他把速写本递过来。那条老街的每一扇窗后都画着你。', cost: 40, support: 2200 },
}
const crew = Object.keys(cast).filter(id => id !== 'gao')
const clamp = n => Math.max(0, Math.min(100, n))
const years = (s, since) => Math.floor((s.turn - since) / 12)
const person = (s, id) => s.love.people[id]
const likes = (s, id, amount) => {
  const p = person(s, id)
  p.affection = clamp(p.affection + amount)
  if (amount > 0) p.last = s.turn
}
function meet(s, id) {
  if (!person(s, id)) s.love.people[id] = { met:s.turn, affection:45, last:s.turn, ex:false }
}
function changeLovers(s, ids) {
  s.love.lovers = ids
  s.flags.five = ids.length === 5
}
function childAge(s) {
  return s.love.child ? years(s, s.love.child.born) : -1
}
function newChild(s) {
  s.love.child = { born:s.turn, bond:60, study:10, path:'探索中' }
  s.love.due = null
  s.flags.child = true
  s.mood += 15
}
function marry(s, id, contract) {
  const l = s.love
  l.spouse = id
  l.wedding = s.turn
  l.contract = contract
  l.evidence = contract ? 1 : 0
  changeLovers(s, [])
  s.flags.married = true
  s.mood += 12
  const wedding = id === 'gao' ? '婚后一起经营高家的花店。' : '你们约定每年今日都要一起吃蛋糕。'
  return `你和${cast[id].name}领了证。${wedding}${contract ? '苏梨替你保管了财产协议。' : ''}`
}
function divorce(s) {
  const l = s.love
  const id = l.spouse
  person(s,id).ex = true
  likes(s,id,-60)
  l.spouse = null
  s.flags.divorced = true
  s.mood -= 22
  s.health -= 5
}
function dispute(s) {
  divorce(s)
  const l = s.love
  const loss = Math.min(18000, Math.floor(Math.max(0, s.money) * .7))
  s.money -= loss
  l.court = 'negotiating'
  return `离婚搬家、清偿店债用了 ¥${loss}。旧花店的转让款还在他手里。下月谈判，去「家庭」备证。`
}
export function loveStart() {
  return {
    people:{}, spouse:null, lovers:[], child:null, due:null, court:null,
    contract:false, evidence:0, wedding:null, ledger:false, witness:false, peace:false, invitation:false,
  }
}
export function loveCost(s) {
  const age = childAge(s)
  const child = age < 0 || age >= 18 ? 0 : age < 6 ? 1000 : age < 12 ? 1300 : 1600
  const lovers = s.love.lovers
  const support = lovers.length > 1 ? lovers.reduce((sum, id) => sum + cast[id].support, 0) : 0
  return child + support
}
export function loveSummary(s) {
  const l = s.love
  const entries = []
  if (l.court) entries.push({
    name:'财产纠纷', role:l.court === 'negotiating' ? '等待谈判' : '等待开庭',
    detail:`已有 ${l.evidence}/3 份证据，去「家庭」查账或找证人。证据越充分，追回的转让款越多。`,
  })
  if (l.due !== null) entries.push({name:'新生命',role:'待产',detail:`预计还有 ${Math.max(0,l.due-s.turn)} 个月见面，出生后每月育儿费 ¥1,000。`})
  if (l.child) {
    const c = l.child
    entries.push({name:'苗苗',role:`女儿 · ${childAge(s)}岁`,detail:`亲密 ${c.bond} · 学业 ${c.study} · ${c.path}`})
  }
  const names = Object.keys(l.people)
  for (const id of names) {
    const p = person(s,id), profile = cast[id]
    const role = l.spouse === id ? '丈夫' : p.ex ? '前夫' : l.lovers.includes(id) ? '恋人' : '朋友'
    const fee = role === '恋人' && l.lovers.length > 1 ? ` · 每月 ¥${profile.support}` : ''
    entries.push({name:profile.name,role,detail:`${profile.age+years(s,p.met)}岁 · ${profile.job} · ${profile.trait} · 好感 ${p.affection}${fee}`})
  }
  entries.push({name:'苏梨',role:'闺蜜',detail:'大学睡在你上铺的姑娘，手里有你每张合同的备份。'})
  return entries
}
const action = (group,id,label,icon,detail,cost,ap,run,lock='') =>
  ({id:'love-'+id, group, label, icon, detail, cost, ap, run, lock})

export function loveActions(s) {
  const l = s.love
  const actions = []
  const date = (...args) => actions.push(action('约会',...args))
  const family = (...args) => actions.push(action('家庭',...args))
  const friends = (...args) => actions.push(action('交友',...args))
  const free = !l.spouse && !l.court
  const available = free && !l.lovers.includes('gao')
  const canJoin = s.money >= 100000 || !!s.biz?.listed
  const candidates = [l.spouse,...l.lovers,...Object.keys(l.people),'gao',...crew]
  if (s.flags.five) date('cruise','六人游艇旅行','crown','全员好感 +20，心情 +25。收藏海上合影。',50000,2,g=>{
    for (const id of crew) likes(g,id,20)
    g.flags.cruise = true
    g.mood += 25
    return '日落前，陆川按下定时快门。你和五位恋人一起登上了环游世界的游艇。'
  })
  if (l.lovers.length > 1) date('dinner','全员家庭晚餐','people','所有恋人好感 +8，心情 +6，缓解争风吃醋。',400,1,g=>{
    for (const id of g.love.lovers) likes(g,id,8)
    g.mood += 6
    return '大家终于商量好了谁做饭谁洗碗，顺便排好了下周的约会表。'
  })
  for (const id of new Set(candidates)) {
    if (!id) continue
    const p = person(s,id)
    const a = cast[id]
    const lover = l.lovers.includes(id)
    const married = l.spouse === id
    if (p?.ex || (l.spouse && !married)) continue
    if (!p) {
      if (!free || (id === 'gao' ? l.lovers.length > 0 : !available)) continue
      const add = id === 'gao' ? date : friends
      add('meet-'+id,id === 'gao'?'赴高不帅的约':`结识${a.name}`,'letter',`${a.age}岁 · ${a.job} · ${a.trait}。好感 45。`,a.cost,1,g=>{
        meet(g,id)
        g.mood += 5
        return id === 'gao' ? '高不帅捧着一束歪歪扭扭的花：「花是我扎的，喜欢你也是真的。」' : a.note
      })
      continue
    }
    if (!married && (id === 'gao' ? !lover && l.lovers.length : !available)) continue
    const gain = id === 'qiao' ? 15 : 20
    const extra = id === 'cheng' ? '，健康 +4' : id === 'shen' ? '，能力 +2' : ''
    date('date-'+id,`和${a.name}${a.date}`,'heart',`好感 ${p.affection} → ${clamp(p.affection+gain)}，心情 +8${extra}。`,a.cost,1,g=>{
      likes(g,id,gain)
      g.mood += 8
      if (id === 'cheng') g.health += 4
      if (id === 'shen') g.skill += 2
      return a.note
    })
    if (!lover && !married) {
      const poly = l.lovers.length > 0
      const lock = poly && !canJoin ? '多伴侣生活需要现金 10 万或公司上市' : p.affection < 40 ? '好感达到 40 再告白' : ''
      const fee = cast[id].support + l.lovers.reduce((sum,k)=>sum+cast[k].support,0)
      date('confess-'+id,`和${a.name}交往`,'letter',poly ? `协商开放关系，合计月支出 ¥${fee}。` : '确立恋爱关系。好感达到 70 可结婚。',0,1,g=>{
        changeLovers(g,[...g.love.lovers,id])
        likes(g,id,8)
        g.mood += 10
        return poly ? '大家都同意试一试这段开放关系，今后的共同开支由你承担。' : `${a.name}把你的名字置顶，约好了下一次约会。`
      },lock)
    }
    if (lover && l.lovers.length === 1) {
      const lock = s.age < 20 ? '年满 20 岁可以领证' : p.affection < 70 ? '约会提升好感至 70' : ''
      family('marry-'+id,`和${a.name}领证`,'rings','办一场小婚礼。婚后可育儿、管理家庭账本。',800,1,g=>marry(g,id,false),lock)
      family('pact-'+id,'签婚前协议再领证','book','婚礼加财产协议，争产时多一份证据。',2000,1,g=>marry(g,id,true),lock)
    }
    if (lover) date('break-'+id,`和${a.name}分手`,'diary','回到朋友关系，好感 −35，心情 −8。',0,1,g=>{
      changeLovers(g,g.love.lovers.filter(k=>k!==id))
      likes(g,id,-35)
      g.mood -= 8
      return `${a.name}把钥匙还给了你。往后，各自珍重。`
    })
  }
  if (l.spouse && !l.child && l.due === null && s.age<=44) {
    family('baby','迎接新生命','baby','九个月后生下苗苗。幼儿期月支出 ¥1,000。',1200,1,g=>{
      g.love.due = g.turn+9
      return '检查单上有了一个小小的圆点。你翻开台历，把预产期圈起来。'
    })
  }
  if (!l.child && l.due === null && !l.court && (!l.spouse || s.age>44)) {
    family('adopt','领养苗苗','sprout','成为妈妈，幼儿期月支出 ¥1,000。',6000,2,g=>{
      newChild(g)
      return '领养手续办好了。苗苗攥住你的手指，和你一起回家。'
    },s.age<25 ? '25 岁后开放领养剧情' : '')
  }
  if (l.child) {
    const age = childAge(s)
    family('hug',age<6?'给苗苗讲故事':age<18?'陪苗苗去公园':'和苗苗聊近况','heart','亲密 +12，心情 +8。',0,1,g=>{
      const c = g.love.child
      c.bond = clamp(c.bond+12)
      g.mood += 8
      return age<6 ? '你才念完第一页，她就趴在你肩上睡着了。' : '你们一路聊到天黑，把彼此的烦恼讲成了笑话。'
    })
    if (age<18) family('tutor',age<6?'亲子启蒙课':'陪苗苗做课题','books','学业 +10，亲密 +4。影响成年时的升学方向。',360,1,g=>{
      const c=g.love.child
      c.study = clamp(c.study+10)
      c.bond = clamp(c.bond+4)
      return '三朵废弃的玫瑰，变成了苗苗漂亮的植物标本。'
    })
  }
  if (l.spouse === 'gao' || l.court) {
    if (!l.ledger) family('ledger','查花店流水','diary','备份转账记录，争产证据 +1。',0,1,g=>{
      g.love.ledger=true
      g.love.evidence++
      return '在进货账本夹层里，你找到了写有高不帅签名的分红单。'
    })
    if (l.court && !l.witness) family('witness','找苏梨作证','people','补全出资记录，争产证据 +1。',0,1,g=>{
      g.love.witness=true
      g.love.evidence++
      return '苏梨跑了三个档案室，找回你为花店垫付租金的凭据。'
    })
  }
  if (l.spouse) family('divorce','提出离婚','diary',l.spouse==='gao'?'启动花店争产剧情，搬家清债用掉七成现金，最多 ¥18,000。':'分开生活，心情 −22，健康 −5。',0,1,g=>{
    if (g.love.spouse === 'gao') return dispute(g)
    divorce(g)
    return '签完离婚协议，你拆下玄关里那张合影，换上了自己的旅行照。'
  })
  friends('su','和苏梨散步','people','不花钱的快乐。心情 +10，健康 +2。',0,1,g=>{
    g.mood += 10
    g.health += 2
    return '苏梨拽着你沿河散步。你们说好八十岁也要一起看日落。'
  })
  return actions
}

export function loveMonth(s) {
  const l = s.love, notes = []
  if (l.due !== null && s.turn >= l.due) {
    newChild(s)
    s.health -= 6
    notes.push('女儿苗苗出生了！幼儿期每月育儿费 ¥1,000。')
  }
  if (l.child && s.turn > l.child.born && (s.turn-l.child.born)%12===0) {
    const c = l.child, age = childAge(s)
    if (age<=18) {
      c.study = clamp(c.study+(c.bond>=75?3:1))
      c.bond = clamp(c.bond-2)
    }
    if (age===6) notes.push('苗苗上小学了，每月育儿费增至 ¥1,300。')
    if (age===12) notes.push('苗苗上中学了，每月育儿费增至 ¥1,600。')
    if (age===18) notes.push('苗苗成年了，不再支付固定育儿费。')
  }
  for (const id of [...l.lovers,l.spouse].filter(Boolean)) {
    const months = s.turn-person(s,id).last
    if (months>0 && months%6===0) likes(s,id,-(l.lovers.length>1 ? 5 : 1))
  }
  // At most one partner leaves per month. Dinner and individual dates both reset the clock.
  if (l.lovers.length>1) {
    const neglected = l.lovers.find(id=>person(s,id).affection<30)
    if (neglected) {
      changeLovers(s,l.lovers.filter(id=>id!==neglected))
      s.mood -= 10
      notes.push(`${cast[neglected].name}受够了被冷落，主动退回朋友关系。`)
    }
  }
  return notes.join(' ')
}

const choice = (label,icon,run) => ({label,icon,run})
function makeEvent(id,title,text,choices,priority=true) {
  return {id:'love-'+id,title,text,choices,priority}
}
function resolveCourt(s,amount,win) {
  s.love.court = null
  s.money += amount
  if (win) s.flags.lawsuitWon=true
  s.mood += win?18:4
  return `${win?'胜诉！':'纠纷结束。'}到账 ¥${amount.toLocaleString('en-US')}。你把合同锁进抽屉，终于睡了个好觉。`
}
function allAboard(s) {
  s.love.invitation = true
  for (const id of crew) {
    meet(s,id)
    person(s,id).ex = false
    likes(s,id,25)
  }
  changeLovers(s,[...crew])
  s.mood += 20
  return '六人群聊「今天谁洗碗」成立了！每月支出 ¥14,000，记得聚餐联络感情。'
}

// A close partner's turning point is optional. The same scene can also happen after marriage.
const projects = {
  lu: ['镜头里的两个人','陆川的新展览里有五十张你的照片，却没有一张合影。他说：「拍照的人，总是缺席。」',
    '拍一张双人自拍','你拉住他，按下快门。展厅入口多了一张微微失焦的合影。',
    '替他打理肖像授权','照片被杂志选中，你拿到 ¥3,000 肖像使用费。',3000],
  xu: ['走调的钢琴','演奏厅停电，许澈坐在后台，说这也许是他最后一次巡演。雨声一阵高过一阵。',
    '合唱他写的歌','手机灯亮成了一片海。唱到第二段，他终于不抖了。',
    '改成不插电音乐会','你在一小时内找到备用场地，收下了 ¥2,500 策划费。',2500],
  cheng: ['海底来信','程野捞起一只玻璃瓶。里面有张褪了色的字条，「下次来海边，记得带上最爱的人。」',
    '一起给十年后写信','你们没有把玻璃瓶丢回海里，而是把它藏在家里的书架后。',
    '策划净海活动','旧渔网被做成手袋，活动主办方给你发来 ¥1,800 奖金。',1800],
  qiao: ['打烊前的蛋糕','乔安把配方本递给你。招牌蛋糕叫「初恋」，夹层里却还贴着上一段感情的合照。',
    '陪他写下一页','你把照片留在原处。下一页的配方里，有你最爱的玫瑰。',
    '把新品带去市集','你们设计了一款不加糖的蛋糕，你分到了 ¥1,200。',1200],
  shen: ['一本没有结尾的书','沈星的绘本画到最后一页，故事里的女孩在站台等车。他始终没决定，她要去哪里。',
    '把他也画上站台','你在空白处画了两个小人，手拉手跑向了同一班车。',
    '试着写三个结局','出版社买下了多结局的创意，你收到了 ¥2,200 稿费。',2200],
}

export function loveEvents(s) {
  const l=s.love, events=[]
  const age = childAge(s)
  if (l.court==='negotiating') events.push(makeEvent('settle','凭什么净身出户',`花店转让了八十万，高不帅只肯给你一万。苏梨递上文件袋。手里有 ${l.evidence} 份证据，还能去家庭面板补证。`,[
    choice('申请审理，继续找证据','books',g=>{
      g.love.court='filed'
      return '案件受理，下月开庭。去「家庭」查流水、找证人，两份证据可追回四十万。'
    }),
    choice('接受调解，马上拿钱','coin',g=>resolveCourt(g,10000+g.love.evidence*30000,false)),
  ]))
  if (l.court==='filed') events.push(makeEvent('hearing','最后一次开庭',`法官问你有没有出资凭据。已有 ${l.evidence} 份证据。高不帅愿意出六万，请你撤诉。`,[
    choice('提交证据，等判决','book',g=>{
      const n=g.love.evidence
      return resolveCourt(g,n>=2 ? 400000 : n===1 ? 100000 : 0,n>0)
    }),
    choice('拿六万，庭前和解','coin',g=>resolveCourt(g,60000,false)),
  ]))
  if (l.spouse==='gao' && !l.peace && (s.turn-l.wedding>=18 || (l.child && l.child.born>=l.wedding))) {
    events.push(makeEvent('betrayal','送错的玫瑰',(l.child?.born===s.turn?'苗苗出生这天，':'')+'高不帅写给情人的卡片夹在了你的花里。他还在偷偷转让夫妻花店。离婚搬家可能损失七成现金。',[
      choice('离婚，追查转让款','diary',dispute),
      choice('分账生活，给他一次机会','heart',g=>{
        g.love.peace=true
        likes(g,'gao',-35)
        g.mood-=15
        return '你收回自己的银行卡。他答应结束那段关系，重建信任还需要很久。'
      }),
      choice('请苏梨谈，和平离婚','people',g=>{
        divorce(g)
        return resolveCourt(g,g.love.contract?180000:30000,false)
      }),
    ]))
  }
  if (!l.invitation && !l.spouse && !l.court && !l.lovers.includes('gao') && !s.flags.five && (s.money>=100000 || s.biz?.listed)) {
    events.push(makeEvent('banquet','女老板的桃花运','陆川、许澈、程野、乔安和沈星都愿意与你开始一段开放关系。五位成年帅哥的生活费合计每月一万四，你怎么选？',[
      choice('养五位帅哥，我全都要','heart',allAboard),
      choice('先交朋友，慢慢约会','letter',g=>{
        g.love.invitation=true
        for (const id of crew) meet(g,id)
        return '五张名片收进了口袋。你决定亲自了解每个人，再作选择。'
      }),
      choice('今晚只跳舞，不谈情','music',g=>{
        g.love.invitation=true
        g.mood+=12
        return '你把高跟鞋拎在手里，从华尔兹一路跳到了迪斯科。'
      }),
    ]))
  }
  if (l.lovers.length>1 && !l.jealous) {
    const [first,second]=l.lovers
    const a=cast[first].name, b=cast[second].name
    events.push(makeEvent('jealous','撞车的纪念日',`${a}抢到了两张首映票，${b}却订好了烛光晚餐。两条消息同时弹出来，连时间都一样。`,[
      choice(`陪${a}看首映`,'star',g=>{
        g.love.jealous=true
        likes(g,first,15)
        likes(g,second,-20)
        return `${b}把桌上的蜡烛一根根吹灭了。下次该轮到他了。`
      }),
      choice(`陪${b}吃晚餐`,'heart',g=>{
        g.love.jealous=true
        likes(g,first,-20)
        likes(g,second,15)
        return `${a}没回你消息，一张孤零零的电影票出现在朋友圈。`
      }),
      choice('建共享日历，错开约会','diary',g=>{
        g.love.jealous=true
        for (const id of g.love.lovers) likes(g,id,5)
        g.mood-=4
        return '你熬夜搞定整整一张排班表。所有人都很满意，只有你还没睡醒。'
      }),
    ]))
  }
  if (age>=6 && age<18 && !l.child.school) {
    events.push(makeEvent('school','苗苗的兴趣班','苗苗把报名表折成小船，两面都写了心愿。一面是画画，一面是科学。你陪她先试试哪一个？',[
      choice('办一场客厅画展','diary',g=>{
        const c=g.love.child
        c.school=true
        c.path='美术社'
        c.bond=clamp(c.bond+18)
        return '客厅墙上多了一幅肖像画，画的是第一次做妈妈的你。'
      }),
      choice('在阳台搭植物实验室','sprout',g=>{
        const c=g.love.child
        c.school=true
        c.path='科学社'
        c.study=clamp(c.study+18)
        return '阳台摆满了透明玻璃瓶。苗苗每天早起，量下豆芽长了几毫米。'
      }),
    ]))
  }
  if (age>=18 && !l.child.graduated) {
    const c=l.child, scholarship = c.study>=70 ? 30000 : c.study>=45 ? 8000 : 0
    events.push(makeEvent('graduate','毕业照里的你',`苗苗成年了。学业 ${c.study}，亲密 ${c.bond}。她想${c.path==='美术社'?'报考美院':'去外地学园艺'}，也想留下陪你。你把志愿表递还给她。`,[
      choice('支持她远行','books',g=>{
        const child=g.love.child
        child.graduated=true
        child.path=child.path==='美术社'?'美院学生':'园艺专业'
        g.money+=scholarship
        g.mood+=8
        return scholarship ? `奖学金替家里省下 ¥${scholarship}！她寄来一张新学校的明信片。` : '她和你拥抱，又挥挥手，消失在远行的人群里。'
      }),
      choice('和她一起做社区项目','people',g=>{
        const child=g.love.child
        child.graduated=true
        child.path='社区策展人'
        if (child.bond>=75) {
          g.money+=20000
          return '你们配合默契。社区展览连续加场，赚了两万元。'
        }
        g.mood+=5
        return '第一场展览只有三个客人，苗苗却和你有了说不完的话。'
      }),
    ]))
  }
  if (l.spouse && person(s,l.spouse).affection<45 && !l.distance) {
    events.push(makeEvent('distance','餐桌上的两碗面','你们上一次好好说话，还是在去年的纪念日。今天他做了两碗面，把手机扣在桌上。',[
      choice('说说最近的委屈','heart',g=>{
        g.love.distance=true
        likes(g,g.love.spouse,25)
        g.mood+=8
        return '面放凉了。你们说了很多话，连天都亮了。'
      }),
      choice('决定分开','letter',g=>{
        if (g.love.spouse==='gao') return dispute(g)
        divorce(g)
        return '你把最后一口面吃完。后来你们一起办好了离婚手续。'
      }),
    ],false))
  }
  for (const id of l.spouse ? [l.spouse] : l.lovers) {
    const p = person(s,id)
    if (!projects[id] || p.project || p.affection < 85) continue
    const [title,text,personal,note,work,result,fee] = projects[id]
    events.push(makeEvent('project-'+id,title,text,[
      choice(personal,'heart',g=>{
        person(g,id).project=true
        likes(g,id,15)
        g.mood+=15
        return note
      }),
      choice(work,'case',g=>{
        person(g,id).project=true
        g.money+=fee
        g.skill+=3
        return result
      }),
    ],false))
  }
  return events
}
