'use strict'
// .vv — VIEW-ONCE REVEAL (Abdul MD, standalone)
const fs = require('fs')
const path = require('path')
const os = require('os')
const crypto = require('crypto')
const { downloadContentFromMessage, getContentType, extractMessageContent } = require('@whiskeysockets/baileys')

const BRAND = 'Abdul MD'
const DL_MAX_BYTES = 16 * 1024 * 1024
const DL_TMP_DIR = path.join(os.tmpdir(), 'vv-dl')
const VV_MEDIA_DIR = path.join(__dirname, '..', 'database', 'vv-media')
const VV_MEDIA_MAX_FILE = 16 * 1024 * 1024
let vvDlActive = 0
const VV_DL_MAX_CONCURRENT = 2
const VV_MEDIA_MAX_TOTAL = 300 * 1024 * 1024
const VV_MEDIA_TTL_MS = 24 * 60 * 60 * 1000

if (!global.vvCache) global.vvCache = new Map()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
function dlTmpPath(ext) {
  fs.mkdirSync(DL_TMP_DIR, { recursive: true })
  return path.join(DL_TMP_DIR, `dl-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`)
}
function rmTmp(p) { try { if (p) fs.unlinkSync(p) } catch (_) {} }

function isViewOnceMessage(message) {
  try {
    const raw = message || {}
    if (raw.viewOnceMessage || raw.viewOnceMessageV2 || raw.viewOnceMessageV2Extension
      || raw.ephemeralMessage?.message?.viewOnceMessage
      || raw.ephemeralMessage?.message?.viewOnceMessageV2
      || raw.ephemeralMessage?.message?.viewOnceMessageV2Extension) return true
    const inner = raw.ephemeralMessage?.message || raw
    const media = inner.imageMessage || inner.videoMessage || inner.audioMessage
      || inner.documentMessage || inner.stickerMessage
    if (media && media.viewOnce === true) return true
    return false
  } catch (_) { return false }
}

function unwrapMessage(message) {
  try {
    let content = message || null
    if (typeof extractMessageContent === 'function') {
      try { content = extractMessageContent(content) || content } catch (_) {}
    }
    let guard = 0
    while (content && typeof content === 'object' && guard < 5) {
      guard++
      if (content.ephemeralMessage?.message) { content = content.ephemeralMessage.message; continue }
      if (content.viewOnceMessage?.message) { content = content.viewOnceMessage.message; continue }
      if (content.viewOnceMessageV2?.message) { content = content.viewOnceMessageV2.message; continue }
      if (content.viewOnceMessageV2Extension?.message) { content = content.viewOnceMessageV2Extension.message; continue }
      if (content.documentWithCaptionMessage?.message) {
        const inner = content.documentWithCaptionMessage.message
        if (inner.documentMessage && content.documentWithCaptionMessage.caption) {
          inner.documentMessage.caption = inner.documentMessage.caption || content.documentWithCaptionMessage.caption
        }
        content = inner
        continue
      }
      break
    }
    const mtype = content ? getContentType(content) : null
    return { content, mtype }
  } catch (_) {
    return { content: null, mtype: null }
  }
}

function vvMediaKind(mtype) {
  if (mtype === 'imageMessage') return 'image'
  if (mtype === 'videoMessage') return 'video'
  if (mtype === 'audioMessage') return 'audio'
  if (mtype === 'stickerMessage') return 'sticker'
  if (mtype === 'documentMessage') return 'document'
  return null
}

function vvMediaExt(kind, content) {
  const mt = String(content?.mimetype || '').toLowerCase()
  if (mt.includes('jpeg') || mt.includes('jpg')) return '.jpg'
  if (mt.includes('png')) return '.png'
  if (mt.includes('webp')) return '.webp'
  if (mt.includes('mp4')) return '.mp4'
  if (mt.includes('ogg') || mt.includes('opus')) return '.ogg'
  if (mt.includes('mp3') || mt.includes('mpeg')) return '.mp3'
  if (mt.includes('pdf')) return '.pdf'
  if (mt.includes('gif')) return '.gif'
  if (kind === 'image') return '.jpg'
  if (kind === 'video') return '.mp4'
  if (kind === 'audio') return '.ogg'
  if (kind === 'sticker') return '.webp'
  return '.bin'
}

function vvMediaPath(chat, id, ext) {
  const safe = String(chat).replace(/[^A-Za-z0-9@._-]/g, '_') + '_' + String(id).replace(/[^A-Za-z0-9._-]/g, '_')
  return path.join(VV_MEDIA_DIR, safe + ext)
}

function pruneVvMedia() {
  try {
    if (!fs.existsSync(VV_MEDIA_DIR)) return
    const now = Date.now()
    const list = () => fs.readdirSync(VV_MEDIA_DIR)
      .map((f) => { try { const p = path.join(VV_MEDIA_DIR, f); const st = fs.statSync(p); return { p, mtime: st.mtimeMs, size: st.size } } catch (_) { return null } })
      .filter(Boolean).sort((a, b) => a.mtime - b.mtime)
    for (const f of list()) { if (now - f.mtime > VV_MEDIA_TTL_MS) { try { fs.unlinkSync(f.p) } catch (_) {} } }
    const remaining = list()
    let total = remaining.reduce((s, f) => s + f.size, 0)
    for (const f of remaining) { if (total <= VV_MEDIA_MAX_TOTAL) break; try { fs.unlinkSync(f.p); total -= f.size } catch (_) {} }
  } catch (_) {}
}

async function cacheVvMedia(chat, id, content, mtype) {
  if (vvDlActive >= VV_DL_MAX_CONCURRENT) return null
  try {
    const kind = vvMediaKind(mtype)
    if (!kind || !content) return null
    const media = content[mtype] || content
    const ext = vvMediaExt(kind, media)
    const filePath = vvMediaPath(chat, id, ext)
    if (fs.existsSync(filePath)) return filePath
    const hinted = Number(media.fileLength || 0)
    if (hinted > VV_MEDIA_MAX_FILE) return null
    vvDlActive += 1
    try {
      const stream = await downloadContentFromMessage(media, kind)
      fs.mkdirSync(VV_MEDIA_DIR, { recursive: true })
      const ws = fs.createWriteStream(filePath)
      let total = 0, tooBig = false
      await new Promise((resolve, reject) => {
        stream.on('data', (c) => { total += c.length; if (total > VV_MEDIA_MAX_FILE) { tooBig = true; try { stream.destroy() } catch (_) {}; reject(new Error('TOO_BIG')) } })
        stream.on('error', reject); ws.on('error', reject); ws.on('finish', resolve); stream.pipe(ws)
      })
      if (tooBig || total === 0) { try { fs.unlinkSync(filePath) } catch (_) {}; return null }
      pruneVvMedia()
      return filePath
    } finally { vvDlActive -= 1 }
  } catch (_) { return null }
}

function findCachedMedia(chat, id) {
  try {
    if (!chat || !id) return null
    const entry = global.vvCache?.get(`${chat}_${id}`)
    if (entry?.mediaFile && entry?.mediaKind && fs.existsSync(entry.mediaFile)) {
      const b = fs.readFileSync(entry.mediaFile)
      if (b && b.length) return { buf: b, kind: entry.mediaKind }
    }
    const extKind = { '.jpg': 'image', '.png': 'image', '.gif': 'image', '.mp4': 'video', '.ogg': 'audio', '.mp3': 'audio', '.webp': 'sticker', '.pdf': 'document', '.bin': 'document' }
    for (const [ext, kind] of Object.entries(extKind)) {
      const p = vvMediaPath(chat, id, ext)
      if (fs.existsSync(p)) { const b = fs.readFileSync(p); if (b && b.length) return { buf: b, kind } }
    }
  } catch (_) {}
  return null
}

function readCachedViewOnceMedia(ctx, q, kind) {
  try {
    const chat = q?.chat || q?.key?.remoteJid || ctx?.m?.key?.remoteJid
    const id = q?.id || q?.key?.id
    if (!chat || !id) return null
    const c = findCachedMedia(chat, id)
    if (c?.buf?.length) return c.buf
    const exts = kind === 'image' ? ['.jpg', '.png', '.webp', '.gif'] : kind === 'video' ? ['.mp4'] : kind === 'audio' ? ['.ogg', '.mp3'] : kind === 'sticker' ? ['.webp'] : ['.pdf', '.bin']
    for (const ext of exts) {
      const p = vvMediaPath(chat, id, ext)
      if (fs.existsSync(p)) { const b = fs.readFileSync(p); if (b && b.length) return b }
    }
  } catch (_) {}
  return null
}

function findMediaDeep(node, depth = 0) {
  if (!node || typeof node !== 'object' || depth > 8) return null
  if (Array.isArray(node)) { for (const item of node) { const f = findMediaDeep(item, depth + 1); if (f) return f } return null }
  const mt = String(node.mimetype || '')
  const isMediaMime = /^(image|video|audio)\//.test(mt) || mt === 'application/pdf'
  const hasDl = !!(node.url || node.mediaKey || node.directPath)
  if (isMediaMime && hasDl) {
    const kind = node.mtype === 'stickerMessage' ? 'sticker' : mt.startsWith('image/') ? 'image' : mt.startsWith('video/') ? 'video' : mt.startsWith('audio/') ? 'audio' : 'document'
    return { media: node, kind, caption: node.caption || '', fileName: node.fileName || '', mimetype: mt, ptt: !!node.ptt }
  }
  for (const key of Object.keys(node)) {
    if (key === 'jpegThumbnail' || key === 'thumbnail' || key === 'thumbnailDirectPath') continue
    const f = findMediaDeep(node[key], depth + 1)
    if (f) return f
  }
  return null
}

async function sendViewOnceMedia(ctx, buf, kind, caption, fileName, mimetype, ptt) {
  const brandCaption = `👁️ View-Once Revealed — ${global.botname || BRAND}`
  if (kind === 'image') await ctx.send({ image: buf, caption: caption || brandCaption })
  else if (kind === 'video') await ctx.send({ video: buf, caption: caption || brandCaption })
  else if (kind === 'audio') await ctx.send({ audio: buf, mimetype: mimetype || 'audio/mp4', ptt: !!ptt })
  else if (kind === 'sticker') await ctx.send({ sticker: buf })
  else if (kind === 'document') await ctx.send({ document: buf, fileName: fileName || 'viewonce', mimetype: mimetype || undefined, caption: caption || brandCaption })
  else await ctx.send({ document: buf, fileName: fileName || 'viewonce.bin', caption: caption || brandCaption })
  return true
}

function installViewOnceCache(sock) {
  if (!sock || sock.__abdulVvCache) return
  sock.__abdulVvCache = true
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    try {
      if (type !== 'notify') return
      for (const msg of messages) {
        const chat = msg.key?.remoteJid
        if (!chat || !msg.key?.id) continue
        if (chat === 'status@broadcast' || chat.endsWith('@newsletter')) continue
        if (!isViewOnceMessage(msg.message)) continue
        const { content, mtype } = unwrapMessage(msg.message)
        const kind = vvMediaKind(mtype)
        if (!kind || !content) continue
        if (global.vvCache.size > 500) {
          const first = global.vvCache.keys().next().value
          if (first) { const old = global.vvCache.get(first); if (old?.mediaFile) { try { fs.unlinkSync(old.mediaFile) } catch (_) {} } global.vvCache.delete(first) }
        }
        const entry = { mediaFile: null, mediaKind: kind, time: Date.now() }
        global.vvCache.set(`${chat}_${msg.key.id}`, entry)
        cacheVvMedia(chat, msg.key.id, content, mtype).then((p) => { if (p) entry.mediaFile = p }).catch(() => {})
      }
    } catch (_) {}
  })
}

async function vvCommand(ctx) {
  const q = ctx.m.quoted
  if (!q) return ctx.reply(`Usage: kisi view-once message par reply kar ke *${ctx.prefix}vv* likhein.`)
  const findMedia = (node, depth = 0) => {
    if (!node || typeof node !== 'object' || depth > 6) return null
    if (node.mtype && typeof node.mtype === 'string' && node.mtype.endsWith('Message') && !['viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension', 'ephemeralMessage', 'documentWithCaptionMessage'].includes(node.mtype)) {
      if (node.url || node.mediaKey || node.directPath || node.fileSha256) {
        return { media: node, kind: node.mtype.replace('Message', ''), caption: node.caption || '', fileName: node.fileName || '', mimetype: node.mimetype || '', ptt: !!node.ptt }
      }
    }
    const t = getContentType(node)
    if (t && t.endsWith('Message') && !['viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension', 'ephemeralMessage', 'documentWithCaptionMessage'].includes(t)) {
      const media = node[t]
      if (!media || typeof media !== 'object') return null
      return { media, kind: t.replace('Message', ''), caption: media.caption || '', fileName: media.fileName || '', mimetype: media.mimetype || '', ptt: !!media.ptt }
    }
    for (const key of ['ephemeralMessage', 'viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension', 'documentWithCaptionMessage']) {
      if (node[key]?.message) { const found = findMedia(node[key].message, depth + 1); if (found) return found }
    }
    if (node.message && typeof node.message === 'object') { const found = findMedia(node.message, depth + 1); if (found) return found }
    return null
  }
  try {
    let found = findMedia(q) || findMediaDeep(q)
    if (!found && typeof ctx.m.getQuotedObj === 'function') {
      try { const full = await ctx.m.getQuotedObj(); if (full) found = findMedia(full) || findMedia(full.msg) || findMediaDeep(full) || findMediaDeep(full.msg) } catch (_) {}
    }
    if (!found) {
      const chatId = q?.chat || q?.key?.remoteJid || ctx.m?.key?.remoteJid
      const msgId = q?.id || q?.key?.id
      let cached = findCachedMedia(chatId, msgId)
      if (!cached?.buf?.length) { try { await sleep(2000) } catch (_) {}; cached = findCachedMedia(chatId, msgId) }
      if (cached?.buf?.length) { await sendViewOnceMedia(ctx, cached.buf, cached.kind, '', '', '', false); return }
      return ctx.reply('❌ Is message mein koi view-once media nahi mila. View-once photo/video/voice par reply kar ke dobara try karein.')
    }
    const { media, kind, caption, fileName, mimetype, ptt } = found
    let mediaSrc = null, tmpFile = null
    try {
      const stream = await downloadContentFromMessage(media, kind)
      tmpFile = dlTmpPath(kind === 'video' ? 'mp4' : kind === 'image' ? 'jpg' : kind === 'audio' ? 'ogg' : 'bin')
      const ws = fs.createWriteStream(tmpFile)
      let total = 0, tooBig = false
      await new Promise((resolve, reject) => {
        stream.on('data', (c) => { total += c.length; if (total > DL_MAX_BYTES) { tooBig = true; try { stream.destroy() } catch (_) {}; reject(new Error('TOO_BIG')) } })
        stream.on('error', reject); ws.on('error', reject); ws.on('finish', resolve); stream.pipe(ws)
      })
      if (!tooBig && total > 0) mediaSrc = fs.createReadStream(tmpFile)
      else { rmTmp(tmpFile); tmpFile = null }
    } catch (_) { if (tmpFile) { rmTmp(tmpFile); tmpFile = null } }
    if (!mediaSrc) mediaSrc = readCachedViewOnceMedia(ctx, q, kind)
    if (!mediaSrc || (Buffer.isBuffer(mediaSrc) && !mediaSrc.length)) return ctx.reply('❌ View-once media download nahi ho saka. Dobara try karein.')
    try { await sendViewOnceMedia(ctx, mediaSrc, kind, caption, fileName, mimetype, ptt) }
    finally { if (tmpFile) rmTmp(tmpFile) }
  } catch (e) { await ctx.reply(`❌ ${e.message}`) }
}

module.exports = { vvCommand, installViewOnceCache, isViewOnceMessage, unwrapMessage, vvMediaKind, cacheVvMedia, findCachedMedia }
