// cr: Abdul MD
// NSFW ON/OFF Toggle Command for Group Admin & Owner
'use strict'
const nsfw = require('../../lib/nsfw.js')

module.exports = {
  name: 'nsfwmode',
  command: ['nsfw', 'nsfwmode', 'nsfwon', 'nsfwoff'],
  category: 'nsfw',
  emoji: '🔞',
  desc: 'Admin/Owner ke liye Group ya poore bot mein NSFW 18+ ON/OFF karein',
  usage: '<on|off|globalon|globaloff>',
  run: async ({ from, isGroup, isAdmin, isOwner, command, args, prefix, reply }) => {
    const p = prefix || '.'
    let sub = (args[0] || '').toLowerCase()
    if (command === 'nsfwon') sub = 'on'
    if (command === 'nsfwoff') sub = 'off'

    const st = nsfw.status(from, isGroup)

    if (!sub) {
      return reply([
        '╭───「 🔞 *ABDUL MD — NSFW CONTROL* 」───╮',
        `│ ▸ *Global NSFW* : ${st.global ? '✅ ON' : '❌ OFF'}`,
        `│ ▸ *Group NSFW*  : ${isGroup ? (st.group ? '✅ ON' : '❌ OFF') : '✅ Private Chat'}`,
        '├─────────────────────────────────────────┤',
        `│ • *${p}nsfw on* / *${p}nsfwon* — Group mein ON`,
        `│ • *${p}nsfw off* / *${p}nsfwoff* — Group mein OFF`,
        `│ • *${p}nsfw globalon* / *globaloff* — Owner only`,
        `│ • *${p}nsfwmenu* — Tamam NSFW commands`,
        '╰─────────────────────────────────────────╯'
      ].join('\n'))
    }

    if (sub === 'globalon' || sub === 'globaloff') {
      if (!isOwner) return reply('❌ Ye setting sirf *Owner* tabdeel kar sakta hai.')
      const v = nsfw.setGlobal(sub === 'globalon')
      return reply(`✅ Global NSFW ab *${v ? 'ON 🔞' : 'OFF 🔒'}* kar diya gaya hai.`)
    }

    if (!isOwner && !isAdmin) {
      return reply('❌ Ye command sirf *Group Admin* ya *Owner* istemal kar sakte hain.')
    }
    if (!isGroup) {
      return reply('ℹ️ Private chat mein NSFW hamesha active hai (jab tak Global ON ho).')
    }

    if (sub === 'on' || sub === 'off') {
      const v = nsfw.setGroup(from, sub === 'on')
      return reply(`✅ Is group mein NSFW 18+ ab *${v ? 'ON 🔞' : 'OFF 🔒'}* kar diya gaya hai.`)
    }

    return reply(`Sahi option likhein: *${p}nsfw on* ya *${p}nsfw off*`)
  }
}
