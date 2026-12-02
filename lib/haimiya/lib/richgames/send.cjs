// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Pengirim kartu game rich (HTML interaktif) yang dipakai plugins/game/*.js
 * HTML tiap game disimpan di lib/richgames/<id>.html (diambil dari Hitoshi MD).
 */
'use strict'

const fs = require('fs')
const path = require('path')

const BOT_JID = '867051314767696@bot'
const cache = new Map()

function loadHtml(id) {
  if (cache.has(id)) return cache.get(id)
  const html = fs.readFileSync(path.join(__dirname, id + '.html'), 'utf8')
  cache.set(id, html)
  return html
}

/**
 * Buat handler plugin Haimiya untuk satu game rich.
 * @param {object} o { id, title, emoji, command: [..], help: [..] }
 */
function makeGame(o) {
  const handler = async (m, { KUREZA, Reply, isRegistered, isCreator, isPremium, checkLimit, addLimit }) => {
    if (typeof isRegistered === 'function' && !isRegistered(m.sender) && !isCreator) return Reply(global.mess.verifikasi)
    if (typeof checkLimit === 'function' && checkLimit(m.sender, isPremium, isCreator)) return Reply(global.mess.limit)
    if (typeof addLimit === 'function') addLimit(m.sender, isPremium, isCreator)

    try { await KUREZA.sendMessage(m.chat, { react: { text: o.emoji || '🎮', key: m.key } }) } catch {}

    let html
    try { html = loadHtml(o.id) } catch (e) {
      console.error('[RICHGAME:' + o.id + '] HTML tidak ditemukan:', e.message)
      return Reply('❌ File game tidak ditemukan di server.')
    }

    try {
      await KUREZA.relayMessage(m.chat, {
        messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2, botMetadata: {} },
        botForwardedMessage: { message: { richResponseMessage: {
          messageType: 1,
          submessages: [{ messageType: 2, messageText: o.title }],
          unifiedResponse: { data: Buffer.from(JSON.stringify({
            response_id: o.id + '-' + Date.now(),
            sections: [{ view_model: { primitive: {
              __typename: 'GenAIaeacdsnwHtmlPrimitive', payload: html, trusted_sources: []
            }, __typename: 'GenAISingleLayoutViewModel' } }]
          })).toString('base64') },
          contextInfo: {
            forwardingScore: 1, isForwarded: true,
            forwardedAiBotMessageInfo: { botJid: BOT_JID }, forwardOrigin: 4
          }
        } } }
      }, {})
    } catch (err) {
      console.error('[RICHGAME:' + o.id + ']', err)
      Reply('❌ Gagal mengirim game ' + o.title + '. Fitur ini butuh WhatsApp versi terbaru.')
    }
  }
  handler.command = o.command
  handler.help = o.help || [o.command[0]]
  handler.tags = ['game']
  return handler
}

module.exports = { makeGame, loadHtml }
