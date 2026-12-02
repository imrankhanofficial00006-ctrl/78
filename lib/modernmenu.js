// cr: Abdul MD
// lib/modernmenu.js — Clean & Modern Abdul MD Menu (Roman Urdu Edition)
'use strict'
const fs = require('fs')
const path = require('path')

const btn = {
  reply: (text, id) => ({ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: text, id }) })
}

const BANNER = path.join(__dirname, 'media', 'menu_banner.jpg')
let _banner = null
const banner = () => (_banner ??= fs.readFileSync(BANNER))

const CAT = {
  download: ['📥', 'Videos, gane aur tasveerein download karein', 'DOWNLOAD'],
  downloader: ['📥', 'Videos, gane aur tasveerein download karein', 'DOWNLOADER'],
  search: ['🔎', 'Gane, videos aur maloomat talash karein', 'TALASH'],
  sticker: ['🎨', 'Stickers, brat aur memes banayein', 'STICKERS'],
  maker: ['🛠️', 'Logos aur tasveerein design karein', 'MAKER'],
  tools: ['🧰', 'Rozmarra ke mufeed tools aur calculators', 'TOOLS'],
  game: ['🎮', 'Mazedar text aur arcade games khelein', 'GAMES'],
  rich: ['✨', 'Interactive HTML Games, Dashboard aur Apps', 'HTML & RICH'],
  fun: ['🎉', 'Shayari, lateefay, aqwal aur tafreeh', 'TAFREEH'],
  stalker: ['🕵️', 'Social media profiles check karein', 'STALKER'],
  islam: ['🕌', 'Quran, Masnoon Duain aur Namaz ke auqat', 'ISLAMI'],
  islami: ['🕌', 'Quran, Masnoon Duain aur Namaz ke auqat', 'ISLAMI'],
  group: ['👥', 'Group management, polls aur announcements', 'GROUP'],
  store: ['🛒', 'Store, products aur orders', 'STORE'],
  premium: ['💎', 'Khas premium features', 'PREMIUM'],
  owner: ['👑', 'Sirf owner ke liye control panel', 'OWNER'],
  broadcast: ['📣', 'Broadcast aur mass messaging', 'BROADCAST'],
  channel: ['📢', 'WhatsApp Channel tools', 'CHANNEL'],
  info: ['ℹ️', 'Bot ki maloomat, ping aur status', 'INFO'],
  ai: ['🤖', 'AI Chat, tasveerein aur smart assistant', 'AI'],
  rpg: ['⚔️', 'Adventure, jobs, economy aur clans', 'RPG'],
  nsfw: ['🔞', '18+ Adult commands, NSFW art aur spicy games', 'NSFW 18+']
}
const MAIN_ORDER = ['rich', 'ai', 'downloader', 'tools', 'game', 'fun', 'islam', 'group']
const catInfo = (id) => CAT[id] || ['📌', 'Mufeed commands ka majmua', String(id).toUpperCase()]

async function sendMainMenu(sock, m, { isOwner, isPremium, name, greet, totalCmds, limitText, botVersion }) {
  const botname = global.botname || 'Abdul MD'
  const ownername = global.ownername || 'Abdul MD'
  const status = isOwner ? '👑 Owner' : isPremium ? '💎 Premium' : '👤 User'
  const body = [
    `╭───「 ✦ *${botname.toUpperCase()}* ✦ 」───╮`,
    `│ Assalam-o-Alaikum *${name}*!`,
    `│ ${greet} 👋`,
    `╰──────────────────────────╯`,
    '',
    `┌──「 🤖 *BOT KI MALOOMAT* 」`,
    `│ ▸ *Bot*      : ${botname}`,
    `│ ▸ *Version*  : v${botVersion}`,
    `│ ▸ *Mode*     : Public`,
    `│ ▸ *Commands* : ${totalCmds} Active`,
    `│ ▸ *Owner*    : ${ownername}`,
    `└──────────────────────────`,
    '',
    `┌──「 👤 *AAP KI PROFILE* 」`,
    `│ ▸ *Naam*     : ${name}`,
    `│ ▸ *Status*   : ${status}`,
    `│ ▸ *Limit*    : ${limitText}`,
    `└──────────────────────────`,
    '',
    `_Neeche diye gaye buttons se menu kholein ya seedha command likhein._`
  ].join('\n')

  const buttons = [
    btn.reply('☰ Menu List', '.menu list'),
    btn.reply('🎮 HTML Games', '.htmlgames'),
    btn.reply('📊 Dashboard', '.dashboard'),
    btn.reply('📖 Sab Commands', '.menu all')
  ]

  await sock.sendButtons(m.chat, {
    image: banner(),
    text: body,
    footer: `© ${botname} • Roman Urdu Edition`,
    contextInfo: { mentionedJid: [] },
    buttons
  }, { quoted: m })
  return true
}

async function sendMenuList(sock, m, { categories, totalCmds }) {
  const botname = global.botname || 'Abdul MD'
  const ids = Object.keys(categories).filter((id) => (categories[id] || []).length)
  const main = MAIN_ORDER.filter((id) => ids.includes(id))
  const rest = ids.filter((id) => !main.includes(id))
  const row = (id) => {
    const [emo, desc, title] = catInfo(id)
    return { header: '', title: `${emo} ${title}`, description: `${desc} (${categories[id].length} commands)`, id: `.menu ${id}` }
  }
  await sock.sendButtons(m.chat, {
    image: banner(),
    text: `✦ *${botname} — Category Menu*\nNeeche se apni pasand ki category chunein.\nTotal *${totalCmds}* commands active hain.`,
    footer: `© ${botname} • Roman Urdu Edition`,
    contextInfo: { mentionedJid: [] },
    buttons: [{
      title: '☰ Category Chunein',
      sections: [
        {
          title: 'KHAS CATEGORIES',
          rows: [
            { header: '', title: '📖 SAB COMMANDS', description: `Tamam ${totalCmds} commands ek sath dekhein`, id: '.menu all' },
            { header: '', title: '🎮 HTML GAMES HUB', description: 'WhatsApp ke andar khelne wale HTML5 games', id: '.htmlgames' },
            ...main.map(row)
          ]
        },
        ...(rest.length ? [{ title: 'DEEGAR CATEGORIES', rows: rest.map(row) }] : [])
      ],
      icon: 'NONE'
    }]
  }, { quoted: m })
  return true
}

module.exports = { sendMainMenu, sendMenuList }
