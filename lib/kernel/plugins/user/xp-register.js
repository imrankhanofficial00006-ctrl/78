// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
import { buttonsToText } from '../../lib/platform/wa.js'
import { createHash } from 'crypto'
import moment from 'moment-timezone'

// rentang umur acak ke liye "List Automatic"
const AGE_MIN = 15
const AGE_MAX = 30

// naam manual: huruf/number (termasuk huruf non-latin), spasi, garis bawah; pemisah naam aur umur: , . | : / -
const Reg = /^([\p{L}\p{N}_\s]+?)\s*[,.|:\/-]\s*(\d{1,3})$/iu

// rapikan naam se WhatsApp: buang karakter kontrol/tak terlihat, rapatkan spasi, batasi panjang
const cleanName = (raw) =>
  String(raw || '')
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 30)

const randomAge = () => Math.floor(Math.random() * (AGE_MAX - AGE_MIN + 1)) + AGE_MIN

const quick = (text, id) => ({ type: 'reply', text, id })

const FALLBACK_PFP = 'https://cdn.zass.in/qiudOfDPf9.jpg'

// foto profil WA pengirim; agar nahi maujood hai/privasi ditutup, istemal karein foto bawaan
const getProfilePic = async (conn, jid) => {
  try {
    const url = await conn.profilePictureUrl(jid, 'image')
    if (url) return { url }
  } catch {}
  return { url: FALLBACK_PFP }
}

let handler = async (m, { text, usedPrefix, command, conn }) => {
  const p = usedPrefix
  const user = global.kdb.data.users[m.sender]
  const sn = createHash('md5').update(m.sender).digest('hex')
  const arg = String(text || '').trim()
  const lower = arg.toLowerCase()

  // bhejein paigham ke sath tombol; agar nakaam (tasveer/tombol), turun ke text biasa
  const sendBtn = async (body, buttons, image) => {
    const base = { text: body, footer: global.nameSaluran || global.namebot, buttons }
    try {
      return await conn.sendButtons(m.chat, image ? { ...base, image } : base, { quoted: m })
    } catch {}
    if (image) {
      try { return await conn.sendButtons(m.chat, base, { quoted: m }) } catch {}
    }
    const extra = buttonsToText(buttons)
    return m.reply(extra ? `${body}\n\n${extra}` : body)
  }

  // naam WhatsApp pengirim; agar khali/"Namaloom", istemal karein nomornya
  const waName = () => {
    const name = cleanName(m.pushName)
    if (name && name.toLowerCase() !== 'unknown') return name
    return String(m.sender).split('@')[0]
  }

  // contoh naam ke liye format manual: sirf karakter jo diterima format (baghair emoji/simbol)
  const exampleName = () => waName().replace(/[^\p{L}\p{N}_\s]/gu, '').replace(/\s+/g, ' ').trim() || 'nama'

  // save karein data pendaftaran + bhejein kartu kamyab
  const finish = async (name, age, via) => {
    const d = new Date()
    const week = d.toLocaleDateString('id', { weekday: 'long' })
    const date = d.toLocaleDateString('id', { day: 'numeric', month: 'long', year: 'numeric' })
    const time = moment.tz('Asia/Jakarta').format('HH:mm:ss')

    user.name = name
    user.age = age
    user.regTime = +new Date()
    user.registered = true

    const caption = `
PENDAFTARAN Kamyab

Naam : ${name}
Umur : ${age}
SN   : ${sn}
Cara : ${via}

Tareekh : ${week}, ${date}
Waqt   : ${time}

Data kamyab disimpan di ${global.namebot || 'Bot'}
`.trim()

    const pfp = await getProfilePic(conn, m.sender)

    return sendBtn(
      caption,
      [quick('📋 Menu Utama', `${p}menu`), { type: 'copy', text: '📋 Salin SN', code: sn }],
      pfp
    )
  }

  // ───── ho chuka terdaftar ─────
  if (user.registered) {
    return sendBtn(
      `Aap ho chuka terdaftar di ${global.namebot || 'Bot'}\n\nNama : ${user.name}\nUmur : ${user.age}\nSN   : ${sn}`,
      [quick('📋 Menu Utama', `${p}menu`), { type: 'copy', text: '📋 Salin SN', code: sn }, quick('🗑 Hapus Data (Unreg)', `${p}unreg`)]
    )
  }

  // ───── menu pilihan cara list ─────
  if (!arg) {
    return sendBtn(
      `*PENDAFTARAN*\n\n` +
      `Sirf user jo terdaftar jo datanya disimpan di database.\n\n` +
      `⚡ *Automatic* — istemal karein naam WhatsApp aap (*${waName()}*), umur diacak ${AGE_MIN}–${AGE_MAX}\n` +
      `✍️ *Manual* — tentukan naam aur umur sendiri`,
      [quick('⚡ Daftar Otomatis', `${p}list auto`), quick('✍️ Daftar Manual', `${p}list manual`)]
    )
  }

  // ───── automatic: naam WhatsApp + umur acak ─────
  if (['auto', 'otomatis'].includes(lower)) {
    return finish(waName(), randomAge(), 'Otomatis')
  }

  // ───── petunjuk manual ─────
  if (lower === 'manual') {
    return sendBtn(
      `*List MANUAL*\n\n` +
      `Bhejein ke sath format:\n*${p}${command} naam,umur*\n\n` +
      `Misaal: *${p}${command} ${exampleName()},17*\n\n` +
      `Tekan *Salin Format* lalu badlein naam aur umurnya. Umur zaroori hai 5–100.`,
      [
        { type: 'copy', text: '📋 Salin Format', code: `${p}${command} ${exampleName()},17` },
        quick('⚡ Daftar Otomatis', `${p}list auto`)
      ]
    )
  }

  // ───── manual: naam,umur ─────
  if (!Reg.test(arg)) {
    return sendBtn(
      `Format ghalat hai.\n\nMisaal: *${p}${command} haimiya,17*\nAtau chunein ghalat satu tombol di bawah.`,
      [quick('⚡ Daftar Otomatis', `${p}list auto`), quick('✍️ Daftar Manual', `${p}list manual`)]
    )
  }

  let [, name, ageStr] = arg.match(Reg)
  name = name.trim()
  const age = parseInt(ageStr)

  if (!name || !age) return m.reply('Naam ya umur ghalat hai')
  if (name.length > 100) return m.reply('Naam maksimal 100 karakter')
  if (age < 5 || age > 100) return m.reply('Umur zaroori hai 5 - 100')

  return finish(name, age, 'Manual')
}

handler.help = ['xp-register']
handler.tags = ['user']
handler.command = ['xp-register', 'daftar']

export default adapt(handler, { category: 'user' })
