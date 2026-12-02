// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Header & daftar kategori untuk MENU TEKS (dipakai kalau uiMode = 'text' atau kartu rich gagal).
 * Satu tempat untuk semua gaya menu teks (v1 / v2 / v3), jadi cukup edit file ini untuk mengubah tampilannya.
 */

const SC = { a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ' }
const sc = (t) => String(t).toLowerCase().replace(/[a-z]/g, (c) => SC[c])

const LINE = '━━━━━━━━━━━━━━━━'

// o: { ucapan, name, botname, versi, status, mode, premium, list, limit, total, readmore, owner }
function header(o = {}) {
  const botname = o.botname || global.botname || 'Abdul MD V1'
  const rows = (arr) => arr.filter(Boolean).map(([k, v]) => `┃ ◈ ${k.padEnd(7, ' ')}: ${v}`).join('\n')
  return [
    `✦ ${sc(botname)} ✦`,
    `Halo *${o.name || 'User'}*, ${String(o.ucapan || 'selamat datang').toLowerCase()} 👋`,
    'Pilih menu di bawah, atau ketik perintah langsung ya.',
    '',
    `╭${LINE}⬣`,
    `┃ ✧ ${sc('info bot')}`,
    `┣${LINE}`,
    rows([
      ['Bot', botname],
      ['Versi', o.versi || global.versi || '1.0'],
      ['Mode', o.mode || 'Public'],
      o.total ? ['Fitur', `${o.total} perintah`] : null,
      ['Owner', o.owner || global.namaOwner || 'Kureza']
    ]),
    `╰${LINE}⬣`,
    '',
    `╭${LINE}⬣`,
    `┃ ✧ ${sc('info kamu')}`,
    `┣${LINE}`,
    rows([
      ['Nama', o.name || 'User'],
      ['Status', o.status || 'User'],
      ['Limit', o.limit || 'Free'],
      ['Daftar', o.daftar || 'Sudah']
    ]),
    `╰${LINE}⬣`,
    o.readmore || ''
  ].join('\n')
}

// [id command, ikon, naam, tafseel] — sab id ho chuka punya handler di Abdul MD.js
const CATS = [
  ['allmenu', '📖', 'semua fitur', 'Seluruh daftar perintah'],
  ['menu-ai', '🤖', 'ai', 'Chatbot & AI'],
  ['menu-download', '📥', 'download', 'Unduh video, musik & gambar'],
  ['menu-search', '🔎', 'search', 'Cari lagu, video & info'],
  ['menu-stiker', '🎨', 'stiker', 'Brat, sticker & meme'],
  ['menu-maker', '🛠️', 'maker', 'Buat gambar & logo'],
  ['menu-tools', '🧰', 'tools', 'Alat bantu serbaguna'],
  ['menu-game', '🎮', 'game', 'Main game seru'],
  ['menu-fun', '🎉', 'fun', 'Hiburan & random'],
  ['menu-primbon', '🔮', 'primbon', 'Ramalan & primbon'],
  ['menu-stalk', '🕵️', 'stalk', 'Cek profil akun'],
  ['menu-islami', '🕌', 'islami', 'Doa, Al-Qur\'an & jadwal'],
  ['menu-group', '👥', 'grup', 'Kelola grup'],
  ['menu-store', '🛒', 'store', 'List produk & toko'],
  ['menu-prem', '💎', 'premium', 'Fitur premium'],
  ['menu-owner', '👑', 'owner', 'Khusus owner'],
  ['menu-jpm', '📣', 'jpm', 'Broadcast & push'],
  ['menu-join', '🔗', 'auto join', 'Join grup otomatis']
]

function categories(prefix = '.') {
  const lines = CATS.map(([c, e, n]) => `┃ ${e} ${prefix}${c}`)
  return [`╭─〔 ${sc('kategori menu')} 〕─⬣`, ...lines, `╰${LINE}⬣`, '', `_${sc('ketik perintah di atas atau tekan tombol menu')}_`].join('\n')
}

// Baris list ke liye tombol "single_select" (menu interaktif)
function sections() {
  const row = ([c, e, n, d]) => ({ title: `${e} ${sc(n)}`, description: d, id: c })
  return [
    { title: sc('menu utama'), highlight_label: 'Rekomendasi', rows: CATS.slice(0, 8).map(row) },
    { title: sc('lainnya'), rows: CATS.slice(8).map(row) }
  ]
}

function footer() {
  return `© ${global.botname || 'Abdul MD V1'} • by Kureza`
}

module.exports = { header, categories, sections, footer, sc, CATS }
