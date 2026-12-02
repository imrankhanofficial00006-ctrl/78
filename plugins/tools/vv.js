// cr: Abdul MD
'use strict'
const { getContentType } = require('@whiskeysockets/baileys')
const { vvCommand } = require('../../lib/vv.js')

function extractQuoted(msg, from) {
  const m = msg?.message || {}
  const topType = getContentType(m)
  const ctxInfo = m[topType]?.contextInfo || m.extendedTextMessage?.contextInfo
  if (!ctxInfo || !ctxInfo.quotedMessage) return null
  const qm = ctxInfo.quotedMessage
  return {
    id: ctxInfo.stanzaId,
    chat: ctxInfo.remoteJid || from,
    sender: ctxInfo.participant || from,
    mtype: getContentType(qm),
    message: qm,
    key: { remoteJid: ctxInfo.remoteJid || from, id: ctxInfo.stanzaId, participant: ctxInfo.participant }
  }
}

module.exports = {
  name: 'vv',
  command: ['vv', 'rvo', 'viewonce'],
  category: 'tools',
  emoji: '👁️',
  plain: true,
  desc: 'Kisi bhi View-Once photo, video ya voice note ko reveal karein (khulne ke baad bhi)',
  usage: '(view-once message par reply karein)',
  run: async ({ sock, msg, from, prefix, reply }) => {
    const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
    return vvCommand({
      m: { quoted: extractQuoted(msg, from), key: msg.key },
      prefix: prefix || '.',
      reply,
      send: (content) => rawSend(from, content, { quoted: msg })
    })
  }
}
