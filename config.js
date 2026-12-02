// cr: Abdul MD
// Adaptor: membaca settings.js (global.*) aur menyusunnya jadi objek config jo istemal hota hai tamam kode bot.
// Tabdeel karein settings di settings.js, nahi hai di sini.
require('./lib/polyfill')
require('./settings')
require('./lib/integrity').check() // jo dikunci Sirf auto join Saluran & Group (lib/autojoin.js); number owner bebas diganti di settings.js

const g = global
// global bawaan jo istemal hota hai banyak feature nateeja porting (engine/haimiya/haimiya) sebagai variabel telanjang
if (typeof g.wait === 'undefined') g.wait = '⏳ _Thora intezar karein..._'
if (typeof g.eror === 'undefined') g.eror = '🚩 Koi error aa gaya hai, meherbani kar ke baad mein dobara koshish karein.'
if (typeof g.wm === 'undefined') g.wm = String(g.botname || 'Abdul MD')
const digits = (x) => String(x || '').replace(/\D/g, '')

const botName = String(g.botname || 'Abdul MD')
const ownerName = String(g.ownername || botName)
// owner = number bunyadi (global.ownernumber) + owner izafi (global.owner), semuanya se settings.js
const owners = [...new Set([].concat(g.ownernumber || [], g.owner || []).map(digits).filter(Boolean))]
Object.defineProperty(g, 'owner', { value: owners, writable: false, configurable: false, enumerable: true })
const ownerNumber = owners[0] || ''

const defaults = {
  error: { fitur: '❌ Is *Feature* mein koi *Error* aa gaya hai. Meherbani kar ke thori der baad dobara try karein.' },
  only: {
    group: '⚠️ Ye *Feature* sirf *Group* mein istemal ho sakta hai.',
    owner: '🔒 Ye *Command* sirf *Owner* ke liye hai.',
    admin: '🛡️ Ye *Command* sirf *Group Admin* ke liye hai.',
    badmin: '⚠️ Pehle *Bot* ko *Group Admin* banayein.'
  }
}
const mess = {
  error: { ...defaults.error, ...(g.mess?.error || {}) },
  only: { ...defaults.only, ...(g.mess?.only || {}) }
}

module.exports = {
  get botName() { return String(global.botname || botName || 'Abdul MD') },
  ownerName,
  ownerNumber,
  ownerNumbers: owners,
  prefix: g.prefix || '.',
  sessionDir: g.sessionName || 'session',
  stickerPack: g.packname || g.botname || 'Abdul MD',
  stickerAuthor: String(g.author || 'Abdul MD').replace(/\s+/g, ' ').trim(),

  menuMedia: g.thumbnailvid || g.menuMedia || '',
  menuAudio: g.music || '',
  footer: g.footer || '',
  richMode: g.richMode !== false,
  richHints: g.richHints !== false,
  newsletter: { jid: g.channel || '', name: g.channeln || '' },

  downloader: g.downloader || {},
  antilink: g.antilink || { maxWarn: 3 },
  warnLimit: g.warnLimit ?? 3,
  ai: g.ai || {},
  weather: g.weather || { name: 'Lahore, Pakistan', lat: 31.5204, lon: 74.3587 },

  links: {
    wa: ownerNumber ? `wa.me/${ownerNumber}` : '',
    tg: g.tele ? `t.me/${String(g.tele).replace(/^@/, '')}` : '',
    ig: g.ig ? `instagram.com/${String(g.ig).replace(/^@/, '')}` : '',
    channel: g.saluran || '',
    group: g.wagc || ''
  },
  mess
}
