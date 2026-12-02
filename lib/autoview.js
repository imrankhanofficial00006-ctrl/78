// cr: Abdul MD
'use strict'
const fs = require('fs')
const st = require('./jstore.js').open('autoview', { enabled: false })
const vv = require('./vv.js')

function isEnabled() { return !!st.data.enabled }
function setEnabled(v) { st.data.enabled = !!v; st.save(); return st.data.enabled }
function getOwnerJid(sock) {
  const num = String(global.ownernumber || '').replace(/\D/g, '')
  if (num) return `${num}@s.whatsapp.net`
  const me = String(sock?.user?.id || '').split(':')[0].split('@')[0]
  return me ? `${me}@s.whatsapp.net` : null
}

function installAutoView(sock) {
  if (!sock || sock.__abdulAutoView) return
  sock.__abdulAutoView = true
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    try {
      if (type !== 'notify' || !isEnabled()) return
      const ownerJid = getOwnerJid(sock)
      if (!ownerJid) return
      const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
      for (const msg of messages) {
        const chat = msg.key?.remoteJid
        if (!chat || !msg.key?.id || chat === 'status@broadcast' || chat.endsWith('@newsletter')) continue
        if (msg.key.fromMe && chat === ownerJid) continue
        if (!vv.isViewOnceMessage(msg.message)) continue
        const { content, mtype } = vv.unwrapMessage(msg.message)
        const kind = vv.vvMediaKind(mtype)
        if (!kind || !content) continue
        const filePath = await vv.cacheVvMedia(chat, msg.key.id, content, mtype)
        let buf = (filePath && fs.existsSync(filePath)) ? fs.readFileSync(filePath) : (vv.findCachedMedia(chat, msg.key.id)?.buf || null)
        if (!buf || !buf.length) continue
        const mediaObj = content[mtype] || {}
        const senderNum = (msg.key.participant || chat).split('@')[0].split(':')[0]
        const fromLabel = chat.endsWith('@g.us') ? `Group (${chat.split('@')[0]})` : 'Personal Chat'
        const cap = [`👁️ *AutoView — View-Once Captured!*`, `▸ *From:* +${senderNum} (${msg.pushName || 'User'})`, `▸ *Chat:* ${fromLabel}`, mediaObj.caption ? `▸ *Caption:* ${mediaObj.caption}` : ''].filter(Boolean).join('\n')
        if (kind === 'image') await rawSend(ownerJid, { image: buf, caption: cap })
        else if (kind === 'video') await rawSend(ownerJid, { video: buf, caption: cap })
        else if (kind === 'audio') { await rawSend(ownerJid, { text: cap }); await rawSend(ownerJid, { audio: buf, mimetype: mediaObj.mimetype || 'audio/mp4', ptt: !!mediaObj.ptt }) }
        else if (kind === 'sticker') { await rawSend(ownerJid, { text: cap }); await rawSend(ownerJid, { sticker: buf }) }
        else await rawSend(ownerJid, { document: buf, fileName: mediaObj.fileName || 'viewonce', mimetype: mediaObj.mimetype, caption: cap })
      }
    } catch (e) { console.log('[AUTOVIEW] error:', e?.message || e) }
  })
}

module.exports = { isEnabled, setEnabled, installAutoView }
