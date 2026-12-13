// Soft, short synth notes are scheduled only after an explicit user gesture.
let context
let loop
let position = 0
let bus
function start() {
  if (!window.AudioContext) return false
  if (!context) {
    context = new AudioContext()
    bus = context.createGain()
    bus.connect(context.destination)
  }
  if (context.state === 'suspended') context.resume().catch(() => {})
  return true
}
function chime(midi, duration, level, wait = 0, output = bus) {
  const t = context.currentTime + wait
  const osc = context.createOscillator()
  const gain = context.createGain()
  osc.type = 'triangle'
  osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12)
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(level, t + .023)
  gain.gain.exponentialRampToValueAtTime(.0001, t + duration)
  osc.connect(gain).connect(output)
  osc.start(t)
  osc.stop(t + duration)
}
export function clickSound() {
  if (start()) {
    chime(76, .14, .065, 0, context.destination)
    chime(83, .2, .04, .07, context.destination)
  }
}
const tune = [76,79,83,81,79,76,74,71, 72,76,79,83,84,83,79,76,
  74,78,81,83,86,83,81,76, 79,76,74,71,74,76,79,0]
function playBar() {
  if (document.hidden) return
  const chord = [[48,55],[45,52],[50,57],[43,50]][position >> 3]
  if (position % 4 === 0) {
    chime(chord[0], 2.8, .055)
    chime(chord[1], 2.4, .04, .12)
  }
  if (tune[position]) chime(tune[position], 1.4, .047)
  position = (position + 1) % tune.length
}
export function music(on) {
  if (!start()) return false
  clearInterval(loop)
  bus.gain.setTargetAtTime(on ? 1 : 0, context.currentTime, .04)
  if (on) {
    playBar()
    loop = setInterval(playBar, 385)
  }
  return true
}
