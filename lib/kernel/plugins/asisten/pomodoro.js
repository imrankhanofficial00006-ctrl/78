// cr: Abdul MD
// Pomodoro di chat: .pomodoro [fokus minute] [istirahat minute] — bot mengingatkan waqt fokus & istirahat khatam.
// Timer berjalan di memori bot (hilang agar bot restart). Ke liye versi visual: .pomolive
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const runs = new Map()   // chat|sender -> { timer, phase, cycle, ends, focus, brk }
const clamp = (n, lo, hi, d) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : d
const left = (r) => { const s = Math.max(0, Math.round((r.ends - Date.now()) / 1000)); return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}d` }

const spec = {
  name: 'pomodoro', alias: ['pomo', 'fokus', 'stoppomodoro'], category: 'asisten', noLimit: true, cmds: ['pomodoro'],
  desc: 'Pomodoro: .pomodoro [fokus] [istirahat] • .pomodoro status • .pomodoro stop',
  run: async ({ sock, m, args, command, prefix, reply }) => {
    const key = m.chat + '|' + m.sender, a = (args[0] || '').toLowerCase(), cur = runs.get(key)
    const stop = () => { if (cur) { clearTimeout(cur.timer); runs.delete(key) } }
    if (command === 'stoppomodoro' || ['stop', 'berhenti', 'batal'].includes(a)) { if (!cur) return reply('Nahi maujood hai pomodoro berjalan.'); stop(); return reply('Pomodoro dihentikan. Kerja bagus!') }
    if (['status', 'cek'].includes(a)) return reply(cur ? `${B('POMODORO')}\nFase: *${cur.phase}* • sesi ${cur.cycle}/4\nSisa: ${left(cur)}` : 'Tidak ada pomodoro berjalan.')
    if (cur) return reply(`Pomodoro abhi bhi berjalan (${cur.phase}, sisa ${left(cur)}).\nHentikan: ${prefix}pomodoro stop`)
    const focus = clamp(parseInt(args[0], 10), 5, 90, 25), brk = clamp(parseInt(args[1], 10), 1, 30, 5)
    const r = { phase: 'fokus', cycle: 1, focus, brk, ends: 0, timer: null }; runs.set(key, r)
    const tag = '@' + m.sender.split('@')[0], say = (t) => sock.sendMessage(m.chat, { text: t, mentions: [m.sender] }).catch(() => {})
    const go = (phase, min) => {
      r.phase = phase; r.ends = Date.now() + min * 60000
      r.timer = setTimeout(() => {
        if (phase === 'fokus') {
          if (r.cycle >= 4) { runs.delete(key); return say(`${tag} ☾ *4 sesi khatam!* Aap luar biasa. Istirahat panjang 15-30 minute ya.`) }
          say(`${tag} ⏰ Fokus khatam. *Istirahat ${r.brk} minute* — regangkan badan, minum air.`); go('istirahat', r.brk)
        } else { r.cycle++; say(`${tag} ✓ Istirahat khatam. *Sesi ${r.cycle}/4*: fokus ${r.focus} minute, shuru karein!`); go('fokus', r.focus) }
      }, min * 60000)
    }
    go('fokus', focus)
    return reply(`${B('POMODORO')} dimulai\n┣ Fokus ${focus} minute → istirahat ${brk} minute\n┣ Siklus: 4 sesi\n┗ Main akan mengingatkanmu di chat ye.\n\n_${prefix}pomodoro status • ${prefix}pomodoro stop_`)
  },
}

export default fromSpec(spec)
