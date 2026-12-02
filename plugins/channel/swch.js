// cr: Abdul MD
// .swch — Status Saluran (Channel Status). Sistem sama seperti .swgc (status group), tujuannya saluran.
//   .swch text                      -> status text (warna acak)
//   .swch text | biru               -> status text warna biru
//   reply/bhejein tasveer/video + .swch caption
//   reply audio + .swch             -> awaz note
//   .swch <link saluran> text       -> ke saluran lain (default: saluran se .setch)
//   .swch check karein                       -> check karein kemampuan bot & izin saluran
const ch = require('../../lib/channels')
const cs = require('../../lib/channelstatus')
const { getMedia, getQuotedText } = require('../../lib/utils')
const { panel } = require('../../lib/uitext')

module.exports = {
  name: 'swch',
  command: ['swch', 'statusch', 'statussaluran', 'upswch', 'postch', 'updatech'],
  category: 'channel',
  emoji: '📣',
  desc: 'Status saluran (text berwarna, tasveer, video, audio) seperti swgc tapi ke liye saluran',
  usage: '[link saluran] <text> [| warna] | bhejein/reply media | check karein',
  owner: true,
  run: async ({ sock, msg, body, prefix, reply }) => {
    let raw = String(body || '').replace(/^\S+\s*/, '')
    try {
      const word = raw.trim().split(/\s+/)[0]?.toLowerCase()
      const cap = cs.capabilities(sock)

      if (word === 'cek' || word === 'check') {
        const cur = ch.getCurrent()
        let izin = 'tidak dicek (bot belum punya newsletterCanPostStatus)'
        if (cur && cap.canPost) {
          const p = await cs.check(sock, cur.id)
          izin = p?.error ? `nakaam check karein: ${p.error}` : p?.canPost ? 'boleh' : 'tidak boleh'
        }
        return reply(panel('CEK STATUS SALURAN', [
          { head: '📡 *KEMAMPUAN BOT*', lines: [`Bhejein status saluran : ${cap.status ? 'ada' : 'TIDAK ADA'}`, `Check karein izin status : ${cap.canPost ? 'ada' : 'tidak ada'}`, `List status : ${cap.list ? 'ada' : 'tidak ada'}`] },
          { head: '📌 *SALURAN TUJUAN*', lines: cur ? [`Naam : ${cur.name}`, `Peran bot : ${cur.role ? cur.role.toLowerCase() : 'tidak diketahui'}`, `Izin status : ${izin}`] : [`Abhi nahi diatur. Istemal karein ${prefix}setch <link saluran>`] }
        ], { tip: cap.status ? '💡 Siap memposting status saluran.' : '💡 Update paket baileys supaya status saluran bisa dikirim.' }))
      }

      // mode post biasa (opsional, agar baileys abhi nahi punya API status)
      let allowPlain = false
      if (word === 'post') { allowPlain = true; raw = raw.replace(/^\S+\s*/, '') }

      const t = await ch.pickTarget(sock, raw)
      let media = null
      try { media = await getMedia(sock, msg, ['imageMessage', 'videoMessage', 'audioMessage']) }
      catch (err) { console.log('[CH] swch download karein media:', err.message); return reply('Nakaam download kar raha media. Koshish karein bhejein ulang tasveer/videonya.') }

      // pecah "text | warna"
      const parts = t.rest.split('|').map((v) => v.trim()).filter(Boolean)
      let text = ''
      let colorName = ''
      for (const p of parts) {
        if (!colorName && cs.COLORS[p.toLowerCase()] && text) colorName = p.toLowerCase()
        else text = text ? `${text} | ${p}` : p
      }

      let kind
      const opts = { allowPlain }
      if (media) {
        if (media.type === 'imageMessage') { kind = 'image'; opts.buffer = media.buffer; opts.caption = text }
        else if (media.type === 'videoMessage') { kind = 'video'; opts.buffer = media.buffer; opts.caption = text }
        else { kind = 'audio'; opts.buffer = await cs.toVN(media.buffer) }
      } else {
        text = text || getQuotedText(msg) || ''
        if (!text) {
          return reply(panel('STATUS SALURAN', [
            { head: '📖 *CARA PAKAI*', lines: [`${prefix}swch <text> → status text`, `${prefix}swch <text> | biru → chunein warna`, `Bhejein/reply tasveer ya video + ${prefix}swch <caption>`, `Reply audio + ${prefix}swch → awaz note`, `${prefix}swch <link saluran> <text> → saluran lain`, `${prefix}swch check karein → check karein kemampuan & izin`] },
            { head: '🎨 *WARNA*', lines: [cs.colorNames().join(', ')], plain: true }
          ], { tip: ch.getCurrent() ? `💡 Tujuan waqt ye: ${ch.getCurrent().name}` : `💡 Atur tujuan dulu: ${prefix}setch <link saluran>` }))
        }
        if (text.length > 2000) return reply('Text terlalu panjang (maks 2000 karakter).')
        kind = 'text'; opts.text = text; opts.color = cs.pickColor(colorName)
      }

      ch.assertCanPost(t)
      const r = await cs.post(sock, t.id, kind, opts)
      const label = { text: 'teks', image: 'gambar', video: 'video', audio: 'audio' }[kind]
      if (r.mode === 'status') return reply(`✅ Status saluran (${label}) terkirim ke *${t.name}*.${r.id ? `\nID status: ${r.id}` : ''}\nTampil 24 ghanta.`)
      return reply(`✅ Terkirim sebagai *post biasa* (${label}) di saluran *${t.name}*.\nCatatan: ye nahi hai Status Saluran kyunke baileys di bot abhi nahi punya feature statusnya.`)
    } catch (err) {
      console.log('[CH] swch:', err.message)
      await reply(`❌ ${ch.explain(err)}`)
    }
  }
}
