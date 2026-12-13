import React, {useEffect, useRef} from 'react'
import {Icon, Frame, stats, menu, yuan} from './ui'
import {scene} from './story'

const titles = Object.fromEntries([...menu,['gear','游戏设置'],['star','确认操作']])

function History({run,back}) {
  return <ol className="history">
    {run.map((step,i)=>{
      const page = scene(step.state)
      const latest = i === run.length - 1
      return <li key={i}>
        <div className="row">
          <b>{step.state.age}岁 · {page.title}</b>
          {latest ? <small>当前</small> : <button className="mini" onClick={()=>back(i)}>回到这里</button>}
        </div>
        <p>{latest ? page.text : page.choices[step.index].label}</p>
      </li>
    }).reverse()}
  </ol>
}
function Profile({state}) {
  return <div className="profile">
    <h3>林小满　{state.age}岁 · {state.job}</h3>
    {stats.map(([key,icon,label])=><div className="attribute" key={key}>
      <Icon name={icon}/>{label}
      {key!=='money' && <div className="meter"><div style={{width:state[key]+'%'}}/></div>}
      <b>{key==='money'?yuan(state.money):state[key]}</b>
    </div>)}
    <p>每一次选择都可能改变你的属性。创业时，能力和健康会影响你能否独自接下大单。</p>
  </div>
}
function Contacts({state}) {
  return state.contacts.map(contact=><article key={contact.name} className="contact">
    <div><b>{contact.name}</b><small>{contact.role}</small></div>
    <p>{contact.detail}</p>
  </article>)
}
function Slots({slots,save,restore,erase}) {
  return <>
    <p className="helper">进度自动保存在本机浏览器。点击剧情右上角的书签可快速存档。</p>
    {slots.map((slot,index)=>{
      const s = slot?.run.at(-1).state
      return <article className="slot" key={index}>
        <div className="row">
          <b>{index ? '存档 '+index : '快速书签'}</b>
          {slot && <small>{new Date(slot.time).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}</small>}
        </div>
        <p>{s?s.age+'岁 · '+s.job+' · '+scene(s).title:'空位'}</p>
        <div className="actions">
          {s && <button className="mini" onClick={()=>restore(slot.run)}>读取</button>}
          <button className="mini pink" onClick={()=>save(index)}>{s?'覆盖':'保存到这里'}</button>
          {s && <button className="erase" onClick={()=>erase(index)}>删除</button>}
        </div>
      </article>
    })}
  </>
}
function Switch({label,on,toggle}) {
  return <div className="row setting">{label}<button className={'mini '+(on?'pink':'')} role="switch" aria-label={label} aria-checked={on} onClick={toggle}>{on?'开启':'关闭'}</button></div>
}
function Settings({swap,onMusic,playing,sfx,toggleSfx,motion,toggleMotion,restart}) {
  return <>
    <div className="row setting">经典剧情模式<button className="mini pink" onClick={swap}>进入自由人生</button></div>
    <Switch label="背景音乐" on={playing} toggle={onMusic}/>
    <Switch label="按键音效" on={sfx} toggle={toggleSfx}/>
    <Switch label="界面动效" on={motion} toggle={toggleMotion}/>
    <div className="row setting">重新体验故事<button className="mini" onClick={restart}>重新开始</button></div>
    <p className="helper">按 1、2、3 快速选择剧情，按 Esc 返回游戏。</p>
  </>
}
export default function Panels({panel,close,confirm,run,back,slots,save,restore,erase,...settings}) {
  const ref = useRef(null)
  const kind = confirm?'star':panel
  useEffect(()=>{
    const modal = ref.current
    modal.showModal()
    return ()=>modal.close()
  },[])
  useEffect(()=>{
    ref.current.querySelector('.panel-body').scrollTop=0
    ref.current.querySelector('.close').focus()
  },[kind])
  const state = run.at(-1).state
  return <dialog ref={ref} aria-label={titles[kind]} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <div className="panel">
      <Frame type="paper"/>
      <div className="row panel-head">
        <h2><Icon name={kind}/>{titles[kind]}</h2>
        <button className="close" aria-label="关闭" onClick={close}>×</button>
      </div>
      <div className="panel-body">
        {kind==='diary' && <History run={run} back={back}/>}
        {kind==='id' && <Profile state={state}/>}
        {kind==='people' && <Contacts state={state}/>}
        {kind==='save' && <Slots {...{slots,save,restore,erase}}/>}
        {kind==='gear' && <Settings {...settings}/>}
        {confirm && <div className="confirmation">
          <p>{confirm.message}</p>
          <div className="actions"><button className="mini" onClick={close}>取消</button>
            <button className="mini pink" onClick={confirm.action}>确定</button>
          </div>
        </div>}
      </div>
    </div>
  </dialog>
}
