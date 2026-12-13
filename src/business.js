// Orders are measured in batches. Margin is the amount left per batch after
// materials and fulfilment; overhead and salaries are paid even with no orders.
const sectors = {
  flowers: { name:'满枝', label:'再生花礼', icon:'sprout', seed:4200, skill:0, margin:5600, rent:1900, wage:3400, project:'鲜花保色' },
  studio: { name:'梨花绘', label:'插画工作室', icon:'diary', seed:6200, skill:50, margin:7000, rent:1600, wage:4400, project:'原创画集' },
  bakery: { name:'半糖', label:'社区烘焙坊', icon:'heart', seed:9800, skill:0, margin:8500, rent:3500, wage:3900, project:'招牌甜品' },
  tech: { name:'萤火', label:'软件公司', icon:'book', seed:28000, skill:70, margin:12500, rent:4600, wage:6900, project:'智能排单' },
}
const tariffs = {
  standard: {name:'常规定价', price:1, demand:1},
  discount: {name:'薄利多销', price:0.82, demand:1.45},
  premium: {name:'精品路线', price:1.32, demand:0.64},
}
const research = [3200,7800,16800,32000,60000]
const yuan = n => '¥'+n.toLocaleString('en-US')
const limit = n => Math.max(0,Math.min(100,n))
function mood(s,change) { s.mood = limit(s.mood+change) }
function press(b,n) { b.brand = limit(b.brand+n) }
function found(s,type) {
  const {name} = sectors[type]
  s.biz = {
    type,name,listed:false,staff:0,share:100,level:1,brand:12,profit:0,
    months:0,streak:0,losses:0,pricing:'standard',fund:0,raised:false,
    orders:0,rival:0,contract:0,history:[],promoted:false,
  }
  s.flags.founder = true
  if(type==='flowers') s.flags.fullBloom = true
  mood(s,6)
  return '「'+name+'」开张了！每月自动接单。先观察客流，订单够多再扩招。'
}

function forecast(s,b,market=1) {
  const t = tariffs[b.pricing]
  const sec = sectors[b.type]
  const capacity = 100*b.staff + (s.career.employed ? 65 : 100)
  const demand = Math.round((80+8*b.brand+60*(b.level-1)+(b.listed?300:0)) *
    t.demand * market * (b.rival ? .68 : 1) + (b.contract ? 180 : 0))
  const orders = Math.min(capacity,demand)
  const gross = Math.round(orders/100*(sec.margin + 1400*(b.level-1))*t.price)
  const expenses = sec.rent + sec.wage*b.staff
  return {capacity,demand,orders,gross,expenses,profit:gross-expenses}
}
function payout(b,n) {
  // Investors take their share of profit. The owner guarantees any shortfall.
  return n>0 ? Math.round(n*b.share/100) : n
}
export function businessValue(s) {
  const b = s.biz
  if(!b || b.months<3) return 0
  const average = b.history.reduce((a,n)=>a+n,0)/b.history.length
  return Math.max(0,Math.round(average*(b.listed?36:12)*b.share/100))
}

export function businessSummary(s) {
  const b = s.biz
  if (!b) return [
    s.flags.sweeper ? '芳姨帮你联系了花市，开满枝只要 ¥800。' : '兼职也能创业。做过环卫工可低价开满枝。',
    '每月自动接单，亏损由你承担。连续亏损四个月会倒闭。',
  ]
  const f = forecast(s,b)
  return [
    b.name+' · '+(b.listed?'已上市':'经营 '+b.months+' 个月')+' · 持股 '+b.share+'%',
    '员工 '+b.staff+'/12 · 研发 '+b.level+'/6 · 口碑 '+b.brand+'/100',
    tariffs[b.pricing].name+' · 预估订单 '+f.demand+' · 产能 '+f.capacity,
    '固定月支出 '+yuan(f.expenses)+' · 预计到手 '+yuan(payout(b,f.profit)),
    '上月到手 '+yuan(b.profit)+' · 股权估值 '+yuan(businessValue(s)),
    b.losses ? '已连亏 '+b.losses+' 个月，连亏 4 个月会倒闭！' : '连续盈利 '+b.streak+' 个月',
    b.fund ? '融资余额 '+yuan(b.fund)+'，优先抵扣招人、研发与推广费。' : '',
    b.rival ? '对手正在抢客，客流减少 32%，还剩 '+b.rival+' 个月。' : '',
    b.contract ? '团购合同每月加 180 单，还剩 '+b.contract+' 个月。' : '',
  ].filter(Boolean)
}

function action(id,group,label,icon,detail,cost,ap,lock,run) {
  return {id:'biz-'+id,group,label,icon,detail,cost,ap,lock:lock||'',run}
}
function startup(s) {
  return Object.entries(sectors).map(([type,sec])=>{
    const discount = type==='flowers' && s.flags.sweeper
    const solo = forecast(s,{type,staff:0,pricing:'standard',level:1,brand:12})
    return action(type,'创办',sec.name+' · '+sec.label,sec.icon,
      (discount?'花市折扣 · ':'')+'单人预计月赚 '+yuan(solo.profit)+'，月租 '+yuan(sec.rent),
      discount ? 800 : sec.seed,2, s.skill<sec.skill && '需要能力 '+sec.skill,
      state=>found(state,type))
  })
}
export function businessActions(s) {
  const b = s.biz
  if (!b) return startup(s)
  const sec = sectors[b.type]
  const list = []
  // Only the personal co-payment is exposed as the action cost. Funding is
  // ring-fenced, so a founder can't withdraw it by selling the company.
  function funded(id,group,label,icon,detail,cost,ap,lock,run) {
    const credit = Math.min(b.fund,cost)
    list.push(action(id,group,label,icon,detail+(credit?' · 融资抵 '+yuan(credit):''),cost-credit,ap,lock,
      (state,rand)=>{
        state.biz.fund-=credit
        return run(state,rand)
      }))
  }
  funded('ad','经营','投放广告','star','口碑 +8～14，每月限一次',1600,1,
    b.promoted?'本月已推广':b.brand===100?'口碑已满':'',
    (state,rand)=>{
      const bonus = Math.min(100-state.biz.brand,8+Math.floor(rand()*7))
      press(state.biz,bonus)
      state.biz.promoted=true
      return '街角广告牌亮起，口碑 +'+bonus+'。'
    })
  funded('research','经营','研发 · '+sec.project,'books','每单毛利 +¥14，基础需求 +60 单',
    research[b.level-1]??0,2,b.level>=6 && '已达最高等级',
    state=>{
      state.biz.level++
      state.skill=limit(state.skill+2)
      return '第 '+state.biz.level+' 代产品试制成功！能力 +2。'
    })
  for (const [key,t] of Object.entries(tariffs)) {
    const after = forecast(s,{...b,pricing:key})
    list.push(action('price-'+key,'经营',t.name,'coin',
      '预计需求 '+after.demand+' 单 · 到手 '+yuan(payout(b,after.profit))+'/月',
      0,1,b.pricing===key && '当前定价',state=>{
        state.biz.pricing=key
        return '新价目表已经挂出，下次结算按「'+t.name+'」接单。'
      }))
  }
  for(const i of [1,3]) {
    const after = forecast(s,{...b,staff:b.staff+i})
    funded('hire-'+i,'团队','招募 '+i+' 人','people',
      '月薪支出 +'+yuan(sec.wage*i)+' · 预计到手 '+yuan(payout(b,after.profit)),
      1200*i,i===1?1:2,b.staff+i>12 && '员工上限 12 人',
      state=>{
        state.biz.staff+=i
        return '新同事入职。每月可多接 '+i*100+' 单。'
      })
  }
  list.push(action('fire','团队','协商减员','case','产能 −100，月支出减少 '+yuan(sec.wage)+'，口碑 −3',
    sec.wage,1,!b.staff && '暂无员工',state=>{
      state.biz.staff--
      press(state.biz,-3)
      return '支付一个月的薪水作为补偿。团队重新分配了工作。'
    }))
  list.push(action('finance','资本','引入天使投资','coin',
    '让出 25% 股份，获得 ¥40,000 经营专款',0,1,
    b.raised?'已接受投资':b.listed?'已上市':b.months<3||b.brand<25?'需经营 3 个月且口碑达 25':'',
    state=>{
      const company=state.biz
      company.raised=true
      company.fund+=40000
      company.share-=25
      return '苏梨介绍的投资人签了字。四万专款可用于扩招、研发、推广。'
    }))
  list.push(action('ipo','资本','敲钟上市','crown',
    '让出 15% 股份，基础需求 +300 单，估值倍数翻至三倍',30000,2,
    b.listed?'已上市': b.staff<5 || b.brand<65 || b.level<4 || b.streak<6 ?
      '需员工 5 人、口碑 65、研发 4 级且连赚 6 个月':'',
    state=>{
      state.biz.listed=true
      state.biz.share-=15
      state.flags.listed=true
      mood(state,12)
      return '钟声响了！'+state.biz.name+'正式上市，交易大厅的屏幕上滚动着你的名字。'
    }))
  const offer=businessValue(s)
  list.push(action('exit','资本','出售全部股权','letter',
    '退出经营并结清融资，个人收款 '+yuan(offer),0,1,
    !offer && '需经营 3 个月且近期平均盈利为正',
    state=>{
      const payment=businessValue(state)
      state.money+=payment
      state.biz=null
      state.flags.bizSold=true
      return '你签了转让协议，收到 '+yuan(payment)+'。从今天起，又可以重新选一条路。'
    }))
  list.push(action('close','资本','关店止损','case','结束经营，放弃全部股权及融资余额',0,1,
    offer>0 && '有收购报价，可选择出售股权',
    state=>{
      state.biz=null
      return '关上最后一盏灯。今天起，无需再付店租和工资。'
    }))
  return list
}

export function businessMonth(s,rand) {
  const b=s.biz
  if(!b) return ''
  const market=.78+.44*rand()
  const f=forecast(s,b,market)
  b.orders=f.orders
  b.profit=payout(b,f.profit)
  b.history=[...b.history.slice(-5),f.profit]
  b.months++
  b.promoted=false
  b.streak=f.profit>0 ? b.streak+1 : 0
  b.losses=f.profit<0 ? b.losses+1 : 0
  s.money+=b.profit
  if(b.rival) b.rival--
  if(b.contract) b.contract--
  if(b.losses>=4) {
    const name=b.name
    s.biz=null
    s.flags.bizFailed=true
    mood(s,-12)
    return name+'本月亏损 '+yuan(-b.profit)+'，连亏四个月后破产清算。'
  }
  if(b.losses) return b.name+'亏损 '+yuan(-b.profit)+'，已连亏 '+b.losses+' 个月。可在经营里降价引流或缩编。'
  return b.name+'成交 '+b.orders+' 单，到手 '+yuan(b.profit)+'。'
}

function choice(label,icon,run) {
  return {label,icon,run}
}
function event(id,title,text,priority,...choices) {
  return {id:'biz-'+id,title,text,priority,choices}
}
export function businessEvents(s) {
  const b=s.biz
  if(!b) {
    if(!s.flags.sweeper || s.flags.fullBloom) return []
    return [event('petals','凌晨四点的花市',
      '一场婚礼散了，花市的玫瑰堆得比人高。芳姨递来一把剪刀。「日出前能扎多少束？」',true,
      choice('挑出好花，创办满枝','sprout',state=>state.biz?'你已经开了店。':found(state,'flowers')),
      choice('教街坊做花，收课费','book',state=>{
        state.money+=1600
        state.skill=limit(state.skill+5)
        return '芳姨带来了四十个学员。课费收入 ¥1,600，能力 +5。'
      }),
      choice('送给早班工友','heart',state=>{
        mood(state,15)
        return '芳姨把一枝粉玫瑰别在帽檐上。心情 +15。'
      }))]
  }
  const list=[]
  function pick(label,icon,run) {
    return choice(label,icon,(state,rand)=>state.biz?.type===b.type ?
      run(state,state.biz,rand) : '店铺已经转手，这件事也随之翻篇。')
  }
  if(b.type==='flowers' && b.months>=1) list.push(event('wedding','三千份婚礼花礼',
    '婚博会的订单一夜涌进来。苏梨翻遍抽屉也只找到两把剪刀。自己交货得有两名员工，或能力达到 75。',true,
    pick('请街坊帮忙，按件分红','people',(state,company)=>{
      state.money+=6000
      press(company,12)
      return '整条街的窗台都开满了花。分红后净赚 ¥6,000，口碑 +12。'
    }),
    pick('自己带队赶工','case',(state,company)=>{
      if(company.staff>=2 || state.skill>=75) {
        state.money+=22000
        press(company,8)
        return '交货前一分钟，最后一朵花系好丝带。奖金 ¥22,000，口碑 +8。'
      }
      press(company,-8)
      state.health=limit(state.health-6)
      return '熬了三个夜晚还是没赶上交货。健康 −6，口碑 −8。'
    }),
    pick('只做样品，留下配方','book',(state,company)=>{
      company.level=Math.min(6,company.level+1)
      return '这批样品成了满枝下一季的主打产品。研发升至 '+company.level+' 级。'
    })))
  if(b.type==='flowers' && s.flags.divorced && b.brand>=35) list.push(event('ex','前夫来谈收购',
    '高不帅推来一份合同，想让满枝替他的店代工。甲方签字栏里，那个熟悉的名字让你停了笔。',true,
    pick('只签半年供货合同','diary',(state,company)=>{
      company.contract+=6
      return '你把收购条款划掉了。今后半年，每月多 180 单。'
    }),
    pick('留住品牌，去做专访','star',(state,company)=>{
      press(company,18)
      mood(state,8)
      return '这一次，电视字幕写着「满枝创始人林小满」。口碑 +18，心情 +8。'
    })))
  if(b.months>=4 && !b.rival && !b.listed) list.push(event('competition','对街开了家同款店',
    '对手照着你的价目表打了七折，还招走了一位老供应商。苏梨把两张价目表并排摆在桌上。',false,
    pick('跟进降价，抢回客户','coin',(state,company)=>{
      company.pricing='discount'
      press(company,6)
      return '店里开始薄利多销，口碑 +6。可在经营里重新定价。'
    }),
    pick('保住单价，专心研发','books',(state,company)=>{
      company.rival=3
      company.level=Math.min(6,company.level+1)
      return '三个月内客流减少 32%，研发升至 '+company.level+' 级。'
    }),
    pick('与对手签联营协议','people',(state,company)=>{
      company.contract+=4
      company.share-=5
      return '用 5% 股份换到四个月的团购单，每月增加 180 单。'
    })))
  if(b.losses>=2) list.push(event('crisis','店里的最后一盏灯',
    '又一个亏损月。房东站在门口，合伙人想用订单入股。再亏下去，公司可能就保不住了。',true,
    pick('让出一成股份换订单','letter',(state,company)=>{
      company.share-=10
      company.contract+=12
      return '未来一年，每月多 180 单。还能不能转盈，要看用工成本。'
    }),
    pick('精简团队，保住现金','case',(state,company)=>{
      company.staff=Math.floor(company.staff/2)
      press(company,-5)
      return '团队缩减至 '+company.staff+' 人，口碑 −5。'
    })))
  if(b.listed) list.push(event('bell','敲钟后的第一通电话',
    '上市晚宴开始了。楼下的年轻人举着一份创业计划，和当年抱着紫色笔记本的你一样紧张。',false,
    pick('听她讲完，成为导师','book',(state,company)=>{
      state.skill=limit(state.skill+8)
      press(company,10)
      return '你们约好下周一起见客户。能力 +8，口碑 +10。'
    }),
    pick('把今晚留给自己','heart',state=>{
      mood(state,18)
      state.health=limit(state.health+6)
      return '回到租过的老房子楼下，你吃了一碗馄饨。心情 +18，健康 +6。'
    })))
  return list
}

export function estimatedProfit(s) {
  return s.biz ? payout(s.biz,forecast(s,s.biz).profit) : 0
}
