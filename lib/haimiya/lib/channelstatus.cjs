// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Pembantu Status Saluran (.swch) — diadaptasi dari Abdul MD (lib/channelstatus.js + lib/channels.js)
 * dan disesuaikan dengan Baileys di Haimiya (newsletter.sendStatus / sendNewsletterStatus).
 */
'use strict'

const { PassThrough } = require('stream')

class ChannelError extends Error {}

const COLORS = { biru: '#34B7F1', hijau: '#25D366', kuning: '#FFD700', jingga: '#FF8C00', merah: '#FF3B30', ungu: '#9C27B0', abu: '#9E9E9E', cyan: '#00BCD4' }
const colorNames = () => Object.keys(COLORS)
const pickColor = (name, fallback) => {
  const n = String(name || '').toLowerCase()
  if (COLORS[n]) return COLORS[n]
  if (fallback) return fallback
  const all = Object.values(COLORS)
  return all[Math.floor(Math.random() * all.length)]
}

// Link: https://whatsapp.com/channel/<kode>  |  ID: 1203630xxxxx@newsletter
function parseRef(input) {
  const s = String(input || '').trim()
  let m = s.match(/whatsapp\.com\/channel\/([A-Za-z0-9_-]+)/i)
  if (m) return { type: 'invite', code: m[1] }
  m = s.match(/^(\d{8,25})@newsletter$/i)
  if (m) return { type: 'jid', jid: `${m[1]}@newsletter` }
  return null
}

const textOf = (v) => (v && typeof v === 'object' ? v.text ?? '' : v ?? '')

async function metadata(sock, ref) {
  if (typeof sock.newsletterMetadata !== 'function') throw new ChannelError('Versi Baileys di bot ini belum punya fitur saluran (newsletterMetadata).')
  const md = ref.type === 'jid'
    ? await sock.newsletterMetadata('jid', ref.jid, 'GUEST')
    : await sock.newsletterMetadata('invite', ref.code)
  if (!md || !md.id) throw new ChannelError('Saluran tidak ditemukan. Periksa link atau ID-nya.')
  const vm = md.viewer_metadata || {}
  return {
    id: md.id,
    name: String(textOf(md.name) || textOf(md.thread_metadata?.name) || md.id),
    role: String(vm.role || vm.view_role || md.role || '').toUpperCase()
  }
}

const isAdminRole = (role) => role === 'OWNER' || role === 'ADMIN'

function capabilities(sock) {
  return {
    status: !!(sock.newsletter && typeof sock.newsletter.sendStatus === 'function') || typeof sock.sendNewsletterStatus === 'function',
    canPost: typeof sock.newsletterCanPostStatus === 'function',
    metadata: typeof sock.newsletterMetadata === 'function'
  }
}

// Bhejein status lewat API jo tersedia di Baileys terpasang
async function sendStatus(sock, jid, payload, opts) {
  if (sock.newsletter && typeof sock.newsletter.sendStatus === 'function') return sock.newsletter.sendStatus(jid, payload, opts)
  if (typeof sock.sendNewsletterStatus === 'function') return sock.sendNewsletterStatus(jid, payload, opts)
  let b = null
  try { b = require('@whiskeysockets/baileys') } catch {}
  if (b && typeof b.sendNewsletterStatus === 'function') return b.sendNewsletterStatus(sock, jid, payload, opts)
  throw new ChannelError('Baileys yang terpasang belum punya API status saluran (sendNewsletterStatus). Update paket baileys.')
}

// check karein izin agar Baileys menyediakan; null = nahi sakta hai dicek
async function check(sock, jid) {
  if (typeof sock.newsletterCanPostStatus !== 'function') return null
  try { return await sock.newsletterCanPostStatus(jid) } catch (e) { return { error: e.message || String(e) } }
}

// audio apa pun -> awaz note ogg/opus
async function toVN(buffer) {
  const ffmpeg = require('fluent-ffmpeg')
  return new Promise((resolve, reject) => {
    const input = new PassThrough()
    const output = new PassThrough()
    const chunks = []
    input.end(buffer)
    ffmpeg(input).noVideo().audioCodec('libopus').format('ogg').on('error', reject).on('end', () => resolve(Buffer.concat(chunks))).pipe(output)
    output.on('data', (c) => chunks.push(c))
  })
}

function explain(err) {
  const m = String((err && (err.message || err)) || 'error tidak diketahui')
  if (err instanceof ChannelError) return m
  if (/not-authorized|forbidden|\b40[13]\b|unauthorized/i.test(m)) return 'Akun bot tidak punya izin di saluran ini (harus pemilik/admin saluran).'
  if (/\b404\b|not-found|item-not-found/i.test(m)) return 'Saluran tidak ditemukan. Periksa link/ID-nya.'
  return m
}

module.exports = { ChannelError, COLORS, colorNames, pickColor, parseRef, metadata, isAdminRole, capabilities, sendStatus, check, toVN, explain }
