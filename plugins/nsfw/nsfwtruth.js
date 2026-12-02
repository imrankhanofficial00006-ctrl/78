// cr: Abdul MD
'use strict'
const QS = [
  'Aap ki sab se wild fantasy kya hai jo aap ne abhi tak kisi ko nahi batayi?',
  'Kya aap ne kabhi kisi ko late-night spicy text bheja hai aur baad mein delete kiya?',
  'Aap ko partner mein sab se zyada kya cheez attract karti hai?',
  'Aap ka sab se romantic ya bold experience kaunsa raha hai?',
  'Agar aap ko kisi ek shakhs ke sath ek raat guzarne ka mauqa mile to wo kaun hoga?',
  'Kya aap ne kabhi kisi crush ke baare mein raat ko sochte hue neend khoyi hai?'
]
module.exports = {
  name: 'nsfwtruth',
  command: ['nsfwtruth', 'spicytruth'],
  category: 'nsfw',
  emoji: '🔥',
  desc: '18+ Spicy Truth sawal (Roman Urdu)',
  usage: '',
  run: async ({ from, isGroup, isOwner, reply }) => {
    const nsfw = require('../../lib/nsfw.js')
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const q = QS[Math.floor(Math.random() * QS.length)]
    return reply(`╭───「 🔥 *18+ SPICY TRUTH* 」───╮\n│ ${q}\n╰────────────────────────────╯`)
  }
}
