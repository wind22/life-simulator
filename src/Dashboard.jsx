import React from 'react'
import {Frame,Icon,Choice,yuan} from './ui'
import {month,sections,forecast,storyNow,endingNow} from './simulation'

export const utilities=[['diary','人生履历'],['id','个人档案'],['trophy','成就图鉴'],['save','存档']]

export function Energy({ap}) {
  return <span className="energy" aria-label={'行动力 '+ap+' / 3'}>{[1,2,3].map(n=>
    <span key={n} className={n>ap?'spent':''}><Icon name="bolt"/></span>)}</span>
}

export function Dashboard({s,open,choose,endTurn,bookmark,marked,restart}) {
  const scene=storyNow(s), end=endingNow(s), story=scene||end
  const estimate=forecast(s)
  return <>
    <section className={'story plan '+(story?'script':'')} aria-label={story?'当前剧情':'本月安排'}>
      <Frame type="paper"/>
      <button className="chapter" aria-label="日历与快进" title="日历与快进" onClick={()=>open('calendar')}>
        <Frame type="tab"/><Icon name={end?'crown':'star'}/>{month(s.turn)}{!story&&<i className="fast" aria-hidden="true"/>}
      </button>
      {story?<button className="ap last" onClick={()=>open('budget')} title="收支明细">
        上月结余 <b className={s.last.net<0?'loss':'gain'}>{s.last.net<0?'−':'+'}{yuan(Math.abs(s.last.net),true)}</b>
      </button>:<button className="ap" onClick={()=>open('guide')} title="玩法说明">行动力<Energy ap={s.ap}/></button>}
      <button className="bookmark" title={marked?'查看书签':'保存书签'} aria-label={marked?'查看书签':'保存书签'} aria-pressed={marked} onClick={bookmark}><Icon name="bookmark"/></button>
      <div className="copy" key={s.done} aria-live="polite">
        <h2>{story?.title || '本月安排'}</h2>
        {story?<p>{story.text}</p>:<button className="note" title="查看完整履历" onClick={()=>open(s.done?'diary':'guide')}>{s.note}</button>}
      </div>
      {story?<div className="options">
        {end?<><Choice option={{icon:'diary',label:'翻开我的人生小传'}} index={0} onSelect={()=>open('memoir')}/>
          <Choice option={{icon:'trophy',label:'查看已收藏的结局'}} index={1} onSelect={()=>open('trophy')}/>
          <Choice option={{icon:'star',label:'再过一次人生'}} index={2} onSelect={restart}/></>:
          scene.choices.map((option,index)=><Choice key={option.label} {...{index,option}} onSelect={()=>choose(index)}/>)}
      </div>:<>
        <div className="activities">{sections.map(([key,label,icon],i)=>
          <button className={'choice tone-'+i} key={key} onClick={()=>open(key)}>
            <Frame type="choice"/><Icon name={icon}/>{label}<i/>
          </button>)}
        </div>
        <div className="turn">
          <button className="budget" onClick={()=>open('budget')} title="收支明细">
            <Frame/>预计结余 <b className={estimate<0?'loss':'gain'}>{estimate<0?'−':estimate>0?'+':''}{yuan(Math.abs(estimate),true)}</b>
          </button>
          <button className={'next'+(!s.ap?' ready':'')} onClick={endTurn}><Frame type="choice"/>进入下月 <i/></button>
        </div>
      </>}
    </section>
    <nav aria-label="游戏菜单">{utilities.map(([name,label])=><button key={name} onClick={()=>open(name)}>
      <Icon name={name}/><span>{label}</span>
    </button>)}</nav>
  </>
}
