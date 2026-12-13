import React,{useEffect,useRef,useState} from 'react'
import {Icon,Frame,stats} from './ui'
import {Activities,Changes} from './Activities'
import {utilities} from './Dashboard'
import {cash,sections,looks,forecast,month,status,wealth,endingNow,artwork,projectedEnding} from './simulation'
import {financeCost} from './finance'
import {businessValue,estimatedProfit} from './business'
import {loveCost,loveSummary} from './love'
import {badges,endings} from './legacy'
import {backdrop} from './ui'

const titles=Object.fromEntries([...utilities,...sections.map(([id,title])=>[id,title]),
  ['memoir','人生小传'],['guide','玩法说明'],['gear','游戏设置'],['calendar','日历与快进'],['shirt','我的衣橱'],['budget','收支明细'],['star','确认操作']])
const iconFor={memoir:'diary',guide:'book',budget:'coin',...Object.fromEntries(sections.map(([id,,icon])=>[id,icon]))}
function Balance({s}) {
  const prior=s.last
  const rows=[['工资 / 养老金',s.health<=12&&s.career.employed?Math.round(s.career.salary/2):s.career.salary,'incoming',1],
    ...(prior?.severance?[['裁员补偿',0,'severance',1]]:[]),
    ['企业分红或亏损',estimatedProfit(s),'business',1],['住房与利息',-financeCost(s),'home',-1],
    ['基本生活费',-1000,'living',-1],['家庭开支',-loveCost(s),'family',-1],
    ['住院费用',s.health<=12?-1200:0,'medical',-1],
    ['结余',forecast(s),'net',1]]
  return <>
    <div className="ledger">
      <b>月末结算</b><b>上月实际</b><b>本月预计</b>
      {rows.map(([label,amount,key,sign])=><React.Fragment key={key}>
        <span>{label}</span><span>{prior?cash(prior[key]*sign):'—'}</span>
        <b className={amount<0?'loss':amount>0?'gain':''}>{cash(amount)}</b>
      </React.Fragment>)}
    </div>
    <p className="helper">只计算月末自动结算的收支，行动和剧情的款项即时到账。业绩波动和裁员补偿会改变实际结余。现金不足时，缺口转为借款。</p>
    <div className="setting row">可用现金 <b>{cash(s.money)}</b></div>
    <div className="setting row">借款及房贷 <b>{cash(s.finance.debt+s.finance.mortgage)}</b></div>
    <div className="setting row">企业股权估值 <b>{cash(businessValue(s))}</b></div>
    <div className="setting row">总净资产 <b>{cash(wealth(s))}</b></div>
  </>
}

function Timeline({s,rewind,canUndo}) {
  const [limit,more]=useState(30)
  return <>
    <div className="row setting"><b>共 {s.log.length} 条记录</b>
      {canUndo&&<button className="mini" onClick={rewind}>撤销上一步</button>}</div>
    {!s.done&&<p>九月，林小满带着三千元和一本空白日记来到花城。试试在「职场」找份工作吧。</p>}
    <ol className="history">{s.log.slice(-limit).reverse().map((item,i)=><li key={s.log.length-i}>
      <small>{month(item.turn)} · {18+Math.floor(item.turn/12)}岁</small>
      <h4>{item.label}</h4>
      <p>{item.result}</p><Changes delta={item.change}/>
    </li>)}</ol>
    {s.log.length>limit&&<button className="mini" onClick={()=>more(limit+50)}>再看 50 条</button>}
  </>
}
function Album({collection,s}) {
  const [end,setEnd]=useState(!!s.ending)
  const list=end?endings:badges
  const earned=end?collection.ends:collection.badges
  return <>
    <div className="tabs">
      <button aria-pressed={!end} onClick={()=>setEnd(false)}>成就 {collection.badges.length}/{badges.length}</button>
      <button aria-pressed={end} onClick={()=>setEnd(true)}>结局 {collection.ends.length}/{endings.length}</button>
    </div>
    <p className="helper">{end?'30 岁起可在日历中提前结局，满足多个条件时优先匹配靠前的结局。':'图鉴跨周目保留。完成行动、经历故事和月末结算都能解锁成就。'}</p>
    {list.map(x=>{
      const hit=earned.includes(x.id)
      return <article key={x.id} className={'badge'+(hit?'':' locked')}>
        <Icon name={x.icon}/><div><b>{end&&!hit?'未解锁的结局':x.title}</b><p>{hit&&end?x.text:x.hint}</p></div>
        {hit&&<Icon name="star"/>}
      </article>
    })}
  </>
}
function Memoir({s,open}) {
  const ending=endingNow(s)
  const moments=s.log.flatMap(record=>(record.earned||[]).map(id=>({
    turn:record.turn+(record.settled?1:0),badge:badges.find(b=>b.id===id)
  })))
  let amount=3000,peak=amount
  for(const item of s.log) {
    amount+=item.change[0]
    peak=Math.max(peak,amount)
  }
  return <div className="memoir">
    <div className="cover"><img alt="" src={backdrop(artwork(s))}/>
      <div><small>林小满 · 18 — {s.age} 岁</small><h3>{ending?.title||'未完待续'}</h3>
        <p>{ending?.text||'从三千元生活费开始，我在花城度过了 '+s.turn+' 个月。'}</p></div>
    </div>
    <div className="highlights">
      {[['现金峰值',cash(peak)],['净资产',cash(wealth(s))],['工作时长',s.career.months+' 个月'],['领过的工资',cash(s.career.earnings)],['故事选择',s.seen.length+' 次'],['成就',s.awards.length+' 项']].map(([k,v])=>
        <div key={k}><small>{k}</small><b>{v}</b></div>)}
    </div>
    <div className="row setting">人生足迹<button className="mini" onClick={()=>open('diary')}>完整履历</button></div>
    <article className="badge"><Icon name="books"/><div><b>18 岁 · 花城九月</b><p>我带着三千元和一本空白日记，住进了第一间合租房。</p></div></article>
    {moments.map(({turn,badge})=><article className="badge" key={badge.id}>
      <Icon name={badge.icon}/><div><b>{18+Math.floor(turn/12)} 岁 · {badge.title}</b><p>{badge.hint}</p></div></article>)}
  </div>
}

function Profile({s,open}) {
  return <div className="profile">
    <h3>林小满 · {s.age}岁 · {status(s)}</h3>
    <p>{s.career.title} · {s.career.months} 个月工龄 · {s.awards.length} 项成就</p>
    {stats.map(([key,icon,label])=><div className="attribute" key={key}>
      <Icon name={icon}/>{label}
      {key!=='money'&&<div className="meter"><div style={{width:s[key]+'%'}}/></div>}
      <b>{key==='money'?cash(s.money):s[key]}</b>
    </div>)}
    <div className="links">
      <button className="mini pink" onClick={()=>open('memoir')}>人生小传</button>
      <button className="mini" onClick={()=>open('shirt')}>衣橱换装</button>
      <button className="mini" onClick={()=>open('budget')}>收支明细</button>
      <button className="mini" onClick={()=>open('calendar')}>日历与快进</button>
    </div>
    <h3>人际关系</h3>
    {loveSummary(s).map(c=><article className="contact" key={c.name}><b>{c.name}</b><small>{c.role}</small><p>{c.detail}</p></article>)}
  </div>
}
function Wardrobe({s,dress}) {
  return <div className="closet">{looks.map(([id,title,hint])=>{
    const locked=id!=='auto'&&!s.wardrobe.includes(id)
    return <button className="look" key={id} disabled={locked} aria-pressed={s.outfit===id} onClick={()=>dress(id)}>
      {id==='auto'?<Icon name="shirt"/>:<img className="portrait" alt="" src={backdrop(id)}/>}
      <b>{title}</b><small>{locked?hint:s.outfit===id?'使用中':'换上'}</small>
    </button>
  })}</div>
}
function Calendar({s,endTurn,finish}) {
  return <>
    <h3>{month(s.turn)} · {s.age}岁</h3>
    <p>每月有 3 点行动力，进入下月时补满。未用的行动力自动用于休息。点击主界面日期可以随时回到这里。</p>
    {s.ending?<p>这段人生已定格在「{endingNow(s).title}」。</p>:s.pending?<p>先做出眼前的剧情选择，再继续推进时间。</p>:<>
      <div className="links">{[1,3,12,60].map(n=>
        <button className="mini" key={n} onClick={()=>endTurn(n)}>{n<12?n+' 个月':n/12+' 年'}</button>)}</div>
      <p>快进时自动维护工作绩效。遇到剧情、裁员、生育、企业倒闭、恋人离开、借款增加或健康低于 20 时会停下。</p>
      {s.age>=30&&<p>当前净资产 {cash(wealth(s))}，预计结局「{projectedEnding(s).title}」。</p>}
      <div className="setting row">为人生写下结局<button className="mini pink" onClick={finish} disabled={s.age<30}>提前结局</button></div>
      <p className="helper">30 岁起可提前结局，80 岁自动结局。净资产为负时，会优先进入债务结局。</p>
    </>}
  </>
}
function Saves({slots,save,erase,restore}) {
  return <>
    <p>进度自动存于此浏览器。手动存档和书签独立保留，重开时不会清除。</p>
    {slots.map((slot,i)=><article className="slot" key={i}>
      <div className="row"><b>{i?'存档 '+i:'快速书签'}</b><small>{slot&&new Date(slot.time).toLocaleString('zh-CN')}</small></div>
      <p>{slot?month(slot.s.turn)+' · '+slot.s.age+'岁 · '+status(slot.s)+' · '+cash(slot.s.money):'空位'}</p>
      <div className="actions">
        {slot&&<button className="mini" onClick={()=>restore(slot.s)}>读取</button>}
        <button className="mini pink" onClick={()=>save(i)}>{slot?'覆盖':'保存到这里'}</button>
        {slot&&<button className="erase" onClick={()=>erase(i)}>删除</button>}
      </div>
    </article>)}
  </>
}
function Settings({playing,onMusic,sfx,toggleSfx,motion,toggleMotion,open,restart,swap}) {
  return <>
    {[[playing,'背景音乐',onMusic],[sfx,'按键音效',toggleSfx],[motion,'界面动效',toggleMotion]].map(([on,label,toggle])=>
      <div key={label} className="setting row">{label}<button className={'mini '+(on?'pink':'')} role="switch" aria-label={label} aria-checked={on} onClick={toggle}>{on?'开启':'关闭'}</button></div>)}
    <div className="row setting">自由人生<button className="mini" onClick={()=>open('guide')}>玩法说明</button></div>
    <div className="row setting">从 18 岁重新开始<button className="mini" onClick={restart}>新人生</button></div>
    <div className="row setting">原版三选一故事<button className="mini pink" onClick={swap}>经典模式</button></div>
    <p className="helper">两个模式的存档各自独立。可从经典模式的设置中切回自由人生。</p>
  </>
}
function Guide() {
  return <>
    <h3>每个月，给自己三次机会</h3>
    <p>从 18 岁到 80 岁，点击六种安排查看具体行动。闪电代表本月可用的行动力。行动后可以继续安排，关掉窗口再做别的事。</p>
    <h3>别忘了月底要交房租</h3>
    <p>工作会自动发薪，日常任务能提高绩效。临时缺钱可以去「生活」代班。点击预计结余看账单，借款会产生利息，健康降到 12 或以下需要住院。</p>
    <h3>想体验逆袭的故事？</h3>
    <p>从「社交」赴高不帅的约。20 岁后在家庭里领证，别忘了留好花店账本。做过环卫工的人能发现花市里的另一门生意。</p>
    <p>攒够十万元现金或让公司上市，单身的你可能收到一场特别的邀约。</p>
    <h3>把时间交给日历</h3>
    <p>点击日期快进，点击头像旁的名字换装。履历可撤销上一步，书签能保留关键选择。事件中可以按数字键 1、2、3 作答，Esc 关闭窗口。</p>
  </>
}
const pages={memoir:Memoir,diary:Timeline,id:Profile,gear:Settings,calendar:Calendar,guide:Guide,save:Saves,budget:Balance,shirt:Wardrobe,trophy:Album}
export default function LifePanels(props) {
  const {panel,close,confirm}=props
  const ref=useRef()
  const kind=confirm?'star':panel
  const Content=pages[kind]
  useEffect(()=>{
    const dialog=ref.current
    dialog.showModal()
    return ()=>dialog.close()
  },[])
  useEffect(()=>{
    ref.current.querySelector('.close').focus()
    ref.current.querySelector('.panel-body')?.scrollTo(0,0)
  },[kind])
  return <dialog ref={ref} className="sim-window" aria-label={titles[kind]}
    onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget) close()}}>
    <div className="panel">
      <Frame type="paper"/>
      <div className="row panel-head">
        <h2><Icon name={iconFor[kind]||kind}/>{titles[kind]}</h2>
        <button className="close" aria-label="关闭" onClick={close}>×</button>
      </div>
      {confirm?<div className="confirmation"><p>{confirm.message}</p>
        <div className="actions"><button className="mini" onClick={close}>取消</button>
          <button className="mini pink" onClick={confirm.action}>确定</button></div></div>:
        Content?<div className="panel-body" key={kind}><Content {...props}/></div>:<Activities {...props} key={panel}/>}
    </div>
  </dialog>
}
