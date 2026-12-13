import {careerStart, careerActions, careerEvents, careerMonth} from './careers.js'
import {financeStart, financeActions, financeCost, financeMonth, financeValue, financeEvents} from './finance.js'
import {loveStart, loveActions, loveCost, loveEvents, loveMonth} from './love.js'
import {businessActions, businessEvents, businessMonth, estimatedProfit, businessValue} from './business.js'
import {lifeEvents} from './events.js'
import {badges, endings} from './legacy.js'

export const sections = [
  ['job','职场','case'],['study','学习','books'],['social','社交','letter'],
  ['money','理财','pig'],['company','创业','shop'],['life','生活','cup']
]
export const cash = n => (n<0?'−':'') + '¥' + Math.abs(n).toLocaleString('zh-CN')
export const month = t => (2026 + Math.floor((8+t)/12))+'年 '+((8+t)%12+1)+'月'
export const wealth = s => s.money + financeValue(s) + businessValue(s)
export const status = s => s.biz ? s.biz.name+(s.biz.listed?'董事长':'创始人') : s.career.title
export const forecast = s => s.career.salary + estimatedProfit(s) - financeCost(s) - loveCost(s) - 1000
  - (s.health<=12 ? 1200+(s.career.employed?Math.floor(s.career.salary/2):0) : 0)
export const maxAge = 80
export function createLife(seed=Math.floor(Math.random()*4294967296)) {
  return {
    seed, turn:0, age:18, ap:3, money:3000, mood:85, health:90, skill:45,
    career:careerStart(), finance:financeStart(), love:loveStart(), biz:null,
    flags:{wellness:0,travel:0}, seen:[], awards:[], log:[], pending:null,
    last:null, ending:null, outfit:'auto', wardrobe:['campus'], done:0,
    note:'新学期开始了，合租房每月要付 1,200 元。先找一份工作，还是去赴高不帅的约？'
  }
}

// Keep randomness in the save file so reloading a pending decision cannot reroll it.
function roll(s) {
  s.seed = (Math.imul(s.seed,1664525)+1013904223)>>>0
  return s.seed/4294967296
}
export const looks = [
  ['auto','随人生变化','根据年龄、家庭和职业自动换装',()=>true],
  ['campus','校园时光','十八岁时的第一件针织衫',()=>true],
  ['street','晨曦橙光','做过环卫工',s=>s.flags.sweeper],
  ['work','初入职场','获得第一份工作',s=>s.career.employed],
  ['rose','樱花之约','恋爱或结婚',s=>s.love.lovers.length||s.love.spouse],
  ['home','温柔时刻','成为妈妈',s=>s.flags.child],
  ['flower','玫瑰花房','创办满枝花店',s=>s.flags.fullBloom],
  ['boss','星光晚宴','现金达 10 万或公司上市',s=>s.money>=100000||s.biz?.listed],
  ['perfect','六人远航','完成六人游艇旅行',s=>s.flags.cruise],
  ['retire','晚霞与猫','年满 60 岁',s=>s.age>=60]
]
export function artwork(s) {
  if (['perfect','cruise'].includes(s.ending)) return 'perfect'
  if (s.outfit!=='auto') return s.outfit
  if (s.age>=60) return 'retire'
  if (s.flags.cruise && s.flags.five) return 'perfect'
  if (s.love.child && s.turn-s.love.child.born<12 && !s.flags.divorced) return 'home'
  if (s.biz?.listed || s.flags.five || s.money>=100000) return 'boss'
  if (s.biz?.type==='flowers') return 'flower'
  if (s.career.post==='cleaner') return 'street'
  if (s.love.lovers.length || s.love.spouse) return 'rose'
  return (s.age>=22||s.career.employed||s.biz)?'work':'campus'
}

function living(s) {
  const act=(id,label,icon,detail,cost,ap,run,lock)=>({id:'day-'+id,label,icon,detail,group:'日常',cost,ap,run,lock})
  return [
    act('part','奶茶店代班','cup','现金 +900 · 健康 −4 · 心情 −2',0,1,g=>{
      g.money+=900;g.health-=4;g.mood-=2
      return '你连做了三十杯芋泥奶茶。老板转来 ¥900，你决定今晚只喝白水。'
    }),
    act('rest','睡到自然醒','heart','健康 +10 · 心情 +6',0,1,g=>{
      g.health+=10;g.mood+=6
      return '醒来已是午后，窗台的薄荷正好晒到了太阳。'
    }),
    act('run','沿河夜跑','sprout','健康 +15 · 心情 +3',0,1,g=>{
      g.flags.wellness++;g.health+=15;g.mood+=3
      return '沿着河边的路灯跑到桥下。今天多跑了一公里。'
    }),
    act('help','找苏梨吃火锅','people','心情 +20 · 健康 +2',160,1,g=>{
      g.mood+=20;g.health+=2;return '苏梨捞出最后一颗丸子递给你。今晚谁都不许提工作。'
    }),
    act('trip','周末去看海','travel','心情 +30 · 健康 +10 · 能力 +2',1500,2,g=>{
      g.flags.travel++;g.mood+=30;g.health+=10;g.skill+=2
      return '你学会了辨认潮汐。返程车票夹进了第 '+g.flags.travel+' 本旅行手帐。'
    }),
    act('clinic','预约全身体检','med','健康 +40，防止下月因病停工',800,1,g=>{
      g.health+=40;return '体检报告里有了更多绿色的勾。'
    },s.health>=95?'状态很好，暂时不用体检':'')
  ]
}
export function activities(s,section) {
  const sources={
    job:()=>careerActions(s).filter(a=>a.group!=='进修'),
    study:()=>careerActions(s).filter(a=>a.group==='进修'),
    social:()=>loveActions(s),money:()=>financeActions(s),
    company:()=>businessActions(s),life:()=>living(s)
  }
  if(s.pending||s.ending) return []
  return (sources[section]?.()||[]).map(a=>({...a,lock:a.lock||
    (a.ap>s.ap?'行动力不足，下月恢复':a.cost>s.money?'还差 '+cash(a.cost-s.money):'')}))
}
function events(s) {
  return [...loveEvents(s),...businessEvents(s),...financeEvents(s),...careerEvents(s),...lifeEvents(s)]
}
export const storyNow=s=>s.pending?events(s).find(e=>e.id===s.pending):null
export const endingNow=s=>endings.find(x=>x.id===s.ending)
export function projectedEnding(s) {
  const net=wealth(s)
  return endings.find(x=>x.test(s,net))
}
const cap=n=>Math.min(100,Math.max(0,n))
function record(s,prev,label,result,settled=false) {
  s.health=cap(s.health);s.mood=cap(s.mood);s.skill=cap(s.skill)
  if(s.career.post==='cleaner') s.flags.sweeper=true
  if(s.money<0) {
    result+=' 缺口 '+cash(-s.money)+' 已转为借款。'
    s.finance.debt-=s.money
    s.money=0
  }
  const net=wealth(s)
  for(const badge of badges) {
    if(!s.awards.includes(badge.id)&&badge.test(s,net)) s.awards.push(badge.id)
  }
  for(const [id,,,test] of looks) if(id!=='auto'&&!s.wardrobe.includes(id)&&test(s)) s.wardrobe.push(id)
  const change=['money','mood','health','skill'].map(k=>s[k]-prev[k])
  const entry={turn:prev.turn,label,result,change,settled}
  const earned=s.awards.slice(prev.awards.length)
  if(earned.length) entry.earned=earned
  s.log=[...prev.log,entry]
  s.note=result
  s.done++
  return s
}
const copy = s => ({...structuredClone({...s,log:undefined}),log:s.log})
export function perform(prev,section,id) {
  const s=copy(prev)
  const a=activities(s,section).find(a=>a.id===id)
  if(!a||a.lock) return prev
  s.ap-=a.ap
  s.money-=a.cost
  return record(s,prev,a.label,a.run(s,()=>roll(s)))
}
export function answer(prev,index) {
  const s=copy(prev)
  const story=storyNow(s)
  const choice=story?.choices[index]
  if (!choice) return prev
  const result=choice.run(s,()=>roll(s))
  s.pending=null
  s.seen.push(story.id)
  return record(s,prev,story.title+' · '+choice.label,result)
}

function settle(prev,auto) {
  const s=copy(prev)
  const rnd=()=>roll(s)
  const notes=[]
  const c=s.career
  if (auto && s.health>=20 && s.ap && c.employed && c.performance<=65 && c.lastAssignment!==s.turn) {
    const task=activities(s,'job').find(a=>a.id==='job-assignment')
    if (task&&!task.lock) {
      task.run(s,rnd)
      s.ap-=task.ap
      notes.push('托管完成「'+task.label+'」。')
    }
  }
  const salary=c.salary, family=loveCost(s), home=financeCost(s)
  const sick = s.health<=12
  const medical = sick ? 1200 : 0
  const incoming=sick&&c.employed ? Math.round(salary/2) : salary
  if (sick) {
    notes.push('住院休养，医药费 ¥1,200。'+(c.employed?'本月领取半薪。':''))
    s.health+=38
  }
  s.money+=incoming-family-home-1000-medical
  const before=s.money
  const bizNote=businessMonth(s,rnd)
  const business=s.money-before
  const financial=financeMonth(s,rnd)
  const beforeCareer=s.money
  const career=careerMonth(s,rnd,incoming)
  const severance=s.money-beforeCareer
  s.turn++
  s.age=18+Math.floor(s.turn/12)
  const familyNote=loveMonth(s,rnd)
  notes.push(familyNote,career,financial,bizNote)
  s.health+=s.ap*2-(s.age>60?3:1)-(s.biz&&c.employed?2:0)
  s.mood+=s.ap-1-(s.finance.debt>0?2:0)
  s.ap=3
  s.last={turn:prev.turn,incoming,severance,home,family,business,medical,living:1000,net:s.money-prev.money}
  const balance='上月收支 '+(s.last.net>0?'+':'')+cash(s.last.net)+'。'
  const log=balance+notes.filter(Boolean).join(' ')
  record(s,prev,'月末结算',log,true)
  if(s.age===maxAge) s.ending=projectedEnding(s).id
  else {
    const pool=events(s).filter(e=>!s.seen.includes(e.id))
    const urgent=pool.find(e=>e.priority)
    if(urgent) s.pending=urgent.id
    else if(pool.length&&(s.turn===1||rnd()<(s.turn<15?.66:.25))) {
      s.pending=pool[Math.floor(rnd()*pool.length)].id
    }
    if(s.note===balance) {
      if (s.money+forecast(s)<0) s.note+='快要入不敷出了，试试在「生活」代班，或在「理财」换房。'
      else if(c.employed) s.note+='本月绩效 '+c.performance+'，任职已满 '+c.tenure+' 个月。'
      else s.note+='日历翻到了新的一页。这个月想做点什么？'
    }
  }
  return s
}
export function advance(prev,count=1) {
  let s=prev
  for(let i=0;i<count && !s.pending && !s.ending;i++) {
    const before=s
    s=settle(before,count>1)
    if (s.finance.debt>before.finance.debt || before.health<20 || s.health<20 || s.last.medical ||
        (before.career.employed&&!s.career.employed) || (before.biz&&!s.biz) ||
        s.love.lovers.length<before.love.lovers.length || (s.love.child&&!before.love.child)) break
  }
  return s
}
export function finish(prev) {
  if(prev.age<30||prev.pending||prev.ending) return prev
  const s=copy(prev)
  s.ending=projectedEnding(s).id
  return s
}
