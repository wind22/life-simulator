// Base pay, skill, education, and the assignment you can take at each post.
const sectors = {
  民生: [
    ['cleaner', '环卫工', 3600, 0, 0, '带队清扫花市', 'sprout'],
    ['barista', '咖啡师', 4400, 32, 0, '调一款季节特饮', 'heart'],
    ['florist', '花艺师', 5100, 40, 0, '布置婚宴花墙', 'sprout'],
    ['social', '社区社工', 6500, 50, 1, '走访独居老人', 'people'],
    ['concierge', '酒店管家', 8700, 62, 0, '筹备贵宾晚宴', 'case'],
  ],
  文创: [
    ['photo', '摄影助理', 4200, 30, 0, '跟拍城市日出', 'star'],
    ['illustrator', '插画师', 6800, 48, 0, '画童书跨页', 'diary'],
    ['fashion', '服装设计师', 9100, 58, 0, '打样秋季新衣', 'heart'],
    ['writer', '编剧', 12600, 70, 0, '重写最后一幕', 'book'],
    ['director', '创意总监', 23800, 85, 1, '竞标年度广告', 'crown', 12],
  ],
  商贸: [
    ['retail', '店员', 3800, 20, 0, '整理临期商品', 'case'],
    ['streamer', '带货主播', 5800, 39, 0, '做一场助农直播', 'music'],
    ['buyer', '采购员', 7700, 54, 0, '考察产地货源', 'case'],
    ['importer', '跨境买手', 12800, 68, 1, '洽谈海外代理', 'letter'],
    ['brand', '品牌经理', 18600, 77, 1, '策划新品首发', 'crown', 6],
  ],
  金融: [
    ['cashier', '出纳', 4700, 40, 0, '核对收支凭证', 'coin'],
    ['accountant', '会计', 7500, 53, 1, '完成月末结账', 'book'],
    ['advisor', '理财顾问', 10400, 64, 1, '梳理家庭账本', 'people'],
    ['auditor', '审计师', 15400, 72, 1, '查验异常流水', 'diary'],
    ['fund', '基金经理', 28500, 88, 2, '调研上市公司', 'coin', 12],
  ],
  科技: [
    ['testing', '软件测试员', 6100, 45, 0, '复现闪退问题', 'id'],
    ['ux', '交互设计师', 9700, 60, 0, '主持用户访谈', 'people'],
    ['engineer', '程序员', 14200, 68, 0, '优化结账页面', 'book'],
    ['data', '数据分析师', 16900, 72, 1, '分析客户流失', 'diary'],
    ['ai', '算法研究员', 30600, 90, 2, '复核实验结果', 'star', 6],
  ],
  教研: [
    ['gardener', '园艺员', 4300, 28, 0, '抢救老街古树', 'sprout'],
    ['presenter', '科普讲师', 7200, 55, 0, '带孩子观星', 'star'],
    ['teacher', '小学教师', 8300, 60, 1, '开设兴趣社团', 'books'],
    ['lecturer', '大学讲师', 14400, 75, 2, '辅导毕业论文', 'book'],
    ['botanist', '植物学家', 20900, 84, 2, '培育耐旱玫瑰', 'sprout'],
  ],
}
const posts = Object.entries(sectors).flatMap(([group,rows]) =>
  rows.map(([id,title,pay,skill,degree,task,icon,experience=0]) =>
    ({id,title,pay,skill,degree,task,icon,experience,group})))
const diplomas = ['在读','本科','硕士']
const grades = ['初级','骨干','主管','负责人']
const payScale = [1,1.35,1.75,2.3]
const promoteAfter = [3,9,18]
const cap = n => Math.max(0,Math.min(100,n))

export function careerStart() {
  return {title:'大学生', salary:0, employed:false, retired:false, degree:0,
    post:null, rank:0, performance:0, tenure:0, months:0, earnings:0,
    experience:{}, lastAssignment:-1, lastApplication:-1, lastStudy:-1}
}

function hire(c,p) {
  Object.assign(c,{title:p.title, post:p.id, salary:p.pay, employed:true, retired:false,
    rank:0, performance:55, tenure:0})
}
function leave(c,title,salary=0) {
  Object.assign(c,{title, salary, employed:false, retired:title==='退休', post:null,
    rank:0, performance:0, tenure:0})
}

function action(id,group,label,icon,detail,run,{cost=0,ap=1,lock}={}) {
  return {id:'job-'+id,group,label,icon,detail,cost,ap,lock:lock||undefined,run}
}

function interview(s,p) {
  const c=s.career
  const months=c.experience[p.group]||0
  const needs=[]
  if(s.skill<p.skill) needs.push('能力'+p.skill)
  if(c.degree<p.degree) needs.push(diplomas[p.degree]+'学历')
  if(months<p.experience) needs.push(p.group+'经验'+p.experience+'个月（已有'+months+'）')
  const lock=c.post===p.id ? '正在任职' : needs.length ? '需要'+needs.join('、')
    : c.lastApplication===s.turn ? '本月已面试，下月再来' : ''
  const chance=p.skill<=30 ? 100 : Math.max(35,Math.min(100,
    65+(s.skill-p.skill)*2+Math.min(20,months*2)+(c.degree-p.degree)*6-(s.mood<30?15:0)))
  let detail='月薪 ¥'+p.pay+' · '+(chance===100?'直接录用':'面试成功率 '+chance+'%')
  if(!lock && c.employed) detail+=' · 通过即换岗'
  if(!lock && c.retired) detail+=' · 返聘停发养老金'
  return action(p.id,p.group,p.title,p.icon,detail,(state,rand)=>{
    const career=state.career
    career.lastApplication=state.turn
    if(chance<100 && rand()*100>=chance) {
      state.skill=cap(state.skill+1)
      state.mood=cap(state.mood-2)
      return p.title+'面试没过。复盘后能力 +1，心情 −2。'+(career.employed?'原工作保留。':'')
    }
    hire(career,p)
    return '入职'+p.title+'，月薪 ¥'+p.pay+'。工作满 3 个月、绩效达 75 可申请晋升。'
  },{lock})
}

function training(s) {
  const c=s.career
  const next=c.degree+1
  const age=next===1?20:22
  const skill=next===1?60:78
  const list=[
    action('read','进修','图书馆自习','book','能力 +2 · 心情 −1', state=>{
      state.skill=cap(state.skill+2)
      state.mood=cap(state.mood-1)
      return '书页翻过一章，能力升至 '+state.skill+'。'
    },{lock:s.skill>=100?'能力已满':''}),
    action('training','进修','周末实训班','books','能力 +6 · 每月限一次',state=>{
      state.skill=cap(state.skill+6)
      state.career.lastStudy=state.turn
      return '独立交出实训作业，能力升至 '+state.skill+'。'
    },{cost:900,lock:s.skill>=100?'能力已满':c.lastStudy===s.turn?'本月已参加':''}),
  ]
  if(next<=2) list.push(action('degree','进修',next===1?'本科答辩':'攻读在职硕士','id',
    '满 '+age+' 岁 · 能力 '+skill+' · 解锁'+diplomas[next]+'岗位',state=>{
      state.career.degree=next
      if(state.career.title==='大学生') state.career.title='毕业生'
      state.skill=cap(state.skill+3)
      return '取得'+diplomas[next]+'学位，能力提升至 '+state.skill+'。'
    },{cost:next===1?1200:12000,ap:2,lock:s.age<age||s.skill<skill?'需满 '+age+' 岁且能力达到 '+skill:''}))
  return list
}

export function careerActions(s) {
  const c=s.career
  const p=posts.find(post=>c.post===post.id)
  const list=[]
  if(p && c.employed) {
    const bonus=Math.round(c.salary*.18)
    const assignmentLock=c.lastAssignment===s.turn?'本月已接额外任务':''
    list.push(action('assignment','在职',p.task,p.icon,
      '绩效 '+c.performance+' → '+cap(c.performance+18)+' · 能力 +1 · 健康 −2',state=>{
        state.career.performance=cap(state.career.performance+18)
        state.career.lastAssignment=state.turn
        state.skill=cap(state.skill+1)
        state.health=cap(state.health-2)
        return p.task+'完成，绩效升到 '+state.career.performance+'。'
      },{lock:assignmentLock}))
    list.push(action('overtime','在职','加班赚奖金','coin',
      '到账 ¥'+bonus+' · 绩效 +5 · 心情 −4 · 健康 −3',state=>{
        state.money+=bonus
        state.career.performance=cap(state.career.performance+5)
        state.career.lastAssignment=state.turn
        state.mood=cap(state.mood-4)
        state.health=cap(state.health-3)
        return '奖金 ¥'+bonus+' 已到账。这周的晚饭都在办公室解决了。'
      },{lock:assignmentLock}))
    if(c.rank<3) {
      const goal=75+5*c.rank
      const date=promoteAfter[c.rank]
      const pay=Math.round(p.pay*payScale[c.rank+1])
      list.push(action('promote','在职','晋升'+grades[c.rank+1],'crown',
        '任职 '+c.tenure+'/'+date+' 月 · 绩效 '+c.performance+'/'+goal+' · 新月薪 ¥'+pay,state=>{
          state.career.salary=pay
          state.career.rank++
          state.career.performance=60
          state.mood=cap(state.mood+8)
          return '升任'+p.title+'岗位的'+grades[state.career.rank]+'，月薪 ¥'+pay+'。新岗位绩效从 60 开始。'
        },{lock:c.performance<goal||c.tenure<date?'任期或绩效不足':''}))
    }
    list.push(action('resign','在职','主动离职','letter',
      grades[c.rank]+p.title+' · 即刻停薪，保留行业经验',state=>{
        leave(state.career,'待业中')
        return '交接完毕。你可以休息，也可以再找份工作。'
      },{ap:0}))
  }
  if(!c.retired && s.age>=50) {
    const pension=Math.round(1500+Math.min(12000,c.earnings/1200))
    list.push(action('retire','在职','办理退休','sprout',
      '满 55 岁可领养老金 ¥'+pension+'/月，重新就业会停发',state=>{
        leave(state.career,'退休',pension)
        return '从这个月起领取养老金 ¥'+pension+'。'
      },{ap:0,lock:s.age<55?'55 岁起可以退休':''}))
  }
  return [...list,...posts.map(p=>interview(s,p)),...training(s)]
}

// The engine deposits salary before this hook. Only severance is paid here.
export function careerMonth(s,rand,incoming=s.career.salary) {
  const c=s.career
  if(!c.employed) {
    if(c.title==='大学生' && s.age>=22) c.title='待业中'
    return ''
  }
  const p=posts.find(post=>post.id===c.post)
  if(!p) return ''
  c.tenure++
  c.months++
  c.earnings+=incoming
  c.experience[p.group]=(c.experience[p.group]||0)+1
  const old=c.performance
  c.performance=cap(old-(s.health<25||s.mood<25?8:2))
  const volatile=['商贸','科技','文创'].includes(p.group)
  if(c.tenure>=3 && (c.performance<20 || (volatile && c.performance<45 && rand()<.06))) {
    const pay=c.salary*Math.min(6,Math.ceil(c.tenure/12))
    s.money+=pay
    s.mood=cap(s.mood-10)
    leave(c,'待业中')
    return p.title+'岗位被裁撤，补偿 ¥'+pay+'。心情 −10，下月起停薪。'
  }
  if(old>=45 && c.performance<45) return '绩效低于 45，岗位有风险。接工作任务可以改善绩效。'
  if(old>=30 && c.performance<30) return '绩效警告！低于 20 会被裁员，记得接工作任务。'
  return ''
}

// Choices are free to resolve. Events are selected and scheduled by the main game.
const dilemmas = {
  cleaner:['落叶铺成的路','市民想留住秋日的梧桐叶，队长却怕雨天有人滑倒。明天这条路怎么扫？',
    '划出一段赏叶区','多值一班，雨前扫净','和街坊商量分区清扫'],
  民生:['最后一班车','暴雨夜，刚来的同事还在收尾。你要赶的末班车五分钟后发车。',
    '教她快速收尾的窍门','留下替她值夜班','和她一起向主管求援'],
  文创:['署名去哪了','你熬了三晚做的作品上了首页，署名栏里却只剩主管的名字。',
    '带草稿去争取署名','接受补偿，放弃署名','约同组伙伴联名申诉'],
  商贸:['快过期的合同','仓库里还有一批包装过时的好货。老板把清库存的难题交给了你。',
    '换个客群重新定价','周末摆摊拿提成','捐给社区换口碑'],
  金融:['对不上的尾款','赶在下班前，你发现一笔转账被重复记录。部门聚餐已经开始了。',
    '查清原因，修订流程','申请加班，逐笔核查','写好交接后去聚餐'],
  科技:['发布会前夜','新版本在老手机上打不开。发布会就在明天，主管在群里问谁能解决。',
    '带团队修复故障','接下整夜排查的活','提议延期，先保质量'],
  教研:['意外的发现','实习生的记录里出现了一个反常数据。她有些不安，问你要怎么处理。',
    '陪她重新设计实验','接下周末复测的补贴','组织全组讨论新发现'],
}

export function careerEvents(s) {
  const c=s.career
  const p=posts.find(post=>post.id===c.post)
  if(!c.employed||!p) return []
  const key=p.id==='cleaner'?'cleaner':p.group
  const [title,text,lead,extra,team]=dilemmas[key]
  const bonus=Math.round(c.salary*.3)
  return [{
    id:'job-event-'+p.id,title,text,
    choices:[
      {label:lead,icon:'star',run(state){
        state.career.performance=cap(state.career.performance+15)
        state.skill=cap(state.skill+2)
        state.health=cap(state.health-2)
        return '同事们开始信服你的判断。绩效 +15，能力 +2，健康 −2。'
      }},
      {label:extra,icon:'coin',run(state){
        state.money+=bonus
        state.health=cap(state.health-4)
        state.mood=cap(state.mood-3)
        return '收到 ¥'+bonus+'，心里却有些疲惫。健康 −4，心情 −3。'
      }},
      {label:team,icon:'people',run(state){
        state.mood=cap(state.mood+7)
        state.career.performance=cap(state.career.performance+4)
        return '有人与你并肩，心情 +7，绩效 +4。'
      }},
    ],
  }]
}
