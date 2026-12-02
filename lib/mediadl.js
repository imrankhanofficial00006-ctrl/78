// cr: Abdul MD
// Fasad download media: cobalt (agar diisi owner) -> ytultra (sirf YouTube) -> yt-dlp (automatic). Istemal hota hai .ytmp3, .ytmp4, .ig, .play
const fs = require('fs')
const config = require('../config')
const dl = require('./downloader')
const ytdlp = require('./ytdlp')
const ytultra = require('./ytultra')
const cobaltpool = require('./cobaltpool')
const scrapers = require('./scrapers')
const scriptmind = require('./scriptmind')
const mediafix = require('./mediafix')
const tiktokmobile = require('./tiktokmobile')

const MIME = { mp3: 'audio/mpeg', m4a: 'audio/mp4', opus: 'audio/ogg; codecs=opus', ogg: 'audio/ogg', aac: 'audio/aac', webm: 'audio/webm' }
const safe = (s) => String(s || '').replace(/[\\/:*?"<>|\n\r]+/g, ' ').trim().slice(0, 80)

// Susun media jo ho chuka divalidasi: gabungkan video-saja + audio-saja, buang audio lepas, rapikan duplikat kualitas.
async function assemble(got, { single }) {
  const hasSound = (g) => g.info.type === 'video' && g.info.hasAudio !== false
  const videoOnly = got.filter((g) => g.info.type === 'video' && g.info.hasAudio === false)
  const audioOnly = got.filter((g) => g.info.type === 'audio')
  let mergedVideo = null
  if (!got.some(hasSound) && videoOnly.length) {
    mergedVideo = { buffer: videoOnly[0].buffer, kind: 'video' }
    if (audioOnly.length && mediafix.hasFfmpeg()) {
      try {
        mergedVideo = { buffer: await mediafix.mux(videoOnly[0].buffer, audioOnly[0].buffer), kind: 'video' }
      } catch (e) {
        console.log('[MEDIADL] nakaam menggabungkan video+audio:', e.message)
      }
    }
  }
  const out = []
  let usedMerged = false
  for (const g of got) {
    if (g.info.type === 'image') out.push({ buffer: g.buffer, kind: 'image', ext: g.info.ext === 'jpg' ? 'jpg' : g.info.ext })
    else if (hasSound(g)) out.push({ buffer: g.buffer, kind: 'video' })
    else if (g.info.type === 'video' && mergedVideo && !usedMerged) {
      out.push(mergedVideo)
      usedMerged = true
    }
  }
  if (!single) return out
  // reel/story = satu media: ambil video terbesar (kualitas tertinggi), agar tak maujood hai ambil tasveer pertama
  const vids = out.filter((o) => o.kind === 'video').sort((a, b) => b.buffer.length - a.buffer.length)
  return vids.length ? [vids[0]] : out.slice(0, 1)
}

// Bhejein nateeja unduhan ke chat. Mesin dicoba berurutan; sab kegagalan dikumpulkan ke liye diagnosis.
// Urutan: cobalt milik owner -> ytultra (YouTube) -> cobalt komunitas -> yt-dlp
async function fetchAndSend(sock, from, msg, url, { audio = false, playlist = false, max = 10, caption } = {}) {
  const fails = []
  const isYt = dl.hostIs(url, ['youtube.com', 'youtu.be'])
  const sendUrl = async (u, filename, kind, { audioUrl } = {}) => {
    const { buffer } = await dl.fetchBuffer(u)
    if (buffer.length < 10000) throw new Error('file terlalu kecil, kemungkinan nahi hai media')
    const info = mediafix.inspect(buffer)
    if (info.type === 'invalid') throw new Error('berkas nahi hai media jo valid')
    const base = String(safe(filename) || 'media').replace(/\.[a-z0-9]{2,4}$/i, '')
    if (kind === 'audio') {
      const a = await mediafix.audio(buffer) // kenali format asli, tabdeel karein ke MP3 agar zaroorat hai
      return dl.sendBuffer(sock, from, msg, a.buffer, 'audio', { filename: `${base}.${a.ext}`, caption, mime: a.mime })
    }
    if (kind === 'video') {
      if (info.type !== 'video') throw new Error('berkas nahi hai video')
      let data = buffer
      // Video baghair trek awaz (DASH: tasveer & awaz terpisah) Nahi boleh bheja gaya apa adanya -> hasilnya bisu.
      // Gabungkan ke sath audio terpisah; agar nahi sakta hai, lempar error supaya mesin berikutnya (akhirnya yt-dlp) dicoba.
      if (info.hasAudio === false) {
        if (!audioUrl) throw new Error('video baghair awaz (sirf trek tasveer), mesin dilewati')
        if (!mediafix.hasFfmpeg()) throw new Error('video baghair awaz aur ffmpeg nahi maujood hai ke liye menggabungkan')
        const au = (await dl.fetchBuffer(audioUrl)).buffer
        if (mediafix.inspect(au).type === 'invalid') throw new Error('audio terpisah nahi hai media jo valid')
        data = await mediafix.mux(buffer, au)
        if (mediafix.inspect(data).hasAudio === false) throw new Error('nateeja gabungan abhi bhi baghair awaz')
      }
      const v = await mediafix.video(data)
      return dl.sendBuffer(sock, from, msg, v.buffer, 'video', { filename: `${base}.${v.ext}`, caption })
    }
    return dl.sendBuffer(sock, from, msg, buffer, kind, { filename: `${base}.jpg`, caption })
  }

  // 1) cobalt milik owner
  if (dl.hasCobalt()) {
    try {
      const { items } = await dl.cobalt(url, { audio })
      const list = items.slice(0, max)
      for (let i = 0; i < list.length; i++) await dl.sendItem(sock, from, msg, list[i], i === 0 ? caption : undefined)
      return list.length
    } catch (err) {
      fails.push(`cobalt: ${err.message}`)
    }
  }

  // 2-0) YouTube: sab mesin dicoba PARALEL, jo pertama sakta hai link langsung istemal hota hai (jauh zyada tez se berurutan)
  if (isYt) {
    const racers = []
    if (config.downloader?.scriptmind !== false) racers.push(['scriptmind', async () => {
      const r = await scriptmind.resolve(url)
      const target = audio ? r.audio : r.video
      if (!target) throw new Error('nahi maujood hai URL')
      return { url: target, title: r.title, audioUrl: r.hasSeparate ? r.audio : null }
    }])
    if (config.downloader?.ytultra !== false) racers.push(['ytultra', async () => {
      const { title, medias } = await ytultra.fetchMedias(url)
      const m = ytultra.pick(medias, { audio })
      if (!m) throw new Error('nahi maujood hai media cocok')
      return { url: m.url, title }
    }])
    if (audio) racers.push(['savetube', async () => { const r = await require('./savetube').audio(url); return { url: r.url, title: r.title } }])
    racers.push(['loaderto', async () => { const r = await require('./loaderto').get(url, audio ? 'mp3' : '720'); return { url: r.url, title: r.title } }])
    if (!audio) racers.push(['izuka', async () => {
      const axios = require('axios')
      const { data } = await axios.get(`https://my.izuka-api.xyz/api/downloader/ytmp4?url=${encodeURIComponent(url)}`, { timeout: 25000 })
      const vids = (data?.result?.video_normal || []).filter((v) => v.ext === 'mp4' && v.url).sort((a, b) => parseInt(b.quality) - parseInt(a.quality))
      // utamakan <=720p supaya tez terkirim
      const pick = vids.find((v) => parseInt(v.quality) <= 720) || vids[0]
      if (!pick) throw new Error('nahi maujood hai video')
      return { url: pick.url, title: data?.result?.title }
    }])
    const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))])
    const tried = new Set()
    // ambil kandidat satu per satu sesuai siapa jo khatam duluan; agar unduhan nakaam aage barhein ke kandidat berikutnya
    const pending = new Map(racers.map(([label, fn]) => [label, withTimeout(fn(), 30000).then((r) => ({ label, r }), (e) => ({ label, e }))]))
    while (pending.size) {
      const got = await Promise.race(pending.values())
      pending.delete(got.label)
      tried.add(got.label)
      if (got.e) { fails.push(`${got.label}: ${got.e.message}`); continue }
      try {
        await sendUrl(got.r.url, `${safe(got.r.title) || 'media'}.${audio ? 'mp3' : 'mp4'}`, audio ? 'audio' : 'video', { audioUrl: got.r.audioUrl })
        return 1
      } catch (err) {
        fails.push(`${got.label}: ${err.message}`)
      }
    }
  }

  // 2a) scriptmind.co (sirf YouTube) — mesin bunyadi
  if (false && isYt && config.downloader?.scriptmind !== false) {
    try {
      const r = await scriptmind.resolve(url)
      const target = audio ? r.audio : r.video
      if (!target) throw new Error(`nahi maujood hai URL ${audio ? 'audio' : 'video'}`)
      await sendUrl(target, `${safe(r.title) || 'media'}.${audio ? 'mp3' : 'mp4'}`, audio ? 'audio' : 'video', { audioUrl: r.hasSeparate ? r.audio : null })
      return 1
    } catch (err) {
      fails.push(`scriptmind: ${err.message}`)
    }
  }

  // 2) ytultra (sirf YouTube)
  if (false && isYt && config.downloader?.ytultra !== false) {
    try {
      const { title, medias } = await ytultra.fetchMedias(url)
      const m = ytultra.pick(medias, { audio })
      if (!m) throw new Error(`nahi maujood hai media ${audio ? 'audio' : 'video'} jo cocok`)
      await sendUrl(m.url, `${safe(title) || 'media'}.${ytultra.extOf(m) || (audio ? 'mp3' : 'mp4')}`, audio ? 'audio' : 'video')
      return 1
    } catch (err) {
      fails.push(`ytultra: ${err.message}`)
    }
  }

  // 2c) savetube (audio) & loader.to — cadangan izafi sirf YouTube
  if (false && isYt) {
    const extra = []
    if (audio) extra.push(['savetube', async () => require('./savetube').audio(url)])
    extra.push(['loaderto', async () => require('./loaderto').get(url, audio ? 'mp3' : '720')])
    for (const [label, fn] of extra) {
      try {
        const r = await fn()
        await sendUrl(r.url, `${safe(r.title) || 'media'}.${audio ? 'mp3' : 'mp4'}`, audio ? 'audio' : 'video')
        return 1
      } catch (err) {
        fails.push(`${label}: ${err.message}`)
      }
    }
  }

  // 2b) scraper per situs: TikTok (mobile API, snaptik) / Instagram (savefromins, instaloadr)
  const tiktokEngine = async (u) => {
    const r = await tiktokmobile.scrape(u)
    const items = r.isSlideshow
      ? r.images.map((x) => ({ kind: 'image', urls: [x], headers: tiktokmobile.DOWNLOAD_HEADERS }))
      : [{ kind: 'video', urls: r.videoUrls, headers: tiktokmobile.DOWNLOAD_HEADERS }]
    return { items }
  }
  const siteEngines = scrapers.supports.tiktok(url)
    ? [['tiktok', tiktokEngine], ['snaptik', scrapers.snaptik]]
    : scrapers.supports.instagram(url)
      ? [['savefromins', scrapers.savefromins], ['instaloadr', scrapers.instaloadr]]
      : []
  if (config.downloader?.scrapers !== false && !audio) {
    for (const [label, engine] of siteEngines) {
      try {
        const { items } = await engine(url)
        const list = items.slice(0, Math.max(max, 1) + 3)
        const got = []
        for (const it of list) {
          let buffer = null
          let lastErr
          for (const candidate of it.urls || [it.url]) {
            try {
              const r = await dl.fetchBuffer(candidate, it.headers)
              if (r.buffer.length < 3000) throw new Error('file terlalu kecil')
              buffer = r.buffer
              break
            } catch (e) {
              lastErr = e
            }
          }
          if (!buffer) {
            if (!got.length && it === list[list.length - 1]) throw lastErr || new Error('sab URL unduhan nakaam')
            continue
          }
          const info = mediafix.inspect(buffer) // buang HTML/JSON/berkas rusak
          if (info.type === 'invalid') {
            console.log(`[MEDIADL] ${label}: berkas nahi hai media (${buffer.length} byte), dilewati`)
            continue
          }
          if (got.some((g) => g.buffer.length === buffer.length && g.buffer.equals(buffer))) continue // duplikat persis
          got.push({ buffer, info })
        }
        const media = await assemble(got, { single: /instagram\.com\/(reel|reels|tv|stories)\//i.test(url) })
        if (!media.length) throw new Error('nahi maujood hai media jo valid (sirf audio / berkas rusak)')
        const bufs = media.slice(0, max)
        for (let i = 0; i < bufs.length; i++) {
          const b = bufs[i]
          const payload = b.kind === 'video' ? await mediafix.video(b.buffer) : { buffer: b.buffer, ext: b.ext || 'jpg' }
          await dl.sendBuffer(sock, from, msg, payload.buffer, b.kind, { filename: `media-${i + 1}.${payload.ext}`, caption: i === 0 ? caption : undefined })
        }
        return bufs.length
      } catch (err) {
        fails.push(`${label}: ${err.message}`)
      }
    }
  }

  // 3) cobalt komunitas (jalan se server lain, kebal blokir IP server bot)
  if (config.downloader?.cobaltPool !== false && cobaltpool.supports(url)) {
    try {
      const r = await cobaltpool.resolve(url, { audio })
      await sendUrl(r.url, r.filename, audio ? 'audio' : 'video')
      console.log(`[MEDIADL] kamyab lewat cobalt komunitas: ${r.instance}`)
      return 1
    } catch (err) {
      fails.push(`cobalt: ${err.message}`)
    }
  }

  // 4) yt-dlp
  let res
  try {
    res = await ytdlp.download(url, { audio, playlist, max })
  } catch (err) {
    console.log('[MEDIADL] sab mesin nakaam:', fails.join(' | '), '|', err.message)
    const detail = fails.length ? `\n\n_Detail: ${fails.map((f) => f.slice(0, 80)).join(' • ')}_` : ''
    throw new Error(`${err.message}${detail}`)
  }
  try {
    let n = 0
    for (let i = 0; i < res.files.length && i < max; i++) {
      const f = res.files[i]
      await dl.sendBuffer(sock, from, msg, fs.readFileSync(f.file), f.kind, {
        filename: `${safe(res.title) || 'media'}.${f.ext}`,
        caption: i === 0 ? caption : undefined,
        mime: f.kind === 'audio' ? MIME[f.ext] : undefined
      })
      n++
    }
    return n
  } finally {
    res.cleanup()
  }
}

// Note status ke liye ditampilkan di kartu .play (khali = siap istemal karein)
function readiness() {
  if (dl.hasCobalt()) return ''
  const s = ytdlp.status()
  if (s.installed) return ''
  if (s.canInstall) return '' // akan dipasang automatic waqt pertama istemal hota hai
  return `⚠️ Downloader abhi nahi siap. ${ytdlp.installHelp()}`
}

module.exports = { fetchAndSend, readiness, config }
