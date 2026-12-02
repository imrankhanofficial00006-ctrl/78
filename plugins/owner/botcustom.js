// cr: Abdul MD
'use strict'
const fs = require('fs')
const path = require('path')
const { downloadContentFromMessage, getContentType } = require('@whiskeysockets/baileys')
const bc = require('../../lib/botcustom.js')

async function downloadQuotedMedia(msg, expectedKind) {
  const m = msg?.message || {}
  const topType = getContentType(m)
  const qm = m[topType]?.contextInfo?.quotedMessage || m.extendedTextMessage?.contextInfo?.quotedMessage
  const target = qm || m
  const key = expectedKind === 'image' ? 'imageMessage' : 'audioMessage'
  const mediaObj = target[key] || target?.viewOnceMessage?.message?.[key] || target?.viewOnceMessageV2?.message?.[key]
  if (!mediaObj) return null
  const stream = await downloadContentFromMessage(mediaObj, expectedKind)
  const chunks = []
  for await (const c of stream) chunks.push(c)
  return Buffer.concat(chunks)
}

module.exports = {
  name: 'botcustom',
  command: ['botdp', 'botname', 'botdesc', 'botbio', 'botmusic', 'botbanner'],
  category: 'owner',
  emoji: '⚙️',
  owner: true,
  plain: true,
  desc: 'Bot ki DP, Name, Bio/Desc, Menu Music aur Menu Banner live change karein',
  usage: '<value / reply media>',
  run: async ({ sock, msg, command, text, args, prefix, reply }) => {
    const p = prefix || '.'
    const cmd = String(command || '').toLowerCase()
    if (cmd === 'botdp') {
      const buf = await downloadQuotedMedia(msg, 'image')
      if (!buf || !buf.length) return reply(`⚠️ Kisi photo par reply kar ke *${p}botdp* likhein.`)
      const me = sock.user?.id?.split(':')[0] + '@s.whatsapp.net'
      await sock.updateProfilePicture(me, buf)
      try { fs.writeFileSync(path.join(__dirname, '../../media/thumbnail.jpg'), buf) } catch {}
      return reply('✅ *Bot Profile Picture (DP)* kamyabi se update ho gayi hai!')
    }
    if (cmd === 'botbanner') {
      const buf = await downloadQuotedMedia(msg, 'image')
      if (!buf || !buf.length) return reply(`⚠️ Kisi photo par reply kar ke *${p}botbanner* likhein.`)
      fs.writeFileSync(path.join(__dirname, '../../lib/media/menu_banner.jpg'), buf)
      fs.writeFileSync(path.join(__dirname, '../../media/thumbnail.jpg'), buf)
      return reply('✅ *Menu Banner* kamyabi se update ho gaya hai!')
    }
    if (cmd === 'botname') {
      const name = (text || '').trim()
      if (!name) return reply(`⚠️ Naya bot name likhein.\nExample: *${p}botname Abdul MD Pro*`)
      try { await sock.updateProfileName(name) } catch {}
      bc.savePatch({ botname: name })
      return reply(`✅ *Bot Name* ab *${name}* set ho gaya hai!`)
    }
    if (cmd === 'botdesc' || cmd === 'botbio') {
      const bio = (text || '').trim()
      if (!bio) return reply(`⚠️ Naya bot bio/description likhein.\nExample: *${p}botdesc Abdul MD — Fast WhatsApp Bot*`)
      await sock.updateProfileStatus(bio)
      bc.savePatch({ botdesc: bio })
      return reply(`✅ *Bot Bio / Description* update ho gaya:\n_${bio}_`)
    }
    if (cmd === 'botmusic') {
      const sub = (args[0] || '').toLowerCase()
      if (sub === 'off') { bc.savePatch({ menuWithAudio: false }); return reply('✅ *Menu Music* ab *OFF* kar diya gaya hai.') }
      if (sub === 'on') { bc.savePatch({ menuWithAudio: true }); return reply('✅ *Menu Music* ab *ON* kar diya gaya hai.') }
      if (/^https?:\/\//i.test(text || '')) { bc.savePatch({ menuWithAudio: true, menuAudio: text.trim() }); return reply(`✅ *Menu Music* URL set ho gaya!\n🔗 ${text.trim()}`) }
      const buf = await downloadQuotedMedia(msg, 'audio')
      if (!buf || !buf.length) return reply(`╭───「 🎵 *BOT MENU MUSIC* 」───╮\n│ ▸ *Status:* ${global.menuWithAudio ? '✅ ON' : '❌ OFF'}\n│ • Kisi audio/MP3 par reply kar ke *${p}botmusic* likhein\n│ • Ya URL dein: *${p}botmusic https://...mp3*\n│ • Band karne ke liye: *${p}botmusic off*\n╰──────────────────────────────╯`)
      const outPath = path.join(__dirname, '../../media/menu.mp3')
      fs.mkdirSync(path.dirname(outPath), { recursive: true })
      fs.writeFileSync(outPath, buf)
      bc.savePatch({ menuWithAudio: true, menuAudio: './media/menu.mp3' })
      return reply('✅ *Menu Music* update ho gaya hai! Ab *.menu* ke sath naya music bajega 🎵')
    }
  }
}
