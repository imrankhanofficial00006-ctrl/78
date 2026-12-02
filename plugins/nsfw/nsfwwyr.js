// cr: Abdul MD
'use strict'
const WYRS = [
  'Kya aap late-night long drive pasand karein ge ya candle-light dinner?',
  'Kya aap partner ke sath secret trip par jana chahein ge ya luxury hotel stay?',
  'Kya aap ko bold & confident partner pasand hai ya shy & mysterious?',
  'Kya aap pehle propose karna pasand karein ge ya intezar karna?'
]
module.exports = {
  name: 'nsfwwyr',
  command: ['nsfwwyr', 'spicywyr'],
  category: 'nsfw',
  emoji: '😈',
  desc: '18+ Spicy Would You Rather sawal (Roman Urdu)',
  usage: '',
  run: async ({ from, isGroup, isOwner, reply }) => {
    const nsfw = require('../../lib/nsfw.js')
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const w = WYRS[Math.floor(Math.random() * WYRS.length)]
    return reply(`╭───「 😈 *18+ WOULD YOU RATHER* 」───╮\n│ ${w}\n╰───────────────────────────────────╯`)
  }
}
