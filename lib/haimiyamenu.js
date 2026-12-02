// cr: Abdul MD
// lib/haimiyamenu.js — Clean Minimalist Text Menu UI (Abdul MD — Roman Urdu)
'use strict'

const SC = { a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ' }
const sc = (t) => String(t).toLowerCase().replace(/[a-z]/g, (c) => SC[c])
const LINE = '━━━━━━━━━━━━━━━━━━━━━━'

function header(o = {}) {
  const botname = o.botname || global.botname || global.namaBot || 'Abdul MD'
  const rows = (arr) => arr.filter(Boolean).map(([k, v]) => `│ ▸ ${k.padEnd(8, ' ')}: ${v}`).join('\n')
  return [
    `╭${LINE}╮`,
    `│  ✦ *${sc(botname)}* ✦`,
    `│  Assalam-o-Alaikum *${o.name || 'Dost'}*!`,
    `│  ${o.ucapan || ucapan()}`,
    `╰${LINE}╯`,
    '',
    `┌──「 🤖 *${sc('bot info')}* 」`,
    rows([
      ['Bot', botname],
      ['Version', o.versi || global.versi || '4.0'],
      ['Mode', o.mode || 'Public'],
      o.total ? ['Commands', `${o.total} Active`] : null,
      ['Owner', o.owner || global.ownername || 'Abdul MD'],
      ['Edition', 'Roman Urdu']
    ]),
    `└${LINE}`,
    '',
    `┌──「 👤 *${sc('aap ki info')}* 」`,
    rows([
      ['Naam', o.name || 'User'],
      ['Status', o.status || 'User'],
      ['Limit', o.limit || 'Free'],
      o.daftar ? ['Register', o.daftar] : null
    ]),
    `└${LINE}`,
    o.readmore || ''
  ].join('\n')
}

function section(category, cmds = [], prefix = '.') {
  if (!cmds.length) return ''
  const body = cmds.map((c) => `│ ✦ ${prefix}${c}`).join('\n')
  return `╭───「 *${sc(category)} ᴍᴇɴᴜ* 」\n${body}\n╰──────────────────────`
}

function categories(cats = [], prefix = '.') {
  const lines = ['all', ...cats].map((c) => `│ ✦ ${prefix}menu ${c}`)
  return `╭───「 *${sc('menu categories')}* 」\n${lines.join('\n')}\n╰──────────────────────`
}

const EXTRA = { converter: '🔁', information: '📋', info: 'ℹ️', linode: '☁️', vps: '🖧', other: '🎲', survival: '🏕️', system: '⚙️', random: '🎲', main: '🏠', menfess: '💌', clan: '🛡️', crypto: '🪙', economy: '💰', github: '🐙', freefire: '🔥', genshin: '🌌', minecraft: '⛏️', mobilelegends: '🗡️', catur: '♟️', blackjack: '🃏', ceme: '🎴', gaple: '🁢', ludo: '🎲', monopoli: '🎩', mafia: '🕶️', ninja: '🥷', esport: '🏆', kampus: '🎓', koboy: '🤠', canvas: '🖌️', ephoto: '🌈', jpm: '📣', gacha: '🎰', dam: '⚫', bajaklaut: '🏴‍☠️', rich: '✨', islam: '🕌', tools: '🧰', fun: '🎉', nsfw: '🔞' }
const POOL = ['🌟', '🔔', '🧩', '🚀', '🎯', '🪄', '🧿', '🦋', '🌙', '🍀', '🎈', '🪐', '🎁', '✨']

function iconFor(cat, taken = new Set()) {
  let meta = ''
  try { meta = require('./categories.js').known(cat) ? require('./categories.js').iconOf(cat) : '' } catch {}
  const key = String(cat).toLowerCase()
  let ic = meta || EXTRA[key] || EXTRA[Object.keys(EXTRA).find((k) => key.includes(k)) || ''] || ''
  if (!ic || taken.has(ic)) {
    let h = 0
    for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0
    ic = ''
    for (let i = 0; i < POOL.length; i++) {
      const c = POOL[(h + i) % POOL.length]
      if (!taken.has(c)) { ic = c; break }
    }
    ic = ic || '✨'
  }
  taken.add(ic)
  return ic
}

const ucapan = () => {
  const h = parseInt(new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi', hour: 'numeric', hour12: false }), 10)
  return h < 5 ? '🌙 Shab Bakhair' : h < 12 ? '🌅 Subah Bakhair' : h < 17 ? '☀️ Din Bakhair' : h < 20 ? '🌤️ Shaam Bakhair' : '🌙 Shab Bakhair'
}

const footer = () => `© ${global.botname || 'Abdul MD'} • Roman Urdu Edition`

module.exports = { iconFor, sc, header, section, categories, ucapan, footer }
