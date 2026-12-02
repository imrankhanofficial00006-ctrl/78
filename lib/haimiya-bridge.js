// cr: Abdul MD
// lib/haimiya-bridge.js — menjalankan plugin gaya Haimiya (fungsi handler(m, ctx) + .command)
// di atas loader plugin ye ({ command, run(ctx) }). Plugin aslinya maujood hai di lib/haimiya/plugins/.
'use strict'
const { getContentType, downloadMediaMessage } = require('@whiskeysockets/baileys')

function unwrap(message) {
  let m = message || {}
  for (let i = 0; i < 5; i++) {
    const inner = m.ephemeralMessage?.message || m.viewOnceMessage?.message || m.viewOnceMessageV2?.message || m.documentWithCaptionMessage?.message
    if (!inner) break
    m = inner
  }
  return m
}
const textOf = (msg) => {
  const t = getContentType(msg) || ''
  const v = msg?.[t]
  if (typeof v === 'string') return v
  return v?.text || v?.caption || msg?.conversation || ''
}

// m gaya Haimiya dibangun se paigham mentah Baileys
function buildM(ctx) {
  const { sock, msg, from, sender, isGroup, body } = ctx
  const message = unwrap(msg.message)
  const mtype = getContentType(message) || ''
  const inner = message?.[mtype]
  const m = {
    key: msg.key, id: msg.key?.id, chat: from, sender, isGroup, fromMe: !!msg.key?.fromMe,
    pushName: msg.pushName || '', message, mtype, type: mtype, msg: inner,
    body, text: body, mimetype: inner?.mimetype || '', messageTimestamp: msg.messageTimestamp,
    mentionedJid: inner?.contextInfo?.mentionedJid || [],
    isBotAdmin: false, isAdmin: false, isOwner: ctx.isOwner
  }
  m.reply = (t, opts = {}) => sock.sendMessage(from, typeof t === 'string' ? { text: t } : t, { quoted: msg, ...opts })
  m.react = (e) => sock.sendMessage(from, { react: { text: e, key: msg.key } }).catch(() => {})
  m.download = () => downloadMediaMessage(msg, 'buffer', {}, { reuploadRequest: sock.updateMediaMessage })
  const ci = inner?.contextInfo
  if (ci?.quotedMessage) {
    const qm = unwrap(ci.quotedMessage)
    const qt = getContentType(qm) || ''
    const qkey = { remoteJid: from, id: ci.stanzaId, participant: ci.participant, fromMe: false }
    m.quoted = {
      key: qkey, id: ci.stanzaId, sender: ci.participant || from, mtype: qt, type: qt, message: qm, msg: qm[qt],
      mimetype: qm[qt]?.mimetype || '', text: textOf(qm), body: textOf(qm), fromMe: false,
      download: () => downloadMediaMessage({ key: qkey, message: qm }, 'buffer', {}, { reuploadRequest: sock.updateMediaMessage })
    }
  }
  return m
}

function buildC(ctx, m) {
  const { sock, from, isOwner, text, args, command, prefix } = ctx
  let isPrem = isOwner
  try { isPrem = isOwner || require('./adapter/owner.js').isPremium(ctx.sender) } catch {}
  const Reply = (t, o) => (typeof t === 'string' ? ctx.reply(t) : sock.sendMessage(from, t, { quoted: ctx.msg, ...o }))
  return {
    shorekeeper: sock, KUREZA: sock, sock, conn: sock, Reply, reply: Reply,
    isCreator: isOwner, isOwner, isPrem, isPremium: isPrem, isRegistered: true, isCmd: true,
    text, args, command, prefix, usedPrefix: prefix, jid: from, pushname: m.pushName, body: ctx.body,
    example: (t) => `📌 *Istemal ki misaal:*\n> ◦ ${prefix}${command} ${t}`,
    checkLimit: () => false, addLimit: () => {}, sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    botNumber: String(sock.user?.id || '').split(':')[0].split('@')[0] + '@s.whatsapp.net'
  }
}

// key paigham bawaan jo dibaca banyak plugin Haimiya
if (!global.mess) {
  const box = (t, i) => `\`⌜ ${t} ⌟\`\n> ◦ Status : *Nakaam*\n> ◦ Info : *${i}*`
  global.mess = {
    owner: box('Access Denied', 'Fitur khusus Owner Bot'), admin: box('Access Denied', 'Fitur khusus Admin Grup'),
    botAdmin: box('Access Denied', 'Bot harus menjadi Admin Grup'), group: box('Access Denied', 'Fitur khusus di dalam Grup'),
    prem: box('Access Denied', 'Fitur ini khusus Pengguna Premium (VIP)'), limit: box('Limit Habis', 'Limit harian habis'),
    wait: '⏳ Meherbani kar ke intezar karein...', error: box('Error', 'Terjadi kesalahan sistem'), done: '✅ Selesai'
  }
}
if (!global.namebot) global.namebot = global.botname || 'Abdul MD'

function bridge(fn, { category = 'tools', name } = {}) {
  if (typeof fn !== 'function') return null
  const cmds = (Array.isArray(fn.command) ? fn.command : [fn.command]).filter(Boolean).map(String)
  if (!cmds.length) return null
  const flag = (k) => !!(fn[k] || fn.handler?.[k])
  return {
    name: name || cmds[0],
    command: cmds,
    category,
    desc: (Array.isArray(fn.help) && fn.help[0]) || '',
    owner: flag('owner'), group: flag('group'), admin: flag('admin'), botAdmin: flag('botadmin'),
    __ported: 1, // rank rendah: plugin bawaan jeet gaye agar command-nya bentrok
    run: async (ctx) => {
      const m = buildM(ctx)
      const c = buildC(ctx, m)
      if (fn.premium && !c.isPrem) return ctx.reply(global.mess.prem)
      return fn(m, c)
    }
  }
}

module.exports = { bridge, buildM, buildC }
