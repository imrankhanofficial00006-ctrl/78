// cr: Abdul MD
// Owner Premium Management (.addprem / .delprem / .listprem)
'use strict'
const premx = require('../../lib/premx.js')

module.exports = {
  name: 'premmanage',
  command: ['addprem', 'delprem', 'listprem'],
  category: 'owner',
  emoji: '👑',
  desc: 'Owner ke liye Premium users add, delete aur list karne ki command',
  usage: '<number> [din]',
  owner: true,
  run: async ({ command, args, prefix, reply }) => {
    const p = prefix || '.'
    if (command === 'listprem') {
      const entries = Object.entries(premx.st.data.exp || {}).filter(([, t]) => t > Date.now())
      if (!entries.length) return reply('ℹ️ Abhi koi active Premium user nahi hai.')
      const lines = entries.map(([u, t], i) => `│ ${i + 1}. +${u.split('@')[0]} — *${premx.fmt(t - Date.now())}*`)
      return reply(`╭───「 💎 *PREMIUM USERS (${entries.length})* 」\n${lines.join('\n')}\n╰────────────────────────────`)
    }
    const num = (args[0] || '').replace(/\D/g, '')
    if (!num) return reply(`Number likhein.\nMisaal: *${p}${command} 923001234567 7*`)
    if (command === 'addprem') {
      const days = Math.max(1, parseFloat(args[1]) || 2)
      premx.give(num, days)
      return reply(`✅ *+${num}* ko *${days} din* ka Premium de diya gaya hai! 💎`)
    }
    if (command === 'delprem') {
      premx.clear(num)
      return reply(`✅ *+${num}* ka Premium khatam kar diya gaya hai.`)
    }
  }
}
