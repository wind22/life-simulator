import {test} from 'node:test'
import assert from 'node:assert/strict'
import {scene, initialGame, choose} from './story.js'

test('All routes provide a valid scene and reach an ending',()=>{
  const pages = new Set()
  const endings = new Set()
  function walk(state,depth) {
    assert.ok(depth <= 20)
    const current = scene(state)
    assert.ok(current.title && current.text && current.chapter)
    assert.doesNotMatch(current.text + current.chapter,/undefined/)
    for(const key of ['health','mood','skill']) assert.ok(state[key]>=0 && state[key]<=100)
    pages.add(state.id)
    if(!current.choices.length) {
      endings.add(state.id)
      return
    }
    assert.equal(current.choices.length,3)
    current.choices.forEach((_,i)=>walk(choose(state,i),depth+1))
  }
  walk(initialGame(),0)
  assert.equal(pages.size,31)
  assert.equal(endings.size,11)
})

test('From campus to parenthood, street sweeping, entrepreneurship and travel',()=>{
  let s = initialGame()
  const jobs=[]
  for(const index of [2,0,0,0,0,0,0,0,0,0,0]){
    s = choose(s,index)
    jobs.push(s.job)
    if (s.id==='flowers') assert.match(scene(s).text,/追回了十万元/)
  }
  for (const name of ['全职妈妈','环卫工','创始人','董事长']) assert.ok(jobs.includes(name))
  assert.equal(s.contacts.filter(c=>c.role==='恋人').length,5)
  assert.equal(s.age,78)
  assert.equal(scene(s).title,'小满，大圆满')
})
