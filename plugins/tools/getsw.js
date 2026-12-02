// cr: Abdul MD
// Port se 'plugin naya' (getsw.js) — logika & text output sama ke sath plugin asal; dijalankan lewat lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
let handler = async (m, { sock }) => {
  let ctx = m.message?.[m.mtype]?.contextInfo
  let quotedMsg = ctx?.quotedMessage

  if (!quotedMsg) {
    return m.reply('Reply status/story nya')
  }

  try {
    let type = Object.keys(quotedMsg)[0]
    let content = quotedMsg

    if (type === 'groupStatusMessageV2') {
      content = quotedMsg[type].message
      type = Object.keys(content)[0]
    }

    if (content?.[type]?.contextInfo) {
      delete content[type].contextInfo
    }

    await sock.relayMessage(m.chat, content, {})
    m.reply('Kamyab mengambil story')
  } catch (e) {
    console.error(e)
    m.reply('Gagal mengambil story\n\n' + e.message)
  }
}

handler.command = ['getsw', 'gsw']

module.exports = S.wrap(handler, {"category": "tools"})
