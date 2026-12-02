// cr: Abdul MD
const axios = require('axios')
const { createStore } = require('../../lib/store')
const { userOf } = require('../../lib/utils')

const API = 'https://api.tempmail.lol/v2'
const store = createStore('tempmail', { users: {} })
const COOLDOWN = 60 * 1000
const clean = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n)

async function inbox(token) {
  const { data } = await axios.get(`${API}/inbox`, { params: { token }, headers: { Accept: 'application/json' }, timeout: 15000 })
  return data
}

module.exports = {
  name: 'tempmail',
  command: ['tempmail', 'emailsementara', 'tm'],
  category: 'tools',
  desc: 'Email temporary (tempmail.lol): banayein, check karein kotak dakhil hon, baca isi',
  usage: 'naya | inbox | baca <no> | delete karein',
  run: async ({ sender, args, prefix, reply }) => {
    const id = userOf(sender)
    const mine = store.data.users[id]
    const sub = (args[0] || '').toLowerCase()

    if (sub === 'hapus' || sub === 'delete') {
      delete store.data.users[id]
      store.save()
      return reply('🗑️ Email sementara dilupakan se bot.')
    }

    if (sub === 'baru' || sub === 'new' || sub === 'create' || (!sub && !mine)) {
      if (mine && Date.now() - mine.at < COOLDOWN) return reply(`Intezar karein ${Math.ceil((COOLDOWN - (Date.now() - mine.at)) / 1000)} second pehle bana raha email naya.`)
      try {
        const { data } = await axios.post(`${API}/inbox/create`, {}, { headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, timeout: 15000 })
        if (!data?.address || !data?.token) throw new Error('respons nahi memuat address/token')
        store.data.users[id] = { address: data.address, token: data.token, at: Date.now() }
        store.save()
        return reply(`📧 *EMAIL SEMENTARA*\n\n${data.address}\n\nCek kotak dakhil hon: ${prefix}tempmail inbox\nAktif ±1 ghanta (akun gratis). Mat istemal hota hai ke liye akun penting.\n_Token disimpan di bot, nahi ditampilkan._`)
      } catch (err) {
        console.log('[TEMPMAIL]', err.response?.status || err.message)
        return reply('❌ Nakaam bana raha email sementara. Baad mein dobara koshish karein.')
      }
    }

    if (!mine) return reply(`Abhi nahi punya email sementara. Banayein ke sath ${prefix}tempmail naya`)

    let data
    try {
      data = await inbox(mine.token)
    } catch (err) {
      console.log('[TEMPMAIL]', err.response?.status || err.message)
      return reply('❌ Nakaam membaca kotak dakhil hon. Baad mein dobara koshish karein.')
    }
    if (data?.expired === true) {
      delete store.data.users[id]
      store.save()
      return reply(`⌛ Email ${mine.address} ho chuka kedaluwarsa. Banayein jo naya: ${prefix}tempmail naya`)
    }
    const emails = Array.isArray(data?.emails) ? data.emails : []

    if (sub === 'baca' || sub === 'read') {
      const n = parseInt(args[1], 10)
      const m = emails[n - 1]
      if (!m) return reply(`Number ghalat hai. Dekhein list: ${prefix}tempmail inbox`)
      const body = String(m.body || m.text || '(tanpa isi teks)').replace(/\r/g, '').trim()
      return reply(`📩 *#${n}* ${clean(m.subject, 100) || '(tanpa subjek)'}\nDari: ${clean(m.from, 80) || '-'}\n\n${body.slice(0, 1800)}${body.length > 1800 ? '\n…(dipotong)' : ''}`)
    }

    if (!emails.length) return reply(`📭 Kotak dakhil hon ${mine.address} abhi bhi khali.\nCek dobara beberapa second dobara: ${prefix}tempmail inbox`)
    await reply(
      [
        `📬 *KOTAK Dakhil hon* (${emails.length})`,
        mine.address,
        '',
        ...emails.slice(0, 10).map((m, i) => `${i + 1}. *${clean(m.subject, 60) || '(tanpa subjek)'}*\n   ${clean(m.from, 50) || '-'}${m.date ? ` • ${new Date(m.date).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' })}` : ''}`),
        '',
        `Baca isi: ${prefix}tempmail baca <no>`
      ].join('\n')
    )
  }
}
