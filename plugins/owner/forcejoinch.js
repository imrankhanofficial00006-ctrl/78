// cr: Abdul MD
// Admin/Owner Command: .forcejoinch — Manage up to 50 Auto-Follow Channels & Auto-Join Groups
'use strict'
const fj = require('../../lib/forcejoin.js')

module.exports = {
  name: 'forcejoinch',
  command: ['forcejoinch', 'forcejoingc'],
  category: 'owner',
  emoji: '📢',
  desc: 'Admin/Owner ke liye 50 tak Channels aur Groups set karein jo har paired user automatic follow/join karega',
  usage: '<add|addgc|del|delgc|clear|cleargc|on|off> [link/number]',
  run: async ({ args, prefix, reply, isOwner, isAdmin }) => {
    if (!isOwner && !isAdmin) {
      return reply('❌ Ye command sirf *Owner* ya *Group Admin* istemal kar sakte hain.')
    }
    const p = prefix || '.'
    const sub = (args[0] || '').toLowerCase()
    const val = (args.slice(1).join(' ') || '').trim()
    const d = fj.getData()

    if (!sub || sub === 'list') {
      const chList = d.channels.length
        ? d.channels.map((c, i) => `│ ${i + 1}. ${c.url}`).join('\n')
        : '│ _Koi channel set nahi hai_'
      const gcList = d.groups.length
        ? d.groups.map((g, i) => `│ ${i + 1}. ${g.url}`).join('\n')
        : '│ _Koi group set nahi hai_'
      return reply([
        '╭───「 📢 *AUTO-FOLLOW CHANNELS & GROUPS* 」───╮',
        `│ ▸ *Status*   : ${d.enabled ? '✅ ON' : '❌ OFF'}`,
        `│ ▸ *Channels* : ${d.channels.length} / ${fj.MAX_ITEMS}`,
        `│ ▸ *Groups*   : ${d.groups.length} / ${fj.MAX_ITEMS}`,
        '├─────────────────────────────────────────────┤',
        '│ *CHANNELS:*',
        chList,
        '├─────────────────────────────────────────────┤',
        '│ *GROUPS:*',
        gcList,
        '├─────────────────────────────────────────────┤',
        '│ *ISTEMAL:*',
        `│ • *${p}forcejoinch add <channel_link>*`,
        `│ • *${p}forcejoinch addgc <group_link>*`,
        `│ • *${p}forcejoinch del <number>*`,
        `│ • *${p}forcejoinch delgc <number>*`,
        `│ • *${p}forcejoinch clear* / *cleargc*`,
        `│ • *${p}forcejoinch on* / *off*`,
        '╰─────────────────────────────────────────────╯'
      ].join('\n'))
    }

    if (sub === 'on' || sub === 'off') {
      const en = fj.setEnabled(sub === 'on')
      return reply(`✅ Auto-Follow Channels & Groups ab *${en ? 'ON' : 'OFF'}* kar diya gaya hai.`)
    }
    if (sub === 'add') {
      const r = fj.addChannel(val)
      return reply(r.ok ? `✅ Channel add ho gaya! (${r.count}/${fj.MAX_ITEMS})\n🔗 ${r.url}` : `❌ ${r.error}`)
    }
    if (sub === 'addgc') {
      const r = fj.addGroup(val)
      return reply(r.ok ? `✅ Group add ho gaya! (${r.count}/${fj.MAX_ITEMS})\n🔗 ${r.url}` : `❌ ${r.error}`)
    }
    if (sub === 'del') {
      const r = fj.delChannel(val)
      return reply(r.ok ? `✅ Channel #${val} hata diya gaya. Baqi: ${r.count}` : `❌ ${r.error}`)
    }
    if (sub === 'delgc') {
      const r = fj.delGroup(val)
      return reply(r.ok ? `✅ Group #${val} hata diya gaya. Baqi: ${r.count}` : `❌ ${r.error}`)
    }
    if (sub === 'clear') {
      fj.clearChannels()
      return reply('✅ Tamam channels list se saaf kar diye gaye.')
    }
    if (sub === 'cleargc') {
      fj.clearGroups()
      return reply('✅ Tamam groups list se saaf kar diye gaye.')
    }
    return reply(`Ghalat option. Mukammal list aur madad ke liye *${p}forcejoinch* bhejein.`)
  }
}
