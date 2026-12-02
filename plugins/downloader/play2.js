// cr: Abdul MD
// =====================================================================
//  play2 — pemutar musik RICH (kartu HTML) by Haimiya — tema TINTA (hitam-putih komik + tinta donghua)
//
//  .play2 <unwan gana | link youtube>
//
//  • Gana langsung bunyi di mein kartu (audio DITANAM di kartu, baghair tunnel/server) + seek, ±10 second, ulang, mute
//  • Lirik karaoke SINKRON (LRC se lrclib.net): baris on menyala hitam, ketuk baris = loncat ke situ
//  • Sumber audio jo rusak (nahi hai audio) automatic dilewati -> nahi maujood hai dobara "Audio nakaam: EncodingError"
//
//  Settings opsional di settings.js:
//    global.play2 = { clipSec: 30, kbps: 0, maxKB: 48, fallbackAudio: false, textDelay: 1.2 }
//      clipSec = second cuplikan di kartu (default 30 -> kartu ringan & tez terkirim; 0 = gana Bhara hua, kartu jadi BERAT aur sering sirf unwan jo muncul)
//      maxKB   = limit ukuran audio di kartu, mein KB mentah pehle base64 (default 48 -> ±64 KB di kartu; makin besar makin berat)
//      fallbackAudio = true -> bhejein bhi audio biasa (gana bhara hua) baad kartu -> cara aman dengar gana lengkap baghair bikin kartu berat
// =====================================================================
'use strict'

const lazy = (p) => { try { return require(p) } catch { return null } }
const richui = lazy('../../lib/richui')
const lm = require('../../lib/livemedia')
const { buildCard } = require('../../lib/livecard')
const { splitTitle, findVideo, getAudio, makeClip, getCover, getLyrics, toSec } = lm

// default ringan: cuplikan 30 second, audio dibatasi ±48 KB mentah (kartu HTML zyada besar se wo cenderung macet / sirf unwan jo tampil di WhatsApp)
const cfg = () => Object.assign({ clipSec: 30, kbps: 0, maxKB: 48, fallbackAudio: true }, global.play2 || {})

// ---------------------------------------------------------------- mode text: sampul + gana + lirik "live"
// Lirik bheja gaya sebagai satu paigham jo DI-EDIT mengikuti second gana (dihitung sejak audio terkirim).
// Kyunke di mode text nahi maujood hai pemutar, waktunya perkiraan: tekan play begitu audio dakhil hon.
async function textMode({ sock, msg, from, video, track, artist, cover, audioBuf, lyrics, fullSec }) {
  const name = track || video.title
  const caption = `*${name}*\n${artist || video.channel}${video.duration ? ` • ${video.duration}` : ''}\n\nLirik: ${{ sync: 'sinkron (pesan di bawah ikut berganti)', plain: 'teks biasa', none: 'tidak ditemukan' }[lyrics.mode]}`
  if (cover) await sock.sendMessage(from, { image: Buffer.from(cover.split(',')[1], 'base64'), caption }, { quoted: msg })
  else await sock.sendMessage(from, { text: caption }, { quoted: msg })

  await sock.sendMessage(from, { audio: audioBuf, mimetype: 'audio/mpeg', ptt: false, fileName: `${name.slice(0, 80)}.mp3` }, { quoted: msg })
  const t0 = Date.now()
  const L = lyrics.lines

  if (lyrics.mode === 'plain') {
    const txt = L.map((x) => x.s).join('\n').replace(/\n{3,}/g, '\n\n').slice(0, 3500)
    return sock.sendMessage(from, { text: `*LIRIK*\n\n${txt}` })
  }
  if (lyrics.mode !== 'sync') return sock.sendMessage(from, { text: 'Lirik nahi mila ke liye gana ye.' })

  const render = (i) => {
    const g = (k) => (L[k] && L[k].s) || ''
    const rows = []
    if (g(i - 1)) rows.push(`_${g(i - 1)}_`)
    rows.push(`*▶ ${g(i) || '♪'}*`)
    for (const k of [i + 1, i + 2]) if (g(k)) rows.push(g(k))
    return `*LIRIK* • ${name}\n\n${rows.join('\n')}`
  }
  const sent = await sock.sendMessage(from, { text: `*LIRIK* • ${name}\n\nTekan play par audio di atas, lirik ikut berjalan...` })
  const delay = Number((global.play2 || {}).textDelay) || 1.2 // second, perkiraan purana audio sampai terbuka
  let shownIdx = -1, lastEdit = 0
  await new Promise((resolve) => {
    const iv = setInterval(async () => {
      const t = (Date.now() - t0) / 1000 - delay
      if (t > (fullSec || L[L.length - 1].t + 15) + 10) { clearInterval(iv); return resolve() }
      let i = -1
      for (let k = 0; k < L.length && L[k].t <= t; k++) i = k
      if (i < 0 || i === shownIdx || Date.now() - lastEdit < 2200) return
      shownIdx = i; lastEdit = Date.now()
      try { await sock.sendMessage(from, { text: render(i), edit: sent.key }) } catch (e) { console.log('[PLAY2] edit lirik nakaam:', e.message) }
    }, 400)
  })
}

// ---------------------------------------------------------------- command
module.exports = {
  name: 'play2',
  command: ['play2'],
  category: 'downloader',
  desc: 'Pemutar Music rich: gana langsung nyala di kartu + lirik sinkron',
  usage: '<unwan gana | link youtube>',
  run: async ({ sock, msg, from, args, prefix, react, reply }) => {
    const query = args.join(' ').trim()
    if (!query) return reply(`Daalein unwan gana.\nMisaal: ${prefix}play2 cinta bawa duka`)
    const c = cfg()
    react && react('⏳')
    try {
      const video = await findVideo(query)
      const { artist, track } = splitTitle(video.title, video.channel)
      const fullSec = toSec(video.duration)
      const richOk = !!(richui && richui.sendHtml)
      const toClip = (b) => makeClip(b, Number(c.clipSec) > 0 ? Math.max(20, Number(c.clipSec)) : 0, Number(c.kbps) > 0 ? Math.max(12, Number(c.kbps)) : 0, Number(c.maxKB) > 0 ? Number(c.maxKB) : 640)
      const [got, cover, lyrics] = await Promise.all([
        getAudio(video, richOk ? toClip : null),
        getCover(video.id).catch(() => ''),
        getLyrics(video).catch(() => ({ mode: 'none', lines: [] }))
      ])
      const audioBuf = got.buf
      let shown = false
      if (richOk) {
        const clip = got.out
        const title = lyrics.title || track || video.title
        const html = buildCard({
          kind: 'audio', source: 'PLAY', title, artist: lyrics.artist || artist || video.channel, cover,
          media: clip ? `data:${clip.mime};base64,${clip.data.toString('base64')}` : '',
          fullSec, clipSec: clip ? clip.sec : 0, lyrics,
          note: clip && fullSec && clip.sec < fullSec - 3 ? `Cuplikan ${lm.mmss(clip.sec)} dari ${lm.mmss(fullSec)}` : '',
          searchCmd: `${prefix}play2`,
          actions: [{ label: 'Bhejein AUDIO KE CHAT', cmd: `${prefix}ytmp3 ${video.url}`, id: 'dl' }]
        })
        try {
          await richui.sendHtml(sock, from, html, `Play ${track || video.title}`)
          shown = true
        } catch (e) {
          console.log('[PLAY2] kartu nakaam terkirim:', e)
          const mb = (Buffer.byteLength(html) / 1048576).toFixed(1)
          await reply(`Kartu nakaam terkirim (ukuran kartu ${mb} MB): ${e.message}\nKalau kyunke terlalu besar, atur global.play2 = { kbps: 64 } (ya 32) di settings.js.`).catch(() => {})
        }
        if (shown && c.fallbackAudio === true) {
          await sock.sendMessage(from, { audio: audioBuf, mimetype: 'audio/mpeg', fileName: `${(track || video.title).slice(0, 80)}.mp3` }, { quoted: msg })
        }
      }
      if (!shown) await textMode({ sock, msg, from, video, track, artist, cover, audioBuf, lyrics, fullSec })
      react && react('✅')
    } catch (err) {
      console.log('[PLAY2]', err)
      react && react('❌')
      reply(`Nakaam memutar gana: ${err.message || err}`)
    }
  }
}
