// cr: Abdul MD
'use strict'
const DARES = [
  'Apne crush ya kisi khaas dost ko abhi flirty 2-line shayari bhejein!',
  'Group mein apni sab se bold crush confession likhein!',
  'Agle 5 minute tak har message ke aakhir mein 😉🔥 lagayein!',
  'Voice note mein apni sab se romantic awaz mein "I miss you" bolein!',
  'Apne phone ki aakhri flirty chat ka ek dialogue (naam chhupa kar) share karein!'
]
module.exports = {
  name: 'nsfwdare',
  command: ['nsfwdare', 'spicydare'],
  category: 'nsfw',
  emoji: '🌶️',
  desc: '18+ Spicy Dare challenge (Roman Urdu)',
  usage: '',
  run: async ({ from, isGroup, isOwner, reply }) => {
    const nsfw = require('../../lib/nsfw.js')
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const d = DARES[Math.floor(Math.random() * DARES.length)]
    return reply(`╭───「 🌶️ *18+ SPICY DARE* 」───╮\n│ ${d}\n╰────────────────────────────╯`)
  }
}
