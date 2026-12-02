// cr: Abdul MD
'use strict'
const ref = require('../../lib/referral.js')

module.exports = {
  name: 'premmenu',
  command: ['premmenu', 'vipmenu', 'vip'],
  category: 'premium',
  emoji: '👑',
  desc: 'Tamam exclusive Abdul MD Premium commands ki mukammal list dekhein',
  usage: '',
  run: async ({ sender, isOwner, prefix, reply }) => {
    const p = prefix || '.'
    const info = ref.getInfo(sender)
    const st = isOwner ? '👑 Owner' : info.isPremium ? '💎 Active' : `🔒 Locked (${info.validCount}/${info.minRefs} valid refs)`
    return reply([
      '╭───「 👑 *ABDUL MD — PREMIUM VIP MENU* 」───╮',
      `│ ▸ *Status:* ${st}`,
      '├───────────────────────────────────────────┤',
      '│ *🤖 AI & PRODUCTIVITY (VIP):*',
      `│ • *${p}proai <sawal>* — Smart Pro AI Assistant`,
      `│ • *${p}aicode <task>* — AI Code Generator & Fixer`,
      `│ • *${p}ytsummarize <url>* — YouTube AI Summary`,
      `│ • *${p}gpt2image* / *${p}talkingphoto* — AI Media`,
      '│',
      '│ *🛠️ PRO TOOLS & BUSINESS (VIP):*',
      `│ • *${p}qrpro <text/url>* — Custom HD QR Code`,
      `│ • *${p}shorturl <url>* — Instant Short Link`,
      `│ • *${p}ttspro <text>* — Voice Note Generator`,
      `│ • *${p}cvgen <naam|role|skills>* — Pro CV Builder`,
      `│ • *${p}proposalpro <client|project>* — Client Pitch`,
      `│ • *${p}vipnote <text>* — Styled VIP Broadcast Card`,
      '│',
      '│ *💎 VIP ACCESS & REFERRAL:*',
      `│ • *${p}vipcard* — Exclusive VIP HTML Member Card`,
      `│ • *${p}ref* / *${p}redeem* / *${p}connectwa*`,
      '╰───────────────────────────────────────────╯'
    ].join('\n'))
  }
}
