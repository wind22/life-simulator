import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {backdrop,Header,Nameplate} from './ui'
import {Dashboard} from './Dashboard'
import LifePanels from './LifePanels'
import Classic from './Classic'
import {createLife,perform,advance,answer,finish,artwork,status} from './simulation'
import {badges} from './legacy'
import {clickSound,music} from './sound'
import './sim.css'

const prefix='xiaoman-v2.'
function load(key,fallback) {
  try {return JSON.parse(localStorage.getItem(prefix+key)) ?? fallback}
  catch {return fallback}
}
function write(key,data) {
  try {localStorage.setItem(prefix+key,JSON.stringify(data));return true}
  catch {return false}
}
function Freedom({swap}) {
  const [s,setLife]=useState(()=>load('life',null)??createLife())
  const [previous,setPrevious]=useState(null)
  const [slots,setSlots]=useState(()=>load('slots',[null,null,null,null]))
  const [collection,setCollection]=useState(()=>load('collection',{badges:[],ends:[]}))
  const [playing,setPlaying]=useState(false)
  const [sfx,setSfx]=useState(()=>load('sfx',true))
  const [motion,setMotion]=useState(()=>load('motion',!matchMedia('(prefers-reduced-motion: reduce)').matches))
  const [panel,setPanel]=useState(null)
  const [confirm,setConfirm]=useState(null)
  const [feedback,setFeedback]=useState(null)
  const [toast,notify]=useState('')
  const timer=useRef()
  const picture=artwork(s)
  const state={...s,id:s.done,job:status(s)}
  const marked=!!slots[0] && s.done===slots[0].s.done && JSON.stringify(s)===JSON.stringify(slots[0].s)

  function tell(message) {
    clearTimeout(timer.current)
    notify(message)
    timer.current=setTimeout(()=>notify(''),2600)
  }
  useEffect(()=>()=>clearTimeout(timer.current),[])
  function open(next) {
    setFeedback(null)
    setPanel(next)
    notify('')
  }
  function ask(message,action) {
    setConfirm({message,action:()=>{setConfirm(null);action()}})
  }
  function update(next,{keep=false,reset=false,message=''}={}) {
    if(next===s) return
    if(!keep) open(null)
    setPrevious(reset?null:s)
    setLife(next)
    const earned=next.awards.filter(id=>!collection.badges.includes(id))
    const newEnding=next.ending&&!collection.ends.includes(next.ending)
    if(earned.length||newEnding) {
      const all={badges:[...collection.badges,...earned],ends:newEnding?[...collection.ends,next.ending]:collection.ends}
      setCollection(all)
      write('collection',all)
    }
    if(!message&&earned.length) message='解锁成就「'+badges.find(b=>b.id===earned[0]).title+'」'+(earned.length>1?'等 '+earned.length+' 项':'')
    if(!write('life',next)) message='浏览器存储不足，进度仅在本次有效'
    if(keep) setFeedback({...next.log.at(-1),message})
    else if(message) tell(message)
  }
  function doAction(section,a) {
    const act=()=>update(perform(s,section,a.id),{keep:true})
    if(/^(job-(retire|resign)|fin-(bankruptcy|sell-home)|biz-(close|exit|finance)|love-(divorce|break-.+))$/.test(a.id))
      ask('确定要「'+a.label+'」吗？'+a.detail,act)
    else act()
  }
  function endTurn(n) {
    const next=advance(s,typeof n==='number'?n:1)
    const skipped=next.turn-s.turn
    update(next,{message:skipped>1?'已快进 '+skipped+' 个月'+(next.pending?'，遇到了新故事':''):''})
  }
  function restart() {
    ask('从 18 岁重新开始吗？自动进度会被替换，保留书签、手动存档和图鉴。',()=>update(createLife(),{reset:true}))
  }
  function store(index,remove=false) {
    const next=slots.map((slot,i)=>i!==index?slot:remove?null:{s,time:Date.now()})
    open(null)
    if(!write('slots',next)) {tell('浏览器存储不足，未能更新存档');return}
    setSlots(next)
    tell(remove?'存档已删除':index?'已保存到存档 '+index:'已添加书签，可在「存档」中读取')
  }
  function save(i) {
    if(!slots[i]) store(i)
    else ask('覆盖'+(i?'存档 '+i:'快速书签')+'里的进度吗？',()=>store(i))
  }
  function onMusic() {
    if(music(!playing)) setPlaying(!playing)
    else tell('当前浏览器不支持音频播放')
  }
  function choose(i) {update(answer(s,i))}
  useEffect(()=>{
    function shortcut(e) {
      if(!s.pending||panel||confirm||e.repeat||e.altKey||e.ctrlKey||e.metaKey||!['1','2','3'].includes(e.key)) return
      if(sfx) clickSound()
      choose(Number(e.key)-1)
    }
    window.addEventListener('keydown',shortcut)
    return ()=>window.removeEventListener('keydown',shortcut)
  })
  return <main className={'game sim '+(motion?'':'still')} onClickCapture={e=>{
    if(sfx&&e.target.closest('button')) clickSound()
  }}>
    <div className={'scenery bg-'+picture} style={{'--art':'url('+backdrop(picture)+')'}} aria-hidden="true">
      <img key={picture} draggable={false} src={backdrop(picture)} alt=""/>
      {[8,12,19,28,39,42,56,73,86,95].map((x,i)=><i key={i} style={{left:x+'%',top:(i*29%38+6)+'%',animationDelay:-.72*i+'s'}}/>)}
    </div>
    <Header {...{state,playing,onMusic,open,previous}}/>
    <Nameplate {...{state,open}}/>
    <Dashboard {...{s,open,choose,endTurn,marked,restart}} bookmark={()=>marked?open('save'):save(0)}/>
    {(panel||confirm)&&<LifePanels {...{s,panel,open,confirm,doAction,feedback,endTurn,playing,onMusic,sfx,motion,swap,restart,slots,save,collection}}
      close={()=>confirm?setConfirm(null):open(null)}
      canUndo={!!previous}
      rewind={()=>update(previous,{reset:true,message:'已撤销上一步'})}
      dress={outfit=>update({...s,outfit})}
      erase={i=>ask('确定要删除这份存档吗？',()=>store(i,true))}
      restore={saved=>ask('读取这段人生吗？当前自动进度会被替换。',()=>update(saved,{reset:true,message:'已读取存档'}))}
      finish={()=>ask('现在就为这段人生写下结局吗？可以先用书签保存进度。',()=>update(finish(s)))}
      toggleSfx={()=>{write('sfx',!sfx);setSfx(!sfx)}}
      toggleMotion={()=>{write('motion',!motion);setMotion(!motion)}}/>}
    {toast&&<div role="status" className="toast">{toast}</div>}
  </main>
}

function App() {
  const [classic,setClassic]=useState(()=>load('classic',false))
  function swap() {
    music(false)
    write('classic',!classic)
    setClassic(!classic)
  }
  return classic?<Classic swap={swap}/>:<Freedom swap={swap}/>
}
createRoot(document.getElementById('root')).render(<App/>)
