// All balances are integer yuan. The core charges financeCost before financeMonth.
const rentals = {
  share: { name: '合租房', rent: 1200, mood: 0 },
  family: { name: '父母家', rent: 0, mood: -2 },
  studio: { name: '独立公寓', rent: 2400, mood: 2 },
}
const homes = {
  flat: { name: '老街小两居', price: 180000, fee: 200, mood: 3 },
  villa: { name: '江景花园别墅', price: 960000, fee: 900, mood: 6 },
}
const yuan = n => '¥' + n.toLocaleString('zh-CN')
const signed = n => n >= 0 ? '+' + n : String(n)
const principal = f => Math.min(f.mortgage, (homes[f.house]?.price || 0) / 150)
const mortgagePayment = f => principal(f) + Math.ceil(f.mortgage * .003)
const interest = f => Math.ceil(f.debt * .012)
const buyPrice = (f, lots) => Math.ceil(f.price * lots * 1005 / 1000)
const sellPrice = (f, lots) => Math.floor(f.price * lots * 995 / 1000)
const equity = f => Math.floor(f.homePrice * .98) - f.mortgage
const clamp = n => Math.max(0, Math.min(100, n))
const availableCredit = s => Math.max(0, Math.min(30000, 5000 + s.career.salary * 4) - s.finance.debt)
const freeze = f => f.recovery > 0 ? '信用恢复还需 ' + f.recovery + ' 个月' : ''

export function financeStart() {
  return {
    house: 'share', homePrice: 0, mortgage: 0,
    shares: 0, price: 500, change: 0, basis: 0,
    debt: 0, recovery: 0, lastLoan: -1,
  }
}

export function financeValue({finance:f}) {
  return equity(f) + sellPrice(f, f.shares) - f.debt
}

export function financeCost({finance:f}) {
  return (rentals[f.house]?.rent ?? homes[f.house].fee) + mortgagePayment(f) + interest(f)
}

export function financeSummary(s) {
  const f = s.finance
  const home = homes[f.house]
  const rental = rentals[f.house]
  const stock = f.shares ? ' · 持有' + f.shares + '手，成本' + yuan(f.basis) : ' · 空仓'
  return [
    home ? home.name + ' · 估值' + yuan(f.homePrice) + '，房贷余额' + yuan(f.mortgage)
      : rental.name + ' · 月租' + yuan(rental.rent),
    '每月住房及利息共' + yuan(financeCost(s)) + ' · 借款' + yuan(f.debt) + (f.recovery ? ' · ' + freeze(f) : ''),
    '花城科技 ' + yuan(f.price) + '/手（' + signed(f.change) + '%）' + stock,
  ]
}

function move(s, house, mortgage = 0) {
  s.finance.house = house
  s.finance.mortgage = mortgage
  s.finance.homePrice = homes[house]?.price || 0
  s.flags.homeowner = !!homes[house]
}

function sellStock(s, lots) {
  const f = s.finance
  if (!lots || lots > f.shares) return '已无可卖出的持仓。'
  const proceeds = sellPrice(f, lots)
  const cost = Math.round(f.basis * lots / f.shares)
  f.shares -= lots
  f.basis -= cost
  s.money += proceeds
  return '卖出' + lots + '手，到账' + yuan(proceeds) + '，本次' +
    (proceeds >= cost ? '赚了' : '亏了') + yuan(Math.abs(proceeds - cost)) + '。'
}

export function financeActions(s) {
  const f = s.finance
  const actions = []
  const add = (group, id, label, detail, cost, ap, lock, run, icon = 'coin') => {
    actions.push({group, id:'fin-' + id, label, detail, cost, ap, lock, run, icon})
  }
  const home = homes[f.house]
  if (!home) {
    for (const [key, room] of Object.entries(rentals)) {
      if (f.house === key) continue
      add('住房', 'move-' + key, '搬到' + room.name,
        '月租' + yuan(room.rent) + ' · 每月心情' + signed(room.mood),
        key === 'family' ? 0 : 300, 1, '', state => {
          move(state, key)
          return '搬进' + room.name + '，本月开始按新租金结算。'
        }, 'people')
    }
    for (const [key, room] of Object.entries(homes)) {
      const down = room.price / 5
      const loan = room.price - down
      const payment = mortgagePayment({house:key, mortgage:loan})
      const lock = freeze(f) || (f.debt ? '先还清借款再申请房贷' : '')
      add('住房', 'buy-' + key, '买下' + room.name,
        '总价' + yuan(room.price) + '，首付两成。首月还贷' + yuan(payment) +
        '，另付物业费' + yuan(room.fee) + '/月，心情+' + room.mood + '/月。可提前还清。',
        down, 2, lock, state => {
          move(state, key, loan)
          return '房本上写了你的名字！十年等额本金，首月还贷' + yuan(payment) + '。'
        }, 'star')
    }
  } else {
    if (f.mortgage) {
      add('住房', 'prepay', '提前结清房贷',
        '剩' + Math.ceil(f.mortgage / principal(f)) + '期，下期应还' + yuan(mortgagePayment(f)) + '。结清后只付物业费。',
        f.mortgage, 0, '', state => {
          state.finance.mortgage = 0
          return '最后一笔房贷还清了。钥匙在兜里轻了许多。'
        }, 'id')
    }
    const proceeds = equity(f)
    add('住房', 'sell-home', '卖房，搬回合租房',
      '扣除房价的2%与剩余房贷后' + (proceeds >= 0 ? '拿回' : '需补') + yuan(Math.abs(proceeds)) +
      '，月租' + yuan(rentals.share.rent) + '。',
      Math.max(0, -proceeds), 1, '', state => {
        state.money += Math.max(0, proceeds)
        move(state, 'share')
        return '签完卖房合同，合租房的室友给你留了一碗面。'
      }, 'letter')
  }
  for (const lots of [1, 10, 100]) {
    const cost = buyPrice(f, lots)
    add('投资', 'buy-stock-' + lots, '买入' + lots + '手花城科技',
      '每月股价波动，可能亏损。买卖各收0.5%手续费。', cost, 0, freeze(f), state => {
        state.finance.shares += lots
        state.finance.basis += cost
        return '成交' + lots + '手。现在共持有' + state.finance.shares + '手。'
      })
  }
  for (const lots of new Set([1, 10, f.shares])) {
    if (!lots || lots > f.shares) continue
    add('投资', 'sell-stock-' + lots, lots === f.shares ? '全部卖出' : '卖出' + lots + '手',
      '扣费后到账' + yuan(sellPrice(f, lots)) + '。', 0, 0, '', state => sellStock(state, lots), 'case')
  }
  const limit = availableCredit(s)
  for (const amount of [3000, 10000, 30000]) {
    add('借还', 'borrow-' + amount, '借入' + yuan(amount),
      '月息1.2%，本金需主动偿还。剩余额度' + yuan(limit) + '，随工资变化。',
      0, 1, freeze(f) || (s.turn === f.lastLoan ? '本月已借过款' : amount > limit ? '可借额度不足' : ''),
      state => {
        state.money += amount
        state.finance.debt += amount
        state.finance.lastLoan = state.turn
        return '借款到账，当前每月利息' + yuan(interest(state.finance)) + '。'
      }, 'case')
  }
  if (f.debt > 0) {
    for (const amount of new Set([Math.min(1000, f.debt), f.debt])) {
      add('借还', 'repay-' + amount, amount === f.debt ? '一次还清借款' : '还款' + yuan(amount),
        '每月利息从' + yuan(interest(f)) + '降到' + yuan(interest({debt:f.debt - amount})) + '。',
        amount, 0, '', state => {
          state.finance.debt -= amount
          return state.finance.debt ? '借款余额' + yuan(state.finance.debt) + '。' : '借款清零，终于可以睡个好觉。'
        }, 'book')
    }
    const lock = freeze(f) || (f.debt < 15000 ? '借款满1.5万元可申请' :
      home || f.shares || s.biz ? '先处置房产、股票和公司' : s.money > 2000 ? '现金超过2000元' : '')
    add('借还', 'bankruptcy', '申请个人破产',
      '现金归零、搬回父母家，免除借款。心情−15，三年内不能贷款、买房或买股票。',
      0, 2, lock, state => {
        state.finance.debt = 0
        state.finance.recovery = 36
        state.flags.bankrupt = true
        state.money = 0
        move(state, 'family')
        state.mood = clamp(state.mood - 15)
        return '旧账清了。妈妈在你小时候的房间里铺好了干净床单。'
      }, 'diary')
  }
  return actions
}

export function financeMonth(s, rand) {
  const f = s.finance
  const notes = []
  if (f.mortgage) {
    f.mortgage -= principal(f)
    if (!f.mortgage) notes.push('十年房贷终于还清！')
  }
  if (f.recovery && --f.recovery === 0) notes.push('信用恢复，银行重新开放授信。')
  const room = homes[f.house] || rentals[f.house]
  s.mood = clamp(s.mood + room.mood)
  if (f.homePrice) f.homePrice = Math.round(f.homePrice * (.99 + rand() * .022))
  const oldPrice = f.price
  f.price = Math.max(30, Math.round(oldPrice * (.89 + rand() * .234)))
  f.change = Math.round((f.price / oldPrice - 1) * 100)
  if (f.shares && Math.abs(f.change) >= 10) notes.push('花城科技本月' + signed(f.change) + '%。')
  return notes.join('')
}

export function financeEvents(s) {
  const f = s.finance
  const events = []
  if (f.debt >= 12000) events.push({
    id:'fin-late-bill', title:'账单压在枕头下', priority:true,
    text:'电话响个不停。苏梨给你带来两份周末兼职，妈妈也打来电话问你最近过得好不好。',
    choices:[
      {label:'熬夜赶单，抵四千债',icon:'case',run(state) {
        state.finance.debt = Math.max(0, state.finance.debt - 4000)
        state.health = clamp(state.health - 8)
        return '你熬了三个通宵，借款减少四千，健康−8。'
      }},
      {label:'做轻松的接待工作',icon:'people',run(state) {
        state.finance.debt = Math.max(0, state.finance.debt - 1200)
        state.mood = clamp(state.mood + 6)
        return '接待费抵了一千二的借款，还交到了新朋友。'
      }},
    ],
  })
  if (f.shares >= 5) events.push({
    id:'fin-rumor', title:'涨停前的电话', priority:false,
    text:'花城科技传出并购消息，群聊里全是小道消息。你盯着账户上的持仓，手指悬在卖出键上。',
    choices:[
      {label:'落袋为安，全部卖出',icon:'coin',run:state => sellStock(state, state.finance.shares)},
      {label:'继续持有，等待公告',icon:'diary',run(state, rand) {
        const stock = state.finance
        stock.change = rand() < .48 ? 22 : -20
        stock.price = Math.max(1, Math.round(stock.price * (1 + stock.change / 100)))
        return stock.change > 0 ? '收购落地，股价跳涨22%！' : '并购告吹，股价跌了20%。'
      }},
    ],
  })
  if (f.homePrice) events.push({
    id:'fin-old-house', title:'一面发霉的墙', priority:false,
    text:'梅雨天，卧室墙纸下露出一片霉斑。物业只肯赔一半，你要不要找师傅彻底修好？',
    choices:[
      {label:'自付两千，彻底翻修',icon:'case',run(state) {
        state.money -= 2000
        state.health = clamp(state.health + 6)
        return '翻修花了两千，久违地一觉睡到天亮。'
      }},
      {label:'先拿赔款，自己修补',icon:'book',run(state) {
        state.money += 1000
        state.finance.homePrice = Math.floor(state.finance.homePrice * .97)
        return '赔款到账一千，房屋估值下调3%。'
      }},
    ],
  })
  return events
}
