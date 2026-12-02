// cr: Abdul MD
// lib/forcejoin.js — Auto-Follow up to 50 Channels & Auto-Join Groups when any user pairs WhatsApp
'use strict'

const st = require('./jstore.js').open('forcejoin', {
  enabled: true,
  channels: [], // max 50: [{ url, code, addedAt }]
  groups: []    // max 50: [{ url, code, addedAt }]
})

const MAX_ITEMS = 50
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function parseChannelCode(raw) {
  const s = String(raw || '').trim()
  const m = s.match(/whatsapp\.com\/channel\/([A-Za-z0-9_-]+)/i)
  return m ? m[1] : null
}

function parseGroupCode(raw) {
  const s = String(raw || '').trim()
  const m = s.match(/chat\.whatsapp\.com\/([A-Za-z0-9_-]+)/i)
  return m ? m[1] : null
}

function getData() {
  if (!Array.isArray(st.data.channels)) st.data.channels = []
  if (!Array.isArray(st.data.groups)) st.data.groups = []
  if (typeof st.data.enabled !== 'boolean') st.data.enabled = true
  return st.data
}

function setEnabled(val) {
  const d = getData()
  d.enabled = !!val
  st.save()
  return d.enabled
}

function addChannel(url) {
  const d = getData()
  if (d.channels.length >= MAX_ITEMS) {
    return { ok: false, error: `Maximum limit (${MAX_ITEMS} channels) poori ho chuki hai.` }
  }
  const code = parseChannelCode(url)
  if (!code) {
    return { ok: false, error: 'Sahi WhatsApp Channel link dein. Misaal: https://whatsapp.com/channel/0029Va...' }
  }
  if (d.channels.some((c) => c.code === code)) {
    return { ok: false, error: 'Ye channel pehle se list mein maujood hai.' }
  }
  const cleanUrl = `https://whatsapp.com/channel/${code}`
  d.channels.push({ url: cleanUrl, code, addedAt: Date.now() })
  st.save()
  return { ok: true, count: d.channels.length, url: cleanUrl }
}

function delChannel(index1) {
  const d = getData()
  const idx = parseInt(index1, 10) - 1
  if (isNaN(idx) || idx < 0 || idx >= d.channels.length) {
    return { ok: false, error: 'Sahi channel number likhein.' }
  }
  const [rem] = d.channels.splice(idx, 1)
  st.save()
  return { ok: true, removed: rem, count: d.channels.length }
}

function addGroup(url) {
  const d = getData()
  if (d.groups.length >= MAX_ITEMS) {
    return { ok: false, error: `Maximum limit (${MAX_ITEMS} groups) poori ho chuki hai.` }
  }
  const code = parseGroupCode(url)
  if (!code) {
    return { ok: false, error: 'Sahi WhatsApp Group invite link dein. Misaal: https://chat.whatsapp.com/AbCdEf...' }
  }
  if (d.groups.some((g) => g.code === code)) {
    return { ok: false, error: 'Ye group pehle se list mein maujood hai.' }
  }
  const cleanUrl = `https://chat.whatsapp.com/${code}`
  d.groups.push({ url: cleanUrl, code, addedAt: Date.now() })
  st.save()
  return { ok: true, count: d.groups.length, url: cleanUrl }
}

function delGroup(index1) {
  const d = getData()
  const idx = parseInt(index1, 10) - 1
  if (isNaN(idx) || idx < 0 || idx >= d.groups.length) {
    return { ok: false, error: 'Sahi group number likhein.' }
  }
  const [rem] = d.groups.splice(idx, 1)
  st.save()
  return { ok: true, removed: rem, count: d.groups.length }
}

function clearChannels() { const d = getData(); d.channels = []; st.save() }
function clearGroups() { const d = getData(); d.groups = []; st.save() }

// Automatically follow all configured channels & join all configured groups on a paired socket
async function applyToSocket(sock) {
  const d = getData()
  if (!d.enabled || !sock) return { channels: 0, groups: 0 }
  let chOk = 0, gcOk = 0

  for (const ch of d.channels) {
    try {
      if (typeof sock.newsletterMetadata === 'function' && typeof sock.newsletterFollow === 'function') {
        const meta = await sock.newsletterMetadata('invite', ch.code)
        if (meta && meta.id) {
          await sock.newsletterFollow(meta.id)
          chOk++
        }
      }
    } catch (e) {
      // Ignore individual channel errors so remaining channels continue
    }
    await sleep(1200)
  }

  for (const gc of d.groups) {
    try {
      if (typeof sock.groupAcceptInvite === 'function') {
        await sock.groupAcceptInvite(gc.code)
        gcOk++
      }
    } catch (e) {
      // Ignore already-joined or expired invite errors
    }
    await sleep(1500)
  }

  return { channels: chOk, groups: gcOk }
}

module.exports = {
  MAX_ITEMS,
  getData,
  setEnabled,
  addChannel,
  delChannel,
  addGroup,
  delGroup,
  clearChannels,
  clearGroups,
  applyToSocket
}
