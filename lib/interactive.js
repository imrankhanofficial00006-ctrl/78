// cr: Abdul MD
// lib/interactive.js — pembuat tombol + pengirim paigham bertombol Abdul MD.
// Sab paigham bertombol bheja gaya lewat sock.sendButtons / sendMessage({ buttons | carousel }) milik Abdul MD
// (engine/lib/wraper-send, dipasang lib/ztsend.js); teksnya digayakan ala Abdul MD (lib/ztstyle.js).
const ztstyle = require("./adapter/style.js")

const mediaToContent = (media) => {
  if (!media) return {}
  if (media.image) return { image: media.image }
  if (media.video) return { video: media.video }
  if (media.document) return { document: media.document, mimetype: media.mimetype || 'application/octet-stream', filename: media.fileName || media.filename || 'file' }
  return {}
}

const needSock = (sock) => {
  if (typeof sock.sendButtons !== 'function') throw new Error('pengirim tombol abhi nahi terpasang')
}
const idOf = (r) => (typeof r === 'string' ? r : r && r.key && r.key.id) || ''

// Bhejein paigham ke sath tombol single_select (list) — gaya Abdul MD
async function sendListMenu(sock, jid, opts) {
  needSock(sock)
  const { media, caption, footer, buttonTitle, sections, mentions = [], quoted } = opts
  const content = {
    ...mediaToContent(media),
    text: ztstyle.style(String(caption || '')),
    footer: footer || global.namaBot || '',
    contextInfo: { mentionedJid: mentions },
    buttons: [{ title: buttonTitle || 'Menu', sections: (sections || []).map((sc) => ({ title: sc.title || '', rows: (sc.rows || []).map((r) => ({ header: r.header, title: r.title, description: r.description || '', id: r.id })) })), icon: 'NONE' }]
  }
  const r = await sock.sendButtons(jid, content, { quoted })
  return { key: { id: idOf(r), remoteJid: jid } }
}

// =====================================================================
// Rich paigham generik (tombol quick_reply / url / copy / list) + carousel
// =====================================================================

// Pembuat tombol. id tombol = text command jo akan dijalankan bot waqt ditekan (mis. '.ytmp3 https://...')
// v8: di mode RICH nahi maujood hai emoji sama sekali -> label tombol & text paigham native dibersihkan se emoji
const NE = (t) => {
  if (typeof t !== 'string') return t
  try {
    if (!require("./uimode.js").isNative()) return t
    const r = require("./fa.js").strip(t).replace(/[ \t]{2,}/g, ' ').replace(/^[ \t]+/gm, (m) => m).trim()
    return r || t
  } catch {
    return t
  }
}
const NEsec = (sections) =>
  Array.isArray(sections)
    ? sections.map((sc) => ({
        ...sc,
        title: NE(sc.title),
        rows: Array.isArray(sc.rows) ? sc.rows.map((r) => ({ ...r, title: NE(r.title), header: NE(r.header), description: NE(r.description) })) : sc.rows
      }))
    : sections

const btn = {
  reply: (text, id) => ({ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: NE(text), id }) }),
  url: (text, url) => ({ name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: NE(text), url, merchant_url: url }) }),
  copy: (text, code) => ({ name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: NE(text), copy_code: code }) }),
  list: (title, sections) => ({ name: 'single_select', buttonParamsJson: JSON.stringify({ title: NE(title), sections: NEsec(sections) }) })
}



// Bhejein satu paigham rich: media (opsional) + text + footer + deretan tombol (via sock.sendButtons Abdul MD)
async function sendRich(sock, jid, opts) {
  needSock(sock)
  const { media, title = '', body, footer = '', buttons = [], mentions = [], quoted } = opts
  const cardreply = require("./cardreply.js")
  const hints = opts.hints ?? require("../config.js").richHints !== false
  const { labels } = cardreply.analyze(buttons)
  const content = {
    ...mediaToContent(media),
    ...(title ? { title } : {}),
    text: ztstyle.style(NE(body)) + (hints ? NE(cardreply.hintLine(labels)) : ''),
    footer: NE(footer) || global.namaBot || '',
    contextInfo: { mentionedJid: mentions },
    buttons
  }
  const r = await sock.sendButtons(jid, content, { quoted })
  const msg = { key: { id: idOf(r), remoteJid: jid } }
  if (msg.key.id) cardreply.register(msg.key.id, buttons)
  return msg
}

// Bhejein carousel: cards = [{ media, title, body, footer, buttons }] (via sendButtons carousel Abdul MD)
async function sendCarousel(sock, jid, opts) {
  needSock(sock)
  const { body = '', footer = '', cards, quoted, mentions = [] } = opts
  const content = {
    text: body,
    footer: footer || global.namaBot || '',
    contextInfo: { mentionedJid: mentions },
    carousel: (cards || []).map((c) => ({ ...mediaToContent(c.media), title: c.title || '', body: ztstyle.style(NE(c.body || '')), footer: c.footer || '', buttons: c.buttons || [] }))
  }
  const r = await sock.sendButtons(jid, content, { quoted })
  return { key: { id: idOf(r), remoteJid: jid } }
}

// Bhejein rich; agar nakaam / richMode dimatikan, bhejein text biasa + list command pengganti.
// fallbackText: text lengkap ke liye mode biasa (sertakan cara istemal karein perintahnya)
async function richOrText(sock, jid, msg, config, rich, fallbackText) {
  if (config.richMode !== false) {
    try {
      return await rich()
    } catch (err) {
      console.log('[RICH] nakaam bhejein paigham interaktif, istemal karein text biasa:', err.message)
    }
  }
  return sock.sendMessage(jid, { text: fallbackText }, { quoted: msg })
}

module.exports = { sendListMenu, sendRich, sendCarousel, richOrText, btn }
