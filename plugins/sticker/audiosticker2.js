// cr: Abdul MD
// .audiosticker2 / .as2 — Audio Sticker V2: video -> stiker bersuara, ya audio + tasveer/stiker -> stiker bersuara.
// Kompresi menjaga fps (dekhein lib/audiosticker2.js). Bhejein ke saluran: .as2ch
'use strict'
const { execute } = require('../../lib/audiosticker2')

module.exports = {
  name: 'audiosticker2',
  command: ['audiosticker2', 'as2', 'stikaudio2'],
  category: 'sticker',
  emoji: '🔊',
  desc: 'Audio sticker V2 (video / audio + tasveer), fps dijaga',
  usage: 'reply video + .as2 [second] [-full|-square|-circle] [-avatar] | reply audio lalu reply tasveer/stiker + .as2',
  selfReact: true,
  run: async (ctx) => execute({ ...ctx, jid: ctx.from })
}
