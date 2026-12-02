// lib/i18n.js — English output layer (Indonesian -> English).
// Every outgoing message passes through sock.sendMessage; this layer translates the user-visible fields
// (text, caption, footer, button labels, list rows ...) while leaving commands, URLs, @mentions, numbers,
// emoji, box-drawing characters and WhatsApp markup (*bold* _italic_ ~strike~ `code`) untouched.
//
// Order of lookup per text fragment:  dictionary (lib/i18n-dict.js)  ->  cache (database/i18n-cache.json)
//                                     ->  remote translator (Google gtx, fallback bing-translate-api)
// Remote results are cached forever, so each unique sentence is translated only once.
// If the remote translator is slow or down, the original text is sent immediately and the cache is filled
// in the background, so the NEXT time the message appears it is already English. Messages are never blocked.
//
// Switch off:  global.lang = 'id'  in settings.js  (default 'en').
'use strict'

const fs = require('fs')
const path = require('path')
const DICT = require('./i18n-dict')

const CACHE_FILE = path.join(__dirname, '..', 'database', 'i18n-cache.json')
const MAX_CACHE = 30000
const DEFAULT_BUDGET_MS = 4000 // max extra delay a message may wait for translation
const CONCURRENCY = 6
const CHUNK = 400

// ---------------------------------------------------------------- cache
const cache = new Map()
try {
  const o = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'))
  for (const [k, v] of Object.entries(o)) if (typeof v === 'string') cache.set(k, v)
} catch {}

let saveTimer = null
function scheduleSave() {
  if (saveTimer) return
  saveTimer = setTimeout(() => {
    saveTimer = null
    try {
      while (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value)
      fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true })
      fs.writeFileSync(CACHE_FILE, JSON.stringify(Object.fromEntries(cache)))
    } catch {}
  }, 5000)
  if (saveTimer.unref) saveTimer.unref()
}

const enabled = () => String(global.lang || 'ur').toLowerCase() !== 'off'

// ---------------------------------------------------------------- language heuristic
// A fragment is only sent to the translator when it contains at least one Indonesian marker word and
// no more English markers than Indonesian ones. This keeps names, English text and bare commands intact.
const ID_WORDS = new Set(
  ('yang dan di ke dari untuk dengan ini itu atau tidak bisa akan sudah belum ada adalah pada dalam kamu aku saya kita ' +
    'mereka anda jangan harap silakan silahkan mohon coba gagal berhasil tunggu sebentar fitur perintah grup hanya cuma ' +
    'sedang lagi juga lebih sangat sekali banget dong deh nih kok sih ya nya gak nggak ga tak bukan masih telah oleh agar ' +
    'supaya karena jika kalau bila saat ketika setelah sebelum cek kirim balas pesan nomor nama pengguna sandi buat bikin ' +
    'pakai gunakan menggunakan contoh cara daftar hapus tambah ubah ganti pilih lihat tampilkan tampil lagu gambar foto ' +
    'judul tautan harus perlu dapat mau ingin lalu terus dulu semua setiap tiap satu dua tiga berikut berikan beri kasih ' +
    'statistik bantuan kategori pengaturan informasi selamat datang pagi siang sore malam terima kasih maaf mohon ' +
    'sini sana mana siapa kapan kenapa bagaimana apa apakah gimana udah dah sudah lah kah punya milik jadi menjadi ' +
    'tunggu menunggu mengunduh mencari membuat mengirim memproses menyiapkan menghitung ditemukan dikirim dibuat ' +
    'digunakan dipakai diubah dihapus ditambah dikeluarkan diaktifkan dinonaktifkan aktifkan nonaktifkan hidupkan ' +
    'matikan sebagai antara tentang seputar kumpulan seru sekarang nanti besok kemarin hari ini jam menit detik ' +
    'bulan tahun orang teman grup anggota pemilik saldo uang peringkat batas habis dulu aja saja doang kok').split(/\s+/)
)
const EN_WORDS = new Set(
  ('the and is are was were you your this that with for from not can will has have be to of in on it as at by or an if ' +
    'please use try example usage failed success sorry error command group only owner admin your yours our their what ' +
    'when where which who how why enter send reply type name number message').split(/\s+/)
)

function looksIndonesian(s) {
  const words = s.toLowerCase().match(/[\p{L}']+/gu)
  if (!words) return false
  let id = 0
  let en = 0
  for (const w of words) {
    if (ID_WORDS.has(w)) id++
    else if (EN_WORDS.has(w)) en++
  }
  return id > 0 && id >= en
}

// ---------------------------------------------------------------- protected-token segmentation
const PROTECT = new RegExp(
  [
    '```[\\s\\S]*?```', // code blocks
    '`[^`\\n]*`', // inline code
    'https?:\\/\\/\\S+',
    'www\\.\\S+',
    '[\\w.+-]+@[\\w-]+\\.[\\w.-]+', // e-mail
    '@\\d{5,}', // mentions by number
    '@[\\w.]+',
    '(?<![\\p{L}\\p{N}])[.!#\\/][a-z][\\w-]*', // commands: .play  /start  #tag
    '\\d[\\d.,:\\/%-]*\\w*', // numbers, times, sizes
    '[\\p{Extended_Pictographic}\\u200d\\ufe0f\\u20e3]+', // emoji
    '[*_~]+', // WhatsApp markup
    '\\n',
    '[│┃║╭╮╰╯┌┐└┘├┤┬┴┼─━═▬▰▱•▪▫◦➤➜»«→←↑↓✦✧❖⋆|<>\\[\\]{}=+\\\\]+' // frames / separators
  ].join('|'),
  'gu'
)

function segment(str) {
  const out = []
  let last = 0
  str.replace(PROTECT, (m, off) => {
    if (off > last) out.push({ t: str.slice(last, off), x: true })
    out.push({ t: m, x: false })
    last = off + m.length
    return m
  })
  if (last < str.length) out.push({ t: str.slice(last), x: true })
  return out
}

// ---------------------------------------------------------------- remote translators
let axios = null
try { axios = require('axios') } catch {}
let remoteImpl = null // test hook
let downUntil = 0
let fails = 0


const RU_WORD_MAP = {
  // Connectors & grammar -> Natural Roman Urdu
  tidak:'nahi', bukan:'nahi', belum:'abhi nahi', sudah:'ho chuka', telah:'ho chuka',
  sedang:'ho raha hai', akan:'hoga', harus:'zaroori hai', wajib:'lazmi hai', jangan:'mat karein',
  silakan:'meherbani kar ke', silahkan:'meherbani kar ke', mohon:'meherbani kar ke', harap:'meherbani kar ke',
  tunggu:'intezar karein', sebentar:'thora sa', coba:'try karein', lagi:'dobara',
  hanya:'sirf', cuma:'sirf', khusus:'sirf', untuk:'ke liye', dengan:'ke sath',
  dari:'se', ke:'ko', di:'mein', pada:'par', dalam:'andar', oleh:'ki taraf se',
  dan:'aur', atau:'ya', tapi:'lekin', tetapi:'lekin', karena:'kyunke', jika:'agar', kalau:'agar',
  yang:'jo', ini:'ye', itu:'wo', semua:'tamam', setiap:'har', banyak:'bohat', sedikit:'thora',
  bisa:'sakta hai', dapat:'mil sakta hai', mau:'chahte hain', ingin:'chahte hain', perlu:'zaroorat hai',
  ada:'maujood hai', kosong:'khali', salah:'ghalat', benar:'sahi', baru:'naya', lama:'purana',
  kirim:'bhejein', balas:'reply karein', buka:'kholein', tutup:'band karein',
  pilih:'chunein', lihat:'dekhein', cari:'search karein', tambah:'add karein', hapus:'delete karein',
  ubah:'change karein', ganti:'change karein', simpan:'save karein', pakai:'use karein', gunakan:'use karein',
  masukkan:'enter karein', ketik:'type karein', mulai:'start karein', berhenti:'stop karein', selesai:'done',
  hari:'din', jam:'ghante', menit:'min', detik:'sec', waktu:'waqt', tanggal:'date',
  kamu:'aap', anda:'aap', saya:'main', aku:'main', kita:'hum', mereka:'wo',
  maaf:'maaf kijiye', terima:'shukriya', kasih:'', selamat:'mubarak ho', datang:'khush aamdeed',
  // Highlight words -> Crisp English!
  fitur:'Feature', perintah:'Command', grup:'Group', pengguna:'User', pesan:'Message',
  gambar:'Image', foto:'Photo', suara:'Audio', lagu:'Music', musik:'Music', tautan:'Link',
  nomor:'Number', nama:'Name', contoh:'Example', bantuan:'Help', pengaturan:'Settings',
  daftar:'List', hasil:'Result', gagal:'Failed', berhasil:'Success', kesalahan:'Error',
  unduh:'Download', mengunduh:'Downloading', unggah:'Upload', aktif:'Active', nonaktif:'Offline',
  mati:'OFF', nyala:'ON', saldo:'Balance', harga:'Price', gratis:'Free', bayar:'Pay',
  profil:'Profile', peringkat:'Rank', skor:'Score', nyawa:'Lives', menang:'Win', kalah:'Lose',
  ulangi:'Restart', jeda:'Pause', lanjut:'Resume', halaman:'Page', riwayat:'History',
  pesanan:'Order', transaksi:'Transaction', toko:'Shop', stok:'Stock', sandi:'Password',
  kategori:'Category', statistik:'Stats', informasi:'Info', catatan:'Note', aturan:'Rule'
};
const RU_WORD_RE = new RegExp('\\b(' + Object.keys(RU_WORD_MAP).join('|') + ')\\b', 'gi');
function localRomanUrdu(text) {
  const low = String(text || '').trim().toLowerCase().replace(/[.!?]+$/, '');
  if (DICT[low]) return DICT[low];
  return String(text || '').replace(RU_WORD_RE, (m) => {
    const r = RU_WORD_MAP[m.toLowerCase()] || m;
    return m[0] === m[0].toUpperCase() ? r[0].toUpperCase() + r.slice(1) : r;
  });
}

async function viaGoogle(text) { return localRomanUrdu(text) }
async function viaBing(text) { return localRomanUrdu(text) }

async function remote(text) {
  if (remoteImpl) return remoteImpl(text)
  if (Date.now() < downUntil) throw new Error('translator cooling down')
  let out = null
  try { out = await viaGoogle(text) } catch {}
  if (!out) { try { out = await viaBing(text) } catch {} }
  if (!out) {
    if (++fails >= 4) { downUntil = Date.now() + 60000; fails = 0 } // stop hammering for a minute
    throw new Error('all translators failed')
  }
  fails = 0
  return out
}

let active = 0
const waiters = []
async function limited(fn) {
  if (active >= CONCURRENCY) await new Promise((r) => waiters.push(r))
  active++
  try { return await fn() } finally {
    active--
    const w = waiters.shift()
    if (w) w()
  }
}

function chunks(text) {
  if (text.length <= CHUNK) return [text]
  const parts = text.split(/(?<=[.!?])\s+/)
  const out = []
  let cur = ''
  for (const p of parts) {
    if (cur && (cur + ' ' + p).length > CHUNK) { out.push(cur); cur = p } else cur = cur ? cur + ' ' + p : p
  }
  if (cur) out.push(cur)
  return out.flatMap((c) => (c.length > CHUNK * 2 ? c.match(new RegExp(`[\\s\\S]{1,${CHUNK}}`, 'g')) : [c]))
}

const inflight = new Map()
function fetchTranslation(core) {
  if (inflight.has(core)) return inflight.get(core)
  const p = limited(async () => {
    const pieces = await Promise.all(chunks(core).map((c) => remote(c)))
    return pieces.join(' ').replace(/\s+/g, ' ').trim()
  })
    .then((t) => {
      if (t) { cache.set(core, t); scheduleSave() }
      return t || core
    })
    .catch(() => core)
    .finally(() => inflight.delete(core))
  inflight.set(core, p)
  return p
}

// ---------------------------------------------------------------- fragment / text translation
const TRAIL = /[\s.!?:;,…]+$/

function dictLookup(core) {
  const trail = (TRAIL.exec(core) || [''])[0]
  const key = core.slice(0, core.length - trail.length).toLowerCase()
  const hit = DICT[key]
  if (!hit) return null
  const base = core.slice(0, core.length - trail.length)
  const val = base.length > 1 && base === base.toUpperCase() && /\p{L}/u.test(base) ? hit.toUpperCase() : hit
  return val + trail
}

// -> string (instant) or Promise<string> (needs the remote translator)
function fragment(core) {
  if (!/\p{L}/u.test(core) || core.length < 2) return core
  const d = dictLookup(core)
  if (d) return d
  const c = cache.get(core)
  if (c) return c
  if (!looksIndonesian(core)) return core
  return fetchTranslation(core)
}

const sleep = (ms) => new Promise((r) => { const t = setTimeout(r, ms); if (t.unref) t.unref() })

async function translateText(str, budget = DEFAULT_BUDGET_MS) {
  if (typeof str !== 'string' || !str.trim() || !enabled()) return str
  const segs = segment(str)
  const jobs = segs.map((seg) => {
    if (!seg.x) return seg.t
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(seg.t)
    if (!m[2]) return seg.t
    const r = fragment(m[2])
    if (typeof r === 'string') return m[1] + r + m[3]
    return Promise.race([r, sleep(budget).then(() => m[2])]).then((v) => m[1] + v + m[3])
  })
  return (await Promise.all(jobs)).join('')
}

// ---------------------------------------------------------------- message content walker (copy-on-write)
const KEYS = new Set([
  'text', 'caption', 'footer', 'title', 'subtitle', 'body', 'header', 'description', 'displayText', 'display_text',
  'buttonText', 'button_text', 'hint', 'label', 'headerText', 'footerText', 'contentText', 'sectionTitle'
])
const SKIP = new Set([
  'mentions', 'mentionedJid', 'quoted', 'key', 'id', 'buttonId', 'rowId', 'url', 'mimetype', 'fileName', 'jpegThumbnail',
  'thumbnail', 'image', 'video', 'audio', 'document', 'sticker', 'react', 'delete', 'forward', 'contacts', 'location'
])

function isPlain(v) {
  if (!v || typeof v !== 'object') return false
  if (Array.isArray(v)) return true
  const p = Object.getPrototypeOf(v)
  return p === Object.prototype || p === null
}

async function walk(v, depth, key) {
  if (depth > 8) return v
  if (typeof v === 'string') {
    if (key === 'buttonParamsJson' || key === 'paramsJson') {
      try { return JSON.stringify(await walk(JSON.parse(v), depth + 1)) } catch { return v }
    }
    return KEYS.has(key) ? translateText(v) : v
  }
  if (Array.isArray(v)) {
    const out = await Promise.all(v.map((x) => walk(x, depth + 1, key)))
    return out.some((y, i) => y !== v[i]) ? out : v
  }
  if (isPlain(v)) {
    const entries = Object.entries(v)
    const res = await Promise.all(entries.map(async ([k, x]) => [k, SKIP.has(k) ? x : await walk(x, depth + 1, k)]))
    return res.some(([, y], i) => y !== entries[i][1]) ? Object.fromEntries(res) : v
  }
  return v
}

const translateContent = (content) => walk(content, 0, '')

// ---------------------------------------------------------------- socket hook
const OBJECT_HELPERS = [
  'sendButtons', 'sendList', 'sendTemplate', 'sendCarousel', 'sendProductList', 'sendProduct', 'sendLinkPreview',
  'sendLocationButtons', 'sendTable', 'sendPreview', 'sendOrder', 'sendEvent', 'createAIRich'
]

function install(sock) {
  if (!sock || sock.__i18n) return sock
  sock.__i18n = true

  const send = sock.sendMessage.bind(sock)
  sock.sendMessage = async (jid, content, ...rest) => {
    if (enabled() && content && typeof content === 'object') {
      try { content = await translateContent(content) } catch {}
    }
    return send(jid, content, ...rest)
  }

  // helper senders that may not go through sendMessage
  for (const name of OBJECT_HELPERS) {
    const fn = sock[name]
    if (typeof fn !== 'function' || fn.__i18n) continue
    const wrapped = async (...args) => {
      if (enabled()) {
        try { args = await Promise.all(args.map((a, i) => (i > 0 && isPlain(a) ? translateContent(a) : a))) } catch {}
      }
      return fn.apply(sock, args)
    }
    wrapped.__i18n = true
    sock[name] = wrapped
  }
  if (typeof sock.sendText === 'function' && !sock.sendText.__i18n) {
    const fn = sock.sendText
    const wrapped = async (jid, text, ...rest) => {
      if (enabled() && typeof text === 'string') { try { text = await translateText(text) } catch {} }
      return fn.call(sock, jid, text, ...rest)
    }
    wrapped.__i18n = true
    sock.sendText = wrapped
  }
  return sock
}

// ---------------------------------------------------------------- plugin metadata (menu text drawn as images)
// Menu cards are rendered to images from plugin.desc, so they must be translated BEFORE drawing.
// Runs in the background in small batches; already-cached entries resolve instantly.
async function translatePlugins(list) {
  if (!enabled() || !Array.isArray(list)) return 0
  const FIELDS = ['desc', 'description', 'usage']
  const todo = []
  for (const p of list) {
    if (!p || typeof p !== 'object') continue
    for (const f of FIELDS) if (typeof p[f] === 'string' && p[f].trim() && p['__i18n_' + f] !== p[f]) todo.push([p, f])
  }
  let changed = 0
  for (let i = 0; i < todo.length; i += 24) {
    await Promise.all(
      todo.slice(i, i + 24).map(async ([p, f]) => {
        const orig = p[f]
        let out = orig
        try { out = await translateText(orig, 20000) } catch {}
        try { p[f] = out; p['__i18n_' + f] = out } catch {}
        if (out !== orig) changed++
      })
    )
  }
  return changed
}

module.exports = {
  install, enabled, translateText, translateContent, translatePlugins, segment, looksIndonesian,
  cache, _setRemote: (fn) => { remoteImpl = fn }
}
