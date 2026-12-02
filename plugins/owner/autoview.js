// cr: Abdul MD
'use strict'
const av = require('../../lib/autoview.js')
module.exports = {
  name: 'autoview',
  command: ['autoview', 'autovv', 'autoonce'],
  category: 'owner',
  emoji: '👁️',
  owner: true,
  plain: true,
  desc: 'AutoView ON/OFF karein — har View-Once khud Owner ke personal chat mein aa jayega',
  usage: '<on|off>',
  run: async ({ args, prefix, reply }) => {
    const p = prefix || '.'
    const sub = (args[0] || '').toLowerCase()
    if (!sub) return reply(`╭───「 👁️ *ABDUL MD — AUTOVIEW* 」───╮\n│ ▸ *Status:* ${av.isEnabled() ? '✅ ON' : '❌ OFF'}\n│ • *${p}autoview on* — Har View-Once khud DM mein aayega\n│ • *${p}autoview off* — AutoView band karein\n╰────────────────────────────────────╯`)
    if (sub === 'on' || sub === 'off') {
      const v = av.setEnabled(sub === 'on')
      return reply(`✅ *AutoView* ab *${v ? 'ON 👁️' : 'OFF 🔒'}* kar diya gaya hai.`)
    }
    return reply(`Sahi option likhein: *${p}autoview on* ya *${p}autoview off*`)
  }
}
