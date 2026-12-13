import {test} from 'node:test'
import assert from 'node:assert/strict'
import {
  createLife, activities, perform, sections, advance, answer, finish, maxAge,
  storyNow, endingNow, wealth, forecast, artwork,
} from './simulation.js'

const reload = s => JSON.parse(JSON.stringify(s))

function act(s, section, id) {
  const a = activities(s, section).find(a => a.id === id)
  assert.ok(a, 'Missing action ' + id + ' in month ' + s.turn)
  assert.ok(!a.lock, id + ' locked: ' + a.lock)
  const next = perform(s, section, id)
  assert.equal(next.ap, s.ap - a.ap)
  return next
}

// Walk the calendar without bypassing the interactive decisions.
function pass(s, count) {
  const target = s.turn + count
  while (s.turn < target) {
    const before = s.turn
    s = advance(s, target - s.turn)
    assert.ok(s.turn > before, 'Calendar failed to advance in month ' + before)
    // Don't accidentally commit to ¥14,000/month in the mortgage scenario.
    if (s.pending) s = answer(s, s.pending === 'love-banquet' ? 2 : 0)
  }
  return s
}

test('Starting budget, guaranteed jobs and unavailable actions', () => {
  const s = createLife(42)
  assert.equal(forecast(s), -2200)
  assert.equal(perform(s, 'job', 'job-ai'), s)
  assert.equal(perform(s, 'money', 'fin-buy-flat'), s)
  const employed = act(s, 'job', 'job-cleaner')
  assert.equal(employed.career.salary, 3600)
  assert.equal(employed.flags.sweeper, true)
  assert.equal(s.career.employed, false)
  assert.equal(perform(employed, 'job', 'job-retail'), employed)
  const next = advance(employed)
  assert.equal(next.last.net, forecast(employed))
  assert.equal(next.last.incoming, 3600)
  assert.equal(next.money, 4400)
  assert.equal(next.ap, 3)
})

test('Advancing multiple months stops on decisions and new debt', () => {
  const s = advance(createLife(3), 12)
  assert.equal(s.turn, 1)
  assert.ok(storyNow(s))
  assert.equal(advance(s, 12), s)
  assert.equal(perform(s, 'life', 'day-part'), s)
  assert.equal(answer(s, 999), s)
  const broke = createLife(3)
  broke.money = 100
  const debt = advance(broke, 12)
  assert.equal(debt.money, 0)
  assert.equal(debt.finance.debt, 2100)
  assert.equal(wealth(debt), -2100)
  assert.equal(forecast(debt), -2226)
  const short = answer(debt, 0)
  short.money = 0
  const another = advance(short, 12)
  assert.equal(another.turn, 2)
  assert.ok(another.finance.debt > short.finance.debt)
})

test('Stock fees, net worth and mortgage payoff over ten years', () => {
  let s = createLife(9)
  s.money = 220000
  const stock = act(s, 'money', 'fin-buy-stock-10')
  assert.equal(wealth(stock), 219950)
  assert.equal(act(stock, 'money', 'fin-sell-stock-10').money, 219950)
  s = act(s, 'job', 'job-gardener')
  s = act(s, 'money', 'fin-buy-flat')
  assert.equal(s.finance.mortgage, 144000)
  assert.equal(s.money, 184000)
  assert.equal(wealth(s), 216400)
  const first = advance(s)
  assert.equal(first.last.home, 1200 + 432 + 200)
  assert.equal(first.finance.mortgage, 142800)
  s = pass(s, 120)
  assert.equal(s.finance.mortgage, 0)
  assert.equal(advance(s).last.home, 200)
  const tenant = act(s, 'money', 'fin-sell-home')
  assert.equal(tenant.flags.homeowner, false)
  assert.equal(tenant.money, wealth(s))
})

test('Bankruptcy clears obligations but freezes lending for 36 months', () => {
  const debt = createLife(4)
  debt.money = 1500
  debt.finance.debt = 16000
  let s = act(debt, 'money', 'fin-bankruptcy')
  assert.equal(wealth(s), 0)
  assert.equal(forecast(s), -1000)
  s = pass(act(s, 'job', 'job-gardener'), 35)
  assert.equal(perform(s, 'money', 'fin-borrow-3000'), s)
  assert.equal(perform(s, 'money', 'fin-buy-stock-1'), s)
  s = pass(s, 1)
  assert.ok(s.awards.includes('recover'))
  const borrowed = act(s, 'money', 'fin-borrow-3000')
  assert.equal(wealth(borrowed), wealth(s))
  assert.equal(forecast(borrowed), forecast(s) - 36)
  assert.equal(act(borrowed, 'money', 'fin-repay-3000').money, s.money)
})

test('A pending decision and the next roll survive a JSON save without mutating the original', () => {
  const s = advance(createLife(37), 6)
  const snapshot = reload(s)
  assert.equal(storyNow(s).title, storyNow(snapshot).title)
  const replay = state => advance(act(answer(state, 0), 'job', 'job-testing'), 3)
  assert.deepEqual(replay(s), replay(reload(snapshot)))
  assert.deepEqual(s, snapshot)
})

test('Work, start a family, win a property dispute, found 满枝 and sail with five partners', () => {
  let s = pass(act(createLife(8), 'job', 'job-gardener'), 24)
  assert.equal(s.age, 20)
  for (const id of ['meet-gao', 'date-gao', 'confess-gao']) s = act(s, 'social', 'love-' + id)
  s = pass(s, 1)
  s = act(s, 'social', 'love-pact-gao')
  s = act(s, 'social', 'love-baby')
  s = act(s, 'social', 'love-ledger')
  s = pass(s, 8)
  assert.equal(s.love.child, null)
  s = advance(s, 12)
  assert.equal(s.turn, 34)
  assert.equal(s.love.child.born, s.turn)
  assert.equal(s.pending, 'love-betrayal')
  s = answer(s, 0)
  assert.ok(s.flags.divorced)
  s = act(s, 'job', 'job-cleaner')
  s = act(s, 'social', 'love-witness')
  s = advance(s)
  assert.equal(s.pending, 'love-settle')
  assert.equal(s.last.family, 1000)
  s = act(answer(s, 0), 'company', 'biz-flowers')
  assert.ok(s.flags.fullBloom)
  const hearing = advance(s)
  assert.equal(hearing.pending, 'love-hearing')
  assert.equal(hearing.money + 60000, answer(hearing, 1).money)
  s = answer(hearing, 0)
  assert.equal(s.money, hearing.money + 400000)
  assert.ok(s.flags.lawsuitWon)
  s = advance(s)
  assert.equal(s.pending, 'love-banquet')
  s = answer(s, 0)
  assert.equal(s.love.lovers.length, 5)
  s = act(s, 'social', 'love-cruise')
  assert.equal(artwork(s), 'perfect')
  s = advance(s)
  assert.equal(s.last.family, 15000)
  assert.equal(s.pending, 'love-jealous')
  s = answer(s, 2)
  assert.ok(s.flags.cruise && s.flags.five)
  assert.ok(s.awards.includes('wish') && s.awards.includes('trial'))
  assert.equal(finish(s), s)
  const overspent = pass(s, 144 - s.turn)
  assert.ok(wealth(overspent) < 0)
  assert.equal(finish(overspent).ending, 'debt')
  for (let i = 0; i < 4; i++) {
    s = act(s, 'company', 'biz-research')
    s = act(s, 'company', 'biz-ad')
    s = pass(s, 1)
  }
  s = act(s, 'company', 'biz-hire-3')
  s = pass(s, 144 - s.turn)
  assert.ok(wealth(s) > 0)
  assert.equal(s.age, 30)
  assert.equal(finish(s).ending, 'perfect')
  assert.equal(artwork(finish(s)), 'perfect')
})

test('Sweeper can use the flower-market opportunity and finish as a founder', () => {
  let s = advance(act(createLife(19), 'job', 'job-cleaner'), 6)
  assert.equal(s.pending, 'biz-petals')
  s = answer(s, 0)
  assert.equal(s.biz.type, 'flowers')
  assert.ok(s.awards.includes('petals'))
  s = advance(s)
  assert.equal(s.pending, 'biz-wedding')
  s = answer(s, 0)
  s = pass(s, 144 - s.turn)
  assert.ok(s.biz.streak >= 6)
  assert.equal(finish(s).ending, 'bloom')
})

test('Seeded random play stays within bounds and reaches an immutable ending', () => {
  for (const seed of [1, 173, 912]) {
    let s = createLife(seed)
    let cursor = seed
    const pick = list => list[(cursor = (cursor * 16807) % 2147483647) % list.length]
    for (let i = 0; !s.ending && i < 1500; i++) {
      if (s.pending) {
        const event = storyNow(s)
        assert.equal(event.id, s.pending)
        assert.ok(!s.seen.includes(s.pending))
        s = answer(s, pick(event.choices.map((_, j) => j)))
      } else {
        const [section] = pick(sections)
        const options = activities(s, section)
        assert.equal(new Set(options.map(x => x.id)).size, options.length)
        const available = options.filter(x => !x.lock)
        if (available.length) s = act(s, section, pick(available).id)
        s = advance(s, pick([1, 3, 12]))
      }
      for (const n of [s.health, s.mood, s.skill]) assert.ok(n >= 0 && n <= 100)
      for (const n of [s.money, s.finance.debt, s.finance.mortgage]) assert.ok(Number.isSafeInteger(n) && n >= 0)
      assert.ok(Number.isFinite(wealth(s)) && Number.isFinite(forecast(s)))
      assert.ok(s.ap >= 0 && s.ap <= 3)
      assert.equal(s.age, 18 + Math.floor(s.turn / 12))
      assert.equal(!!s.flags.five, s.love.lovers.length === 5)
      assert.ok(!s.love.spouse || !s.love.lovers.length)
    }
    assert.equal(s.age, maxAge)
    assert.equal(endingNow(s).id, s.ending)
    assert.equal(advance(s), s)
    assert.equal(perform(s, 'life', 'day-rest'), s)
    assert.equal(new Set(s.awards).size, s.awards.length)
  }
})

test('Fast-forward avoids overwork when unwell and pauses for recovery', () => {
  const tired = act(createLife(7), 'job', 'job-cleaner')
  tired.health = 14
  const rested = advance(tired, 12)
  assert.equal(rested.last.medical, 0)
  assert.equal(rested.last.net, forecast(tired))
  assert.equal(rested.turn, 1)
  const sick = answer(rested, 1)
  sick.health = 12
  const recovered = advance(sick, 12)
  assert.equal(recovered.turn, sick.turn + 1)
  assert.equal(recovered.last.medical, 1200)
  assert.equal(recovered.last.incoming, 1800)
  assert.equal(recovered.last.net, forecast(sick))
})
