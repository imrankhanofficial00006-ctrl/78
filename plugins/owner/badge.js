// cr: Abdul MD
// Feature owner/badge — kelola stiker badge. Tiap stiker punya jumlah bhejein sendiri (baghair limit).
//   reply stiker + .badge add 50   -> stiker wo bheja gaya 50x tiap paigham dakhil hon
//   reply stiker lain + .badge add 20 -> stiker wo 20x
const st = require('../../lib/badge')
const { getMedia, getContextInfo } = require('../../lib/utils')
const { normalizeMessageContent } = require('@whiskeysockets/baileys')

const react = (sock, from, msg, text) => sock.sendMessage(from, { react: { text, key: msg.key } }).catch(() => {})
const fmt = (n) => Number(n).toLocaleString('id-ID')

module.exports = {
  name: 'badge',
  command: ['badge', 'badgerealtime', 'badgecount'],
  category: 'owner',
  emoji: '🏷️',
  desc: 'Badge realtime: stiker badge automatic di tiap paigham dakhil hon, jumlah per stiker bebas (baghair limit)',
  usage: 'badge add <jumlah> (reply stiker) | badge set <no> <jumlah> | badge list | badge del <no> | badge reset | badgecount <jumlah> | badgerealtime on/off',
  owner: true,
  run: async ({ sock, msg, from, args, command, prefix, reply }) => {
    const d = st.data
    const help = () => reply(
`*BADGE REALTIME*
Status : ${d.enabled ? 'ON' : 'OFF'}
Stiker : ${fmt(d.list.length)} | Total bhejein/paigham : ${fmt(st.total())}

*Add karein stiker (reply stiker)*
• ${prefix}badge add 50 → stiker ye bahir niklein 50x
• ${prefix}badge add → istemal karein jumlah bawaan (${fmt(d.count)}x)
• ${prefix}badge 30 → badlein sab ke sath stiker ye (30x)

*Atur*
• ${prefix}badge set <no> <jumlah> → tabdeel karein jumlah stiker
• ${prefix}badge all <jumlah> → samakan sab stiker
• ${prefix}badgecount <jumlah> → jumlah bawaan
• ${prefix}badge list | del <no> | reset
• ${prefix}badgerealtime on/off`)

    if (command === 'badgerealtime') {
      const a = String(args[0] || '').toLowerCase()
      if (!['on', 'off'].includes(a)) return reply(`Badge Realtime: *${d.enabled ? 'ON' : 'OFF'}*\nStiker: ${fmt(d.list.length)} | Total bhejein/paigham: ${fmt(st.total())}\n\n${prefix}badgerealtime on / off`)
      const next = a === 'on'
      if (d.enabled === next) return reply(`Badge Realtime ho chuka ${next ? 'aktif' : 'nonaktif'}.`)
      if (next && !d.list.length) return reply(`Abhi nahi maujood hai stiker badge. Reply stiker ke sath *${prefix}badge add <jumlah>* dulu.`)
      d.enabled = next
      st.save()
      return reply(`Badge Realtime ${next ? 'diaktifkan' : 'dinonaktifkan'}.`)
    }

    if (command === 'badgecount') {
      if (String(args[0] || '').toLowerCase() === 'all') {
        const n = st.parseN(args[1])
        if (!n) return reply(`Misaal: ${prefix}badgecount all 25`)
        for (const it of d.list) it.n = n
        st.save()
        return reply(`Sab ${fmt(d.list.length)} stiker abhi bheja gaya ${fmt(n)}x per paigham.`)
      }
      const n = st.parseN(args[0])
      if (!n) return reply(`Jumlah bawaan abhi: *${fmt(d.count)}*\nDipakai oleh stiker jo abhi nahi punya jumlah sendiri.\n\nUbah: ${prefix}badgecount <jumlah>\nSamakan sab: ${prefix}badgecount all <jumlah>`)
      d.count = n
      st.save()
      return reply(`Jumlah bawaan jadi *${fmt(n)}x*. Stiker jo punya jumlah sendiri nahi berubah.`)
    }

    const sub = String(args[0] || '').toLowerCase()
    if (sub === 'help' || sub === 'bantuan') return help()

    if (sub === 'list') {
      if (!d.list.length) return reply('Abhi nahi maujood hai stiker badge.')
      return reply(`*Stiker badge (${fmt(d.list.length)})*\nTotal bhejein/paigham: ${fmt(st.total())}\n\n${d.list.map((x, i) => `${i + 1}. ${x.isAnimated ? 'Animasi' : 'Statis'} | ${fmt(st.countOf(x))}x | ${(Buffer.from(x.b64, 'base64').length / 1024).toFixed(1)} KB${x.n ? '' : ' (bawaan)'}`).join('\n')}\n\nUbah jumlah: ${prefix}badge set <no> <jumlah>\nHapus: ${prefix}badge del <no>`)
    }
    if (sub === 'reset') {
      d.list = []; d.enabled = false; d.buffer = ''; st.save()
      return reply('Sab stiker badge delete kiya gaya aur Badge Realtime dimatikan.')
    }
    if (sub === 'del' || sub === 'hapus') {
      const i = parseInt(args[1]) - 1
      if (!(i >= 0 && i < d.list.length)) return reply(`Number ghalat hai. Dekhein list: ${prefix}badge list`)
      d.list.splice(i, 1)
      if (!d.list.length) d.enabled = false
      st.save()
      return reply(`Stiker no ${i + 1} delete kiya gaya. Sisa: ${fmt(d.list.length)}.`)
    }
    if (sub === 'set' || sub === 'jumlah') {
      const i = parseInt(args[1]) - 1
      const n = st.parseN(args[2])
      if (!(i >= 0 && i < d.list.length) || !n) return reply(`Misaal: ${prefix}badge set 2 50\n(stiker no 2 bheja gaya 50x). Dekhein number: ${prefix}badge list`)
      d.list[i].n = n
      st.save()
      return reply(`Stiker no ${i + 1} abhi bheja gaya ${fmt(n)}x per paigham. Total: ${fmt(st.total())}.`)
    }
    if (sub === 'all' || sub === 'semua') {
      const n = st.parseN(args[1])
      if (!n) return reply(`Misaal: ${prefix}badge all 25`)
      for (const it of d.list) it.n = n
      st.save()
      return reply(`Sab ${fmt(d.list.length)} stiker abhi bheja gaya ${fmt(n)}x per paigham.`)
    }

    // add [jumlah]  |  [jumlah] (badlein sab)
    const add = sub === 'add' || sub === 'tambah'
    const nArg = add ? args[1] : args[0]
    const n = nArg === undefined ? null : st.parseN(nArg)
    if (nArg !== undefined && !n) return reply(`Jumlah zaroori hai number bulat 1 ke atas. Misaal: ${prefix}badge add 50`)
    const quoted = normalizeMessageContent(getContextInfo(msg)?.quotedMessage)
    if (!quoted?.stickerMessage) return help()
    await react(sock, from, msg, '⏱️')
    try {
      const media = await getMedia(sock, msg, ['stickerMessage'])
      if (!media?.buffer?.length) throw new Error('Download karne mein nakami hui file stiker.')
      const b64 = media.buffer.toString('base64')
      const isAnimated = !!media.info?.isAnimated
      let status
      const same = add ? d.list.find((x) => x.b64 === b64) : null
      if (same) { if (n) same.n = n; status = 'diperbarui' }
      else {
        const item = { b64, isAnimated }
        if (n) item.n = n
        if (add) d.list.push(item); else d.list = [item]
        status = add ? 'ditambah' : 'diganti'
      }
      d.buffer = ''; d.updatedAt = Date.now()
      st.save()
      await react(sock, from, msg, '✅')
      const cur = same || d.list[d.list.length - 1]
      return reply(`*Badge ${status}*\n\nTipe : ${isAnimated ? 'Animasi' : 'Statis'}\nJumlah stiker ye : ${fmt(st.countOf(cur))}x per paigham${n ? '' : ' (bawaan)'}\nTotal stiker : ${fmt(d.list.length)}\nTotal bhejein/paigham : ${fmt(st.total())}\n\n${prefix}badgerealtime on → on karein\n${prefix}badge add 20 (reply stiker lain) → add karein ke sath jumlah lain`)
    } catch (err) {
      await react(sock, from, msg, '❌')
      return reply(`Nakaam menyimpan badge: ${err.message}`)
    }
  }
}
