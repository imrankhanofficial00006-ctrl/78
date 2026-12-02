// cr: Abdul MD
// Stiker balasan (owner): save karein stiker sekali, lalu bhejein ke paigham mana pun ke sath .stikerbalas.
// Sengaja Nahi mengulang bhejein ya delete kar raha jejak; stiker bheja gaya sekali sebagai balasan biasa.
const fs = require('fs')
const path = require('path')
const { getMedia } = require('../../lib/utils')

const FILE = path.join(__dirname, '..', '..', 'database', 'stiker-balas.webp')

function quotedOf(msg) {
  const ci = msg?.message?.extendedTextMessage?.contextInfo
    || msg?.message?.imageMessage?.contextInfo
    || msg?.message?.stickerMessage?.contextInfo
    || msg?.message?.videoMessage?.contextInfo
  if (!ci?.quotedMessage || !ci.stanzaId) return null
  return {
    key: { remoteJid: ci.remoteJid || undefined, id: ci.stanzaId, participant: ci.participant, fromMe: false },
    message: ci.quotedMessage
  }
}

module.exports = {
  name: 'stikerbalas',
  command: ['stikerbalas', 'setstikerbalas', 'delstikerbalas'],
  category: 'owner',
  desc: 'Save karein stiker lalu bhejein sekali sebagai balasan ke paigham (owner)',
  usage: 'reply stiker: .setstikerbalas | reply paigham: .stikerbalas | .delstikerbalas',
  owner: true,
  run: async ({ sock, msg, from, command, reply }) => {
    try {
      if (command === 'delstikerbalas') {
        if (!fs.existsSync(FILE)) return reply('Abhi nahi maujood hai stiker balasan jo disimpan.')
        fs.rmSync(FILE, { force: true })
        return reply('✅ Stiker balasan delete kiya gaya.')
      }

      if (command === 'setstikerbalas') {
        const st = await getMedia(sock, msg, ['stickerMessage']).catch(() => null)
        if (!st?.buffer) return reply('Reply sebuah stiker, lalu ketik *.setstikerbalas*.')
        fs.mkdirSync(path.dirname(FILE), { recursive: true })
        fs.writeFileSync(FILE, st.buffer)
        return reply('✅ Stiker balasan disimpan. Paigham ko reply karein mana pun lalu ketik *.stikerbalas* ke liye mengirimnya.')
      }

      // stikerbalas
      if (!fs.existsSync(FILE)) return reply('Abhi nahi maujood hai stiker balasan. Save karein dulu ke sath *.setstikerbalas* (reply stiker).')
      const target = quotedOf(msg)
      if (!target) return reply('Paigham ko reply karein jo chahte hain dibalas ke sath stiker, lalu ketik *.stikerbalas*.')
      await sock.sendMessage(from, { sticker: fs.readFileSync(FILE) }, { quoted: target })
    } catch (e) {
      console.log('[STIKERBALAS] error:', e && e.stack || e)
      return reply(`❌ Nakaam: ${String(e && e.message || e).slice(0, 160)}`)
    }
  }
}
