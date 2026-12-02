// cr: Abdul MD
// 7StarHD Movie Search & Downloader (.movie, .moviedl, .dlmovie, .7starhd, .latestmovies, .setmoviesite)
// Scrapes https://7starhd.domains/ (HTML + WordPress REST API fallback) using axios + cheerio
'use strict'

const fs = require('fs')
const os = require('os')
const path = require('path')
const crypto = require('crypto')
const axios = require('axios')
const cheerio = require('cheerio')
const jstore = require('../../lib/jstore.js')

const cfgStore = jstore.open('moviesite', {
  baseUrl: 'https://7starhd.domains'
})

const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36'
const MAX_WA_BYTES = 65 * 1024 * 1024 // 65 MB safe cap for WhatsApp + Railway RAM
const SEARCH_CACHE = new Map() // chatKey -> { time, items: [{ title, url, thumb }] }

function getBaseUrl() {
  const raw = process.env.MOVIE_SITE_URL || cfgStore.data?.baseUrl || 'https://7starhd.domains'
  return String(raw).trim().replace(/\/+$/, '')
}

function httpHeaders(referer) {
  return {
    'User-Agent': UA,
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    Referer: referer || getBaseUrl() + '/'
  }
}

function cleanText(s) {
  return String(s || '').replace(/\s+/g, ' ').trim()
}

function fmtSize(bytes) {
  const b = Number(bytes || 0)
  if (!b) return 'Unknown'
  if (b >= 1024 ** 3) return (b / 1024 ** 3).toFixed(2) + ' GB'
  if (b >= 1024 ** 2) return (b / 1024 ** 2).toFixed(1) + ' MB'
  return Math.round(b / 1024) + ' KB'
}

function isJunkPostUrl(url, baseHost) {
  if (!url || !/^https?:\/\//i.test(url)) return true
  const low = url.toLowerCase()
  if (low.includes('/category/') || low.includes('/tag/') || low.includes('/author/') || low.includes('/page/')) return true
  if (low.includes('/wp-content/') || low.includes('/wp-admin/') || low.includes('/wp-login') || low.includes('/feed')) return true
  if (/(dmca|privacy-policy|disclaimer|contact-us|how-to-download|about-us|#respond|#comments)/i.test(low)) return true
  try {
    const u = new URL(url)
    if (baseHost && !u.hostname.toLowerCase().includes(baseHost)) return true
    if (u.pathname === '/' || u.pathname.length < 4) return true
  } catch {
    return true
  }
  return false
}

function parseListingHtml(html, baseUrl) {
  const $ = cheerio.load(html)
  const baseHost = new URL(baseUrl).hostname.toLowerCase().replace(/^www\./, '')
  const items = []
  const seen = new Set()

  // Broad WordPress post-card selectors covering 7StarHD themes
  const containers = $('article, .post, .thumb, .item, .movie-item, .post-item, .entry, li.TPostMv, .list-item')
  containers.each((_, el) => {
    const $el = $(el)
    const a = $el.find('h2 a, h3 a, .entry-title a, .title a, a[title], a').first()
    const href = a.attr('href')
    if (!href) return
    let fullUrl = href
    try { fullUrl = new URL(href, baseUrl).href } catch { return }
    if (seen.has(fullUrl) || isJunkPostUrl(fullUrl, baseHost)) return

    const img = $el.find('img').first()
    const thumb = img.attr('data-src') || img.attr('data-lazy-src') || img.attr('src') || ''
    const title = cleanText(
      a.attr('title') ||
      $el.find('h2, h3, .entry-title, .title').first().text() ||
      img.attr('alt') ||
      a.text()
    )
    if (!title || title.length < 3) return
    seen.add(fullUrl)
    items.push({ title, url: fullUrl, thumb })
  })

  // Fallback: scan all anchor tags if theme uses non-standard wrapper
  if (!items.length) {
    $('a[href]').each((_, el) => {
      const $a = $(el)
      const href = $a.attr('href')
      if (!href) return
      let fullUrl = href
      try { fullUrl = new URL(href, baseUrl).href } catch { return }
      if (seen.has(fullUrl) || isJunkPostUrl(fullUrl, baseHost)) return
      const title = cleanText($a.attr('title') || $a.text() || $a.find('img').attr('alt'))
      if (!title || title.length < 6) return
      if (/^(next|prev|previous|home|menu|search|login|register)$/i.test(title)) return
      const img = $a.find('img').first()
      const thumb = img.attr('data-src') || img.attr('src') || ''
      seen.add(fullUrl)
      items.push({ title, url: fullUrl, thumb })
    })
  }

  return items.slice(0, 10)
}

async function search7StarHD(query) {
  const base = getBaseUrl()
  // 1. Primary: WordPress HTML search (/?s=query)
  try {
    const searchUrl = `${base}/?s=${encodeURIComponent(query)}`
    const r = await axios.get(searchUrl, { headers: httpHeaders(base + '/'), timeout: 18000, maxRedirects: 5 })
    const items = parseListingHtml(String(r.data || ''), base)
    if (items.length) return items
  } catch {}

  // 2. Fallback: WordPress REST API (/wp-json/wp/v2/posts?search=...)
  try {
    const apiUrl = `${base}/wp-json/wp/v2/posts?search=${encodeURIComponent(query)}&per_page=8`
    const r = await axios.get(apiUrl, { headers: httpHeaders(base + '/'), timeout: 15000 })
    if (Array.isArray(r.data) && r.data.length) {
      return r.data.map((p) => {
        const $t = cheerio.load(p.title?.rendered || '')
        const $c = cheerio.load(p.content?.rendered || '')
        const thumb = $c('img').first().attr('src') || ''
        return {
          title: cleanText($t.text()) || p.slug,
          url: p.link,
          thumb,
          wpContentHtml: p.content?.rendered || ''
        }
      })
    }
  } catch {}

  return []
}

async function fetchLatest7StarHD() {
  const base = getBaseUrl()
  const r = await axios.get(base + '/', { headers: httpHeaders(base + '/'), timeout: 18000, maxRedirects: 5 })
  return parseListingHtml(String(r.data || ''), base)
}

function extractLinksFromHtml(html, pageUrl) {
  const $ = cheerio.load(html)
  const baseHost = new URL(pageUrl).hostname.toLowerCase().replace(/^www\./, '')

  const title = cleanText(
    $('h1.entry-title, h1.post-title, h1').first().text() ||
    $('meta[property="og:title"]').attr('content') ||
    $('title').text()
  ).replace(/\s*\|\s*7StarHD.*$/i, '').trim()

  const content = $('.entry-content, .post-content, .single-content, article, main').first()
  const scope = content.length ? content : $('body')

  // Extract poster image
  let poster =
    $('meta[property="og:image"]').attr('content') ||
    scope.find('img.wp-post-image, img').first().attr('data-src') ||
    scope.find('img.wp-post-image, img').first().attr('src') ||
    ''
  if (poster && !/^https?:\/\//i.test(poster)) {
    try { poster = new URL(poster, pageUrl).href } catch { poster = '' }
  }

  // Extract movie details from post text
  const rawText = scope.text().replace(/\r/g, '\n')
  const pickMeta = (regex) => {
    const m = rawText.match(regex)
    return m ? cleanText(m[1]).slice(0, 90) : ''
  }
  const meta = {
    imdb: pickMeta(/IMDb\s*Rating\s*[:\-]\s*([^\n]+)/i),
    year: pickMeta(/(?:Release\s*(?:Date|Year)|Released)\s*[:\-]\s*([^\n]+)/i),
    lang: pickMeta(/Language\s*[:\-]\s*([^\n]+)/i),
    quality: pickMeta(/Quality\s*[:\-]\s*([^\n]+)/i),
    size: pickMeta(/Size\s*[:\-]\s*([^\n]+)/i),
    genre: pickMeta(/Genre[s]?\s*[:\-]\s*([^\n]+)/i),
    story: pickMeta(/(?:Storyline|Plot|Synopsis)\s*[:\-]\s*([^\n]+)/i)
  }

  // Extract download links with smart quality/label detection
  const links = []
  const seenHref = new Set()
  const SKIP_HOST_RE = /(facebook\.com|twitter\.com|x\.com|instagram\.com|pinterest\.com|reddit\.com|wa\.me|whatsapp\.com|imdb\.com|themoviedb\.org|wikipedia\.org|youtube\.com|youtu\.be|google\.com)/i
  const DL_HINT_RE = /(download|480p|720p|1080p|2160p|4k|300mb|400mb|500mb|700mb|gb|mb|g-?direct|gdflix|hubcloud|hubdrive|vcloud|filepress|gofile|pixeldrain|katdrive|mkv|mp4|watch|server|link|episode|ep\s*\d|s0\d|single|zip|batch|fast|instant)/i

  scope.find('a[href]').each((_, el) => {
    const $a = $(el)
    let href = ($a.attr('href') || '').trim()
    if (!href || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:')) return
    try { href = new URL(href, pageUrl).href } catch { return }
    if (seenHref.has(href)) return
    if (SKIP_HOST_RE.test(href)) return

    const lowHref = href.toLowerCase()
    const isInternal = lowHref.includes(baseHost)
    if (isInternal && (lowHref.includes('/category/') || lowHref.includes('/tag/') || lowHref.includes('/author/') || lowHref.includes('/page/') || /(dmca|privacy|disclaimer|contact|how-to-download)/i.test(lowHref))) {
      return
    }
    if (/\.(jpg|jpeg|png|gif|webp|svg|css|js)(\?|$)/i.test(lowHref)) return

    const anchorText = cleanText($a.text() || $a.attr('title') || $a.find('button, span').text())
    const parentText = cleanText($a.parent().text())
    const prevText = cleanText($a.parent().prev('h1, h2, h3, h4, h5, p, strong, div').text())
    const combinedContext = `${prevText} | ${parentText} | ${anchorText}`

    const isExternal = !isInternal
    const hasHint = DL_HINT_RE.test(combinedContext) || DL_HINT_RE.test(lowHref)
    if (!hasHint && !isExternal) return

    // Build a clean quality label
    const qMatch = combinedContext.match(/(480p|720p|1080p|2160p|4K|HEVC|10bit)/i)
    const szMatch = combinedContext.match(/(\d+(?:\.\d+)?\s*(?:MB|GB))/i)
    const epMatch = combinedContext.match(/(S\d+E\d+|Episode\s*\d+|Ep\s*\d+)/i)
    let label = anchorText
    if (!label || /^(download|click here|download now|download links?|link|watch online|g-direct|fast server)$/i.test(label)) {
      const parts = [epMatch?.[1], qMatch?.[1], szMatch?.[1], label || 'Download'].filter(Boolean)
      label = parts.join(' • ')
    } else if (qMatch && !label.toLowerCase().includes(qMatch[1].toLowerCase())) {
      label = `${qMatch[1]}${szMatch ? ' [' + szMatch[1] + ']' : ''} — ${label}`
    }

    seenHref.add(href)
    links.push({
      label: label.slice(0, 65),
      url: href,
      isDirectMedia: /\.(mp4|mkv|avi|mov|webm|zip)(\?|$)/i.test(lowHref)
    })
  })

  return { title, poster, meta, links: links.slice(0, 12), pageUrl }
}

async function fetchMovieDetails(item) {
  if (item.wpContentHtml) {
    const parsed = extractLinksFromHtml(item.wpContentHtml, item.url)
    if (parsed.links.length) {
      if (!parsed.title) parsed.title = item.title
      if (!parsed.poster) parsed.poster = item.thumb
      return parsed
    }
  }
  const r = await axios.get(item.url, { headers: httpHeaders(getBaseUrl() + '/'), timeout: 18000, maxRedirects: 5 })
  const parsed = extractLinksFromHtml(String(r.data || ''), item.url)
  if (!parsed.title) parsed.title = item.title
  if (!parsed.poster) parsed.poster = item.thumb
  return parsed
}

async function trySendDirectFile(sock, from, msg, url, titleHint, reply) {
  const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
  const head = await axios.head(url, { headers: httpHeaders(), timeout: 12000, maxRedirects: 5 }).catch(() => null)
  const ct = String(head?.headers?.['content-type'] || '').toLowerCase()
  const cl = Number(head?.headers?.['content-length'] || 0)

  if (!ct.includes('video') && !ct.includes('octet-stream') && !/\.(mp4|mkv|webm)(\?|$)/i.test(url)) {
    return false
  }
  if (cl > MAX_WA_BYTES) {
    await reply(`📦 *File Size:* ${fmtSize(cl)} (WhatsApp 65MB limit se bari hai)\n⬇️ *Direct Fast Download Link:*\n${url}`)
    return true
  }

  await reply(`⬇️ *Downloading:* ${titleHint || 'Movie'} ${cl ? `(${fmtSize(cl)})` : ''}...\n_Thora intezar karein, WhatsApp par upload ho rahi hai._`)
  const tmpFile = path.join(os.tmpdir(), `abdul-7star-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.mp4`)
  try {
    const res = await axios.get(url, { responseType: 'stream', headers: httpHeaders(), timeout: 60000, maxRedirects: 5 })
    let total = 0
    await new Promise((resolve, reject) => {
      const ws = fs.createWriteStream(tmpFile)
      res.data.on('data', (chunk) => {
        total += chunk.length
        if (total > MAX_WA_BYTES) {
          res.data.destroy()
          ws.destroy()
          reject(new Error('TOO_LARGE'))
        }
      })
      res.data.on('error', reject)
      ws.on('error', reject)
      ws.on('finish', resolve)
      res.data.pipe(ws)
    })
    const safeName = (titleHint || 'Abdul_MD_Movie').replace(/[^A-Za-z0-9 _.-]/g, '').slice(0, 48) + '.mp4'
    await rawSend(from, {
      document: fs.createReadStream(tmpFile),
      mimetype: 'video/mp4',
      fileName: safeName,
      caption: `🎬 *${titleHint || 'Movie'}*\n📦 *Size:* ${fmtSize(total)}\n✨ _Downloaded via Abdul MD_`
    }, { quoted: msg })
    return true
  } catch (e) {
    if (e.message === 'TOO_LARGE') {
      await reply(`📦 Ye movie 65MB se bari hai — seedha browser mein download karein:\n⬇️ ${url}`)
      return true
    }
    return false
  } finally {
    try { if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile) } catch {}
  }
}

async function sendMovieCard(sock, from, msg, info, otherItems, prefix, reply) {
  const p = prefix || '.'
  const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
  const lines = [
    '╭───「 🎬 *7STARHD — MOVIE DOWNLOAD* 」───╮',
    `│ 🎞️ *Title:* ${info.title}`
  ]
  if (info.meta.imdb) lines.push(`│ ⭐ *IMDb:* ${info.meta.imdb}`)
  if (info.meta.year) lines.push(`│ 📅 *Release:* ${info.meta.year}`)
  if (info.meta.lang) lines.push(`│ 🔊 *Language:* ${info.meta.lang}`)
  if (info.meta.quality) lines.push(`│ 📺 *Quality:* ${info.meta.quality}`)
  if (info.meta.size) lines.push(`│ 📦 *Size:* ${info.meta.size}`)
  if (info.meta.genre) lines.push(`│ 🎭 *Genre:* ${info.meta.genre}`)
  if (info.meta.story) lines.push(`│ 📝 *Story:* ${info.meta.story}`)

  lines.push('├────────────────────────────────────────┤')
  if (info.links.length) {
    lines.push('│ ⬇️ *DOWNLOAD LINKS (480p / 720p / 1080p):*')
    info.links.slice(0, 8).forEach((lk, i) => {
      lines.push(`│ *${i + 1}. ${lk.label}*`)
      lines.push(`│ 🔗 ${lk.url}`)
    })
  } else {
    lines.push('│ ⬇️ *Download Page Link:*')
    lines.push(`│ 🔗 ${info.pageUrl}`)
  }

  if (otherItems && otherItems.length > 1) {
    lines.push('├────────────────────────────────────────┤')
    lines.push('│ 🔎 *OTHER MATCHES (Select karein):*')
    otherItems.slice(1, 6).forEach((it, idx) => {
      lines.push(`│ • \`${p}moviedl ${idx + 2}\` — ${it.title.slice(0, 52)}`)
    })
  }

  lines.push('╰────────────────────────────────────────╯')
  lines.push(`🌐 *Source:* ${info.pageUrl}`)

  const caption = lines.join('\n')
  if (info.poster) {
    try {
      const img = await axios.get(info.poster, { responseType: 'arraybuffer', headers: httpHeaders(info.pageUrl), timeout: 12000 })
      const buf = Buffer.from(img.data)
      if (buf.length > 1500) {
        await rawSend(from, { image: buf, caption }, { quoted: msg })
        return
      }
    } catch {}
  }
  await rawSend(from, { text: caption }, { quoted: msg })

  // If a direct MP4 link was extracted (<= 65MB), also attempt direct WhatsApp file upload!
  const direct = info.links.find((l) => l.isDirectMedia)
  if (direct) {
    await trySendDirectFile(sock, from, msg, direct.url, info.title, reply).catch(() => {})
  }
}

module.exports = {
  name: 'movie',
  command: ['movie', 'movieinfo', 'moviedl', 'dlmovie', '7starhd', 'latestmovies', 'newmovies', 'setmoviesite'],
  category: 'movies',
  emoji: '🎬',
  plain: true,
  desc: '7StarHD (7starhd.domains) se kisi bhi Movie / Series ke Poster, Details aur 480p/720p/1080p Download Links hasil karein',
  usage: '<movie_name | number | url>',
  run: async ({ sock, from, msg, sender, command, text, args, prefix, isOwner, reply }) => {
    const p = prefix || '.'
    const q = (text || '').trim()
    const cacheKey = `${from}_${sender}`

    // Owner command: change 7StarHD mirror domain live anytime
    if (command === 'setmoviesite') {
      if (!isOwner) return reply('🔒 Ye *Command* sirf *Owner* ke liye hai.')
      if (!q || !/^https?:\/\//i.test(q)) {
        return reply(`🌐 *Current Movie Site:* ${getBaseUrl()}\nChange karne ke liye:\n\`${p}setmoviesite https://7starhd.domains\``)
      }
      cfgStore.data.baseUrl = q.replace(/\/+$/, '')
      cfgStore.save()
      return reply(`✅ *Movie Website* ab update ho gayi:\n🔗 ${cfgStore.data.baseUrl}`)
    }

    // Latest movies directly from 7starhd.domains homepage
    if (command === 'latestmovies' || command === 'newmovies') {
      try {
        const items = await fetchLatest7StarHD()
        if (!items.length) return reply(`❌ *${getBaseUrl()}* se latest movies load nahi ho sakein. Thori der baad try karein.`)
        SEARCH_CACHE.set(cacheKey, { time: Date.now(), items })
        const list = items.slice(0, 10).map((it, i) => `│ *${i + 1}.* ${it.title.slice(0, 62)}`).join('\n')
        return reply([
          '╭───「 🆕 *LATEST MOVIES — 7STARHD* 」───╮',
          list,
          '├────────────────────────────────────────┤',
          `│ 📥 Download karne ke liye: \`${p}moviedl 1\` (ya 2, 3...)`,
          '╰────────────────────────────────────────╯'
        ].join('\n'))
      } catch (e) {
        return reply(`❌ *7StarHD Error:* Website abhi respond nahi kar rahi (${e.message}).`)
      }
    }

    if (!q) {
      return reply([
        '╭───「 🎬 *ABDUL MD — 7STARHD MOVIES* 」───╮',
        `│ • *${p}movie <name>* — Movie search & Download Links`,
        `│ • *${p}moviedl <number>* — List se movie select karein`,
        `│ • *${p}moviedl <url>* — Direct 7StarHD / MP4 link open karein`,
        `│ • *${p}latestmovies* — 7StarHD ki taza tareen movies dekhein`,
        `│ • *${p}trailer <name>* — Official HD Trailer video`,
        `│ • *${p}watchlist* — Apni Watchlist save karein`,
        '╰──────────────────────────────────────────╯',
        `*Example:* \`${p}movie Pushpa\` ya \`${p}movie Avengers\``
      ].join('\n'))
    }

    // Direct URL passed (.moviedl https://...)
    if (/^https?:\/\//i.test(q)) {
      try {
        const sentDirect = await trySendDirectFile(sock, from, msg, q, 'Abdul_MD_Movie', reply)
        if (sentDirect) return
        const info = await fetchMovieDetails({ title: 'Movie', url: q, thumb: '' })
        return await sendMovieCard(sock, from, msg, info, [], p, reply)
      } catch (e) {
        return reply(`❌ Link open karne mein Error aa gaya: ${e.message}`)
      }
    }

    // Numeric selection from last search cache (.moviedl 2 or .movie 2)
    if (/^\d+$/.test(q)) {
      const idx = parseInt(q, 10) - 1
      const cached = SEARCH_CACHE.get(cacheKey)
      if (!cached || Date.now() - cached.time > 30 * 60 * 1000 || !cached.items[idx]) {
        return reply(`⚠️ Pehle movie search karein.\n*Example:* \`${p}movie Interstellar\``)
      }
      try {
        const chosen = cached.items[idx]
        const info = await fetchMovieDetails(chosen)
        return await sendMovieCard(sock, from, msg, info, cached.items, p, reply)
      } catch (e) {
        return reply(`❌ Movie details fetch karne mein Error aa gaya: ${e.message}`)
      }
    }

    // Search 7starhd.domains by movie name
    try {
      const items = await search7StarHD(q)
      if (!items.length) {
        return reply([
          `❌ *${q}* naam ki koi movie *${getBaseUrl()}* par nahi mili.`,
          `💡 Spelling chhoti kar ke try karein (e.g. \`${p}movie Pushpa\`), ya latest uploads dekhne ke liye \`${p}latestmovies\` bhejein.`
        ].join('\n'))
      }
      SEARCH_CACHE.set(cacheKey, { time: Date.now(), items })
      const top = await fetchMovieDetails(items[0])
      return await sendMovieCard(sock, from, msg, top, items, p, reply)
    } catch (e) {
      return reply(`❌ *7StarHD Error:* Website se connect nahi ho saka (${e.message}).\nOwner \`${p}setmoviesite <new_url>\` se domain update kar sakte hain.`)
    }
  }
}
