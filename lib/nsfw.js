// cr: Abdul MD
// lib/nsfw.js — NSFW 18+ Access Control + Multi-API Reliable Media Fetcher
'use strict'
const axios = require('axios')
const st = require('./jstore.js').open('nsfw_cfg', { globalEnabled: true, groups: {} })

function isAllowed(from, isGroup, isOwner) {
  if (isOwner) return { ok: true }
  if (!st.data.globalEnabled) return { ok: false, reason: '🔞 NSFW category abhi Owner ki taraf se band hai.' }
  if (isGroup && !st.data.groups[from]) return { ok: false, reason: '🔞 Is group mein NSFW band hai.\nAdmin ya Owner *.nsfw on* bhej kar ON kar sakte hain.' }
  return { ok: true }
}
function setGroup(jid, val) { st.data.groups[jid] = !!val; st.save(); return st.data.groups[jid] }
function setGlobal(val) { st.data.globalEnabled = !!val; st.save(); return st.data.globalEnabled }
function status(from, isGroup) { return { global: !!st.data.globalEnabled, group: isGroup ? !!st.data.groups[from] : true } }

async function fetchMediaUrl(urls) {
  const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36' }
  for (const fn of urls) {
    try {
      const mediaUrl = await fn()
      if (!mediaUrl || !/^https?:\/\//i.test(mediaUrl)) continue
      const r = await axios.get(mediaUrl, { responseType: 'arraybuffer', headers: UA, timeout: 20000 })
      const buf = Buffer.from(r.data)
      if (buf.length > 2000) return { buf, url: mediaUrl, contentType: String(r.headers['content-type'] || '') }
    } catch {}
  }
  return null
}

async function getWaifuPics(type) { const r = await axios.get(`https://api.waifu.pics/nsfw/${type}`, { timeout: 12000 }); return r.data?.url }
async function getWaifuIm(tag) { const r = await axios.get(`https://api.waifu.im/search?is_nsfw=true&included_tags=${encodeURIComponent(tag)}`, { timeout: 12000 }); return r.data?.images?.[0]?.url }
async function getNekobot(type) { const r = await axios.get(`https://nekobot.xyz/api/image?type=${encodeURIComponent(type)}`, { timeout: 12000 }); return r.data?.message }

module.exports = { isAllowed, setGroup, setGlobal, status, st, fetchMediaUrl, getWaifuPics, getWaifuIm, getNekobot }
