import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {initialGame,scene,choose} from './story'
import {backdrop,Header,Nameplate,StoryCard,Navigation} from './ui'
import Panels from './Panels'
import {clickSound,music} from './sound'
import './style.css'

const fresh = () => [{state:initialGame()}]
const key = 'xiaoman-v1.'
function load(name,defaultValue) {
  try {
    return JSON.parse(localStorage.getItem(key+name)) ?? defaultValue
  } catch { return defaultValue }
}
function write(name,data) {
  try { localStorage.setItem(key+name,JSON.stringify(data)); return true }
  catch { return false }
}

function App() {
  const [run,setRun] = useState(()=>load('run',fresh()))
  const [slots,setSlots] = useState(()=>load('slots',[null,null,null,null]))
  const [sfx,setSfx] = useState(()=>load('sfx',true))
  const [motion,setMotion] = useState(()=>load('motion',!window.matchMedia('(prefers-reduced-motion: reduce)').matches))
  const [playing,setPlaying] = useState(false)
  const [panel,open] = useState(null)
  const [confirm,setConfirm] = useState(null)
  const [toast,notify] = useState('')
  const timer = useRef()
  const state = run.at(-1).state
  const page = scene(state)
  const picture = state.id==='perfect'?'perfect':page.art
  const bookmarked = slots[0] && JSON.stringify(run)===JSON.stringify(slots[0].run)

  function tell(msg) {
    clearTimeout(timer.current)
    notify(msg)
    timer.current=setTimeout(()=>notify(''),2100)
  }
  function ask(message,action) {
    setConfirm({message,action:()=>{setConfirm(null);action()}})
  }
  function update(newRun,message) {
    open(null)
    setRun(newRun)
    if(!write('run',newRun)) tell('浏览器存储不可用，进度仅在本次有效')
    else if(message) tell(message)
  }
  function advance(index) {
    if (!page.choices[index]) return
    const next = choose(state,index)
    update([...run.slice(0,-1), {state,index}, {state:next}])
  }
  function restart() {
    ask('回到 20 岁重新开始吗？当前进度会被替换，已有的手动存档和书签会保留。',()=>update(fresh()))
  }
  function back(i) {
    ask('回到「'+scene(run[i].state).title+'」吗？之后的选择将被撤销。',()=>update([...run.slice(0,i),{state:run[i].state}]))
  }
  function restore(saved) {
    ask('读取这段人生吗？当前未手动存档的进度会被替换。',()=>update(saved,'已读取存档'))
  }
  function storeSlot(index,remove=false) {
    const next = slots.map((slot,i)=>i!==index?slot:remove?null:{time:Date.now(),run})
    setSlots(next)
    open(null)
    if (!write('slots',next)) tell('浏览器存储不可用，存档仅在本次有效')
    else tell(remove?'存档已删除':index?'已保存到存档 '+index:'已添加书签，可在「存档」中读取')
  }
  function save(i) {
    if (!slots[i]) storeSlot(i)
    else ask('用当前进度覆盖'+(i?'存档 '+i:'快速书签')+'吗？',()=>storeSlot(i))
  }
  function onMusic() {
    if(music(!playing)) setPlaying(!playing)
    else tell('当前浏览器不支持音频播放')
  }
  useEffect(()=>{
    function keypress(e) {
      if (panel || confirm || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return
      if (['1','2','3'].includes(e.key) && page.choices.length) {
        if (sfx) clickSound()
        advance(Number(e.key)-1)
      }
    }
    window.addEventListener('keydown',keypress)
    return ()=>window.removeEventListener('keydown',keypress)
  })
  return <main className={'game '+(motion?'':'still')} onClickCapture={e=>{
    if(sfx && e.target.closest('button')) clickSound()
  }}>
    <div className={"scenery bg-"+picture} style={{"--art":"url("+backdrop(picture)+")"}} aria-hidden="true">
      <img key={picture} draggable={false} src={backdrop(picture)} alt=""/>
      {[8,12,19,28,39,42,56,73,86,95].map((x,i)=><i key={i} style={{left:x+'%',top:(i*29%38+6)+'%',animationDelay:-.72*i+'s'}}/>)}
    </div>
    <Header {...{state,playing,onMusic,open}} previous={run.at(-2)?.state}/>
    <Nameplate {...{state,open}}/>
    <StoryCard {...{page,open,restart}} choose={advance} bookmarked={!!bookmarked} onMark={()=>bookmarked?open('save'):save(0)}/>
    <Navigation open={open}/>
    {(panel||confirm) && <Panels {...{run,panel,confirm,slots,save,restore,back,playing,onMusic,sfx,motion,restart}}
      erase={i=>ask('确定要删除这份存档吗？',()=>storeSlot(i,true))}
      toggleSfx={()=>{write('sfx',!sfx);setSfx(!sfx)}}
      toggleMotion={()=>{write('motion',!motion);setMotion(!motion)}}
      close={()=>confirm?setConfirm(null):open(null)}/>}
    {toast && <div role="status" className="toast">{toast}</div>}
  </main>
}

createRoot(document.getElementById('root')).render(<App/>)
