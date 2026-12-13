import React from 'react'

const art = import.meta.glob('./art/*', {eager:true, import:'default'})
export const backdrop = name => art['./art/' + name + '.webp']
export function Icon({name, alt = ''}) {
  return <img className={'icon icon-' + name} draggable={false} src={art['./art/' + name + '.png']} alt={alt}/>
}

// Each layer is a separate stepped silhouette so outlines stay crisp at any size.
function corners(steps) {
  const edge = n => n === 0 ? '0px' : 'calc(var(--p) * ' + n + ')'
  const far = n => n === 0 ? '100%' : 'calc(100% - var(--p) * ' + n + ')'
  const path = []
  for (let i = 0; i < steps; i++) path.push([i,steps-i],[i+1,steps-i])
  path.push([steps,0])
  return 'polygon(' + [
    ...path.map(([x,y])=>edge(x)+' '+edge(y)),
    ...path.map(([x,y])=>far(y)+' '+edge(x)),
    ...path.map(([x,y])=>far(x)+' '+far(y)),
    ...path.map(([x,y])=>edge(y)+' '+far(x)),
  ].join(',') + ')'
}
const clips = Array.from({length:8}, (_,steps) => corners(steps))
export function Frame({type = 'plain'}) {
  const style = type === 'paper' ? ['ink','cream','rim','paper'] :
    type === 'choice' ? ['ink','shine','color'] : ['ink','color']
  const size = {paper:6,choice:4,plain:4,square:3,tab:3}[type]
  return <span aria-hidden="true" className={'frame frame-' + type}>
    {style.map((layer,i)=><span key={layer} className={layer} style={{
      clipPath:clips[Math.max(size - i, 1)], inset:'calc(var(--p) * '+ i +')'
    }}/>)}
  </span>
}

export const stats = [
  ['money','coin','财富'],['mood','heart','心情'],['health','sprout','健康'],['skill','book','能力']
]
export const menu = [['diary','人生履历'],['id','个人档案'],['people','人际关系'],['save','存档']]
export function yuan(n,short = false) {
  if(short && n>=10000000) return "¥"+(n/100000000).toFixed(2)+"亿"
  if (short && n >= 100000) return '¥'+(n/10000).toFixed(1).replace(/\.0$/, '')+'万'
  return '¥'+n.toLocaleString('en-US')
}
export function Header({state,previous,playing,onMusic,open}) {
  return <header>
    <h1><Icon name="logo" alt="人生模拟器" /></h1>
    <button className="stats" aria-label="查看个人属性" onClick={()=>open('id')}>
      <Frame/>
      {stats.map(([key,icon,label])=>{
        const change = previous && state[key]-previous[key]
        return <span key={key} className={'stat '+key}>
          <Icon name={icon}/>
          <span>{label}<strong>{key === 'money' ? yuan(state[key],true) : state[key]}</strong></span>
          {!!change && <span key={state.id} className={'delta '+(change<0?'down':'')}>{change>0?'+':''}{change.toLocaleString('en-US')}</span>}
        </span>
      })}
    </button>
    <div className="tools">
      <button className="tool" aria-label={playing?'关闭音乐':'开启音乐'} title={playing?'关闭音乐':'开启音乐'} aria-pressed={playing} onClick={onMusic}>
        <Frame type="square"/><Icon name="music"/>
      </button>
      <button className="tool" aria-label="游戏设置" title="游戏设置" onClick={()=>open('gear')}>
        <Frame type="square"/><Icon name="gear"/>
      </button>
    </div>
  </header>
}

export function Nameplate({state,open}) {
  return <button className="nameplate" onClick={()=>open('id')}>
    <Frame/>
    <span className="female" aria-label="女"/>
    <b>林小满</b><span className="job">{state.age}岁 · {state.job}</span>
  </button>
}

export function Choice({option, onSelect, index}) {
  return <button className={'choice tone-'+index} onClick={onSelect}>
    <Frame type="choice"/>
    <Icon name={option.icon}/>
    <span>{option.label}</span>
    <i aria-hidden="true"/>
  </button>
}
export function StoryCard({page,choose,bookmarked,onMark,restart,open}) {
  const end = !page.choices.length
  return <section className={'story'+(end?' ending':'')} aria-label="当前剧情">
    <Frame type="paper"/>
    <div className="chapter"><Frame type="tab"/><Icon name={end?'crown':'star'}/>{page.chapter}</div>
    <button className="bookmark" title={bookmarked?'查看书签':'保存书签'} aria-label={bookmarked?'查看书签':'保存书签'} aria-pressed={bookmarked} onClick={onMark}><Icon name="bookmark"/></button>
    <div className="copy" key={page.title} aria-live="polite">
      <h2>{page.title}</h2>
      <p>{page.text}</p>
    </div>
    <div className="options">
      {end ? <>
        <Choice index={0} option={{icon:'diary', label:'回顾我的一生'}} onSelect={()=>open('diary')}/>
        <Choice index={1} option={{icon:'star', label:'再过一次人生'}} onSelect={restart}/>
      </> : page.choices.map((option,i)=><Choice key={i} index={i} option={option} onSelect={()=>choose(i)}/>)}
    </div>
  </section>
}
export function Navigation({open}) {
  return <nav aria-label="游戏菜单">{menu.map(([name,label])=>
    <button key={name} onClick={()=>open(name)}><Icon name={name}/><span>{label}</span></button>
  )}</nav>
}
