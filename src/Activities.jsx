import React,{useState,useEffect} from 'react'
import {Icon,yuan} from './ui'
import {Energy} from './Dashboard'
import {activities,cash,month} from './simulation'
import {businessSummary} from './business'
import {financeSummary} from './finance'
import {loveSummary} from './love'

function sectionDetails(s,section) {
  const c=s.career
  switch(section){
    case 'job':return c.employed ? [
      c.title+' · '+['初级','骨干','主管','负责人'][c.rank]+' · 月薪 '+cash(c.salary),
      '任职 '+c.tenure+' 个月 · 绩效 '+c.performance+'/100 · 低于 20 可能被裁员'
    ]:[c.retired?'退休金 '+cash(c.salary)+'/月，返聘后停发。':'每月可面试一次。入职当月发薪，工作之余也能创业。']
    case 'study':return [['尚未取得学位','本科学历','硕士学历'][c.degree]+' · 能力 '+s.skill+'/100']
    case 'company':return businessSummary(s)
    case 'money':return financeSummary(s)
    case 'social':return [s.love.court?'财产纠纷 · 已收集 '+s.love.evidence+' 份证据，在「家庭」补证。':s.love.due!==null?'预产期为 '+month(s.love.due):'在「关系」查看人物好感、家庭情况和共同开销。']
    default:return ['月底结算时，每点未用行动力恢复 2 健康和 1 心情。']
  }
}

export function Changes({delta}) {
  return <span className="changes">{delta.map((n,i)=>n!==0?<b key={i} className={n>0?'gain':'loss'}>
    <Icon name={['coin','heart','sprout','book'][i]}/>{n>0?'+':''}{n.toLocaleString('zh-CN')}
  </b>:null)}</span>
}

function People({s}) {
  return loveSummary(s).map(c=><article className="contact" key={c.name}><b>{c.name}</b><small>{c.role}</small><p>{c.detail}</p></article>)
}

export function Activities({s,panel,doAction,feedback,open,endTurn}) {
  const section=panel
  const options=activities(s,section)
  const tabs=[...new Set(options.map(a=>a.group))]
  if(section==='social') tabs.push('关系')
  const [preferred,setGroup]=useState(s.love.court?'家庭':'')
  const group=tabs.includes(preferred)?preferred:tabs[0]
  const summary=sectionDetails(s,section)
  useEffect(()=>{document.querySelector('.sim-window .panel-body')?.scrollTo(0,0)},[group,section])
  return <>
    <div className="resource-line">
      <span><Icon name="coin"/>{yuan(s.money,true)}</span>
      <span><Icon name="book"/>{s.skill}</span>
      <Energy ap={s.ap}/>
      <button className="mini pink" onClick={endTurn}>下月 ▶</button>
    </div>
    {feedback&&<div className="feedback" key={s.done} role="status">{feedback.result}{feedback.message&&<strong>{feedback.message}</strong>}<Changes delta={feedback.change}/></div>}
    {tabs.length>1 && <div className="tabs">{tabs.map(t=>
      <button key={t} aria-pressed={group===t} onClick={()=>setGroup(t)}>{t}</button>
    )}</div>}
    <div className="panel-body">
      {group==='关系'?<People s={s}/>:<>
        <div className="brief">{summary.map(line=><div key={line}>{line}</div>)}</div>
        {section==='life'&&<div className="links">
          <button className="mini" onClick={()=>open('shirt')}>换装</button>
          <button className="mini" onClick={()=>open('calendar')}>快进与结局</button>
          <button className="mini" onClick={()=>open('guide')}>玩法说明</button>
        </div>}
        {section==='money'&&<div className="links"><button className="mini" onClick={()=>open('budget')}>收支明细</button></div>}
        {options.filter(a=>a.group===group).map(a=>
          <button className="activity" key={a.id} data-action={a.id} onClick={()=>doAction(section,a)}
            aria-label={a.label} disabled={!!a.lock}>
            <Icon name={a.icon}/>
            <span><b>{a.label}</b><small>{a.detail}</small>{a.lock&&<em>{a.lock}</em>}</span>
            <span className="fee">{a.cost>0&&<b>{cash(a.cost)}</b>}
              {a.ap>0?<span><Icon name="bolt"/>×{a.ap}</span>:<small>不耗行动力</small>}
            </span>
          </button>
        )}
      </>}
    </div>
  </>
}
