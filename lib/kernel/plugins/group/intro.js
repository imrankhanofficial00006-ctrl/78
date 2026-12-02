// cr: Abdul MD
import fs from 'fs'
import path from 'path'
import { getMeta, isGroupAdmin, updateGroupSetting, formatGroupText } from '../../lib/platform/wa.js'

// .intro      -> sab member sakta hai melihat intro group (text, ya foto + text)
// .setintro   -> sirf admin group & owner:
//   .setintro <text>                  : badlein text saja (foto purana tetap istemal hota hai)
//   bhejein/reply karein FOTO + .setintro <text>: badlein foto (aur text agar diisi)
//   reply karein FOTO + .setintro (baghair text): badlein foto saja
//   reply karein Paigham Text + .setintro       : jadikan paigham wo text intro
// Intro tersimpan PER Group di global.kdb.groups[jid].intro = { text, image }.
// Text jo diset admin menggantikan tamam text (bawaan sirf istemal hota hai agar group abhi nahi punya text).
// Foto disimpan sebagai file di ./database/media/intro (nahi hai di bot.json supaya nahi membengkak).

const DIR = './database/kernel/media/intro'
const MAX_TEXT = 8000
// limit aman caption foto di WhatsApp; text zyada panjang bheja gaya sebagai paigham terpisah baad foto
const MAX_CAPTION = 1000

// Text bawaan maujood hai di plugins/group/data/intro-default.txt (bebas diedit, nahi zaroorat hai restart
// agar plugin di-reload; file dibaca har kali .intro dipanggil).
const DEFAULT_FILE = new URL('./data/intro-default.txt', import.meta.url)
const FALLBACK_TEXT = '📌 *INTRO @group*\n\nHalo @user 👋\nBelum ada intro yang diatur di grup ini.\n\nAdmin bisa mengaturnya dengan .setintro <teks>'
const defaultText = () => {
    try { return fs.readFileSync(DEFAULT_FILE, 'utf-8').trim() || FALLBACK_TEXT } catch { return FALLBACK_TEXT }
}

const fileOf = (jid) => path.join(DIR, `${String(jid).replace(/[^a-z0-9-]/gi, '_')}.jpg`)
const getIntro = (jid) => global.kdb?.groups?.[jid]?.intro || {}

const hasImage = (intro) => !!intro.image && fs.existsSync(intro.image)

const removeImage = (intro) => {
    if (intro.image) fs.rm(intro.image, { force: true }, () => {})
}

async function render(sock, jid, sender, intro) {
    const meta = await getMeta(sock, jid).catch(() => null)
    const text = formatGroupText(intro.text || defaultText(), {
        user: `@${String(sender).split('@')[0]}`,
        group: meta?.subject || 'grup ini',
        count: meta?.participants?.length || '-',
        desc: meta?.desc
    })
    return text
}

async function sendIntro(sock, m, jid, sender) {
    const intro = getIntro(jid)
    const text = await render(sock, jid, sender, intro)
    const mentions = [sender]
    if (hasImage(intro)) {
        const image = fs.readFileSync(intro.image)
        if (text.length <= MAX_CAPTION) return sock.sendMessage(jid, { image, caption: text, mentions }, { quoted: m })
        await sock.sendMessage(jid, { image }, { quoted: m })
        return sock.sendMessage(jid, { text, mentions })
    }
    return sock.sendMessage(jid, { text, mentions }, { quoted: m })
}

const isImage = (msg) => !!msg?.isMedia && msg.mtype === 'imageMessage'

let handler = async (m, { sock, text, command, prefix, jid, sender, isOwner, isAdmin, reply }) => {
    const p = prefix || '.'
    const raw = (text || '').trim()
    const sub = (raw.split(/\s+/)[0] || '').toLowerCase()

    // dekhein intro: sab member
    if (command === 'intro' && !raw) return sendIntro(sock, m, jid, sender)

    // selain melihat intro, sab sirf owner & admin group
    if (!isOwner && !isAdmin) {
        isAdmin = await isGroupAdmin(sock, jid, sender, m.sender, m.key?.participant, m.key?.participantAlt, m.key?.participantPn)
    }
    if (!isOwner && !isAdmin) return reply(global.mess.admin)

    const intro = getIntro(jid)

    if (command === 'intro' && ['reset', 'hapus', 'delete'].includes(sub)) {
        removeImage(intro)
        updateGroupSetting(jid, 'intro', { text: undefined, image: undefined })
        return reply('Intro group dikembalikan ke bawaan (text aur foto delete kiya gaya).')
    }
    if (command === 'intro' && ['hapusfoto', 'delfoto', 'nofoto', 'delimg'].includes(sub)) {
        if (!hasImage(intro)) return reply('Intro group ye abhi nahi memakai foto.')
        removeImage(intro)
        updateGroupSetting(jid, 'intro', { image: undefined })
        return reply('Foto intro delete kiya gaya. Intro abhi sirf text.')
    }
    if (command === 'intro' && ['set', 'edit'].includes(sub)) {
        text = raw.slice(sub.length).trim()
    } else if (command === 'intro') {
        // .intro <sesuatu jo nahi hai subperintah> -> dikhayein madad
        return reply(help(p, intro))
    } else {
        text = raw
    }

    // ───── .setintro ─────
    const source = isImage(m) ? m : (isImage(m.quoted) ? m.quoted : null)
    let newText = (text || '').trim()

    // reply karein paigham text baghair isi -> istemal karein text paigham jo dibalas
    if (!newText && !source && m.quoted?.text) newText = m.quoted.text.trim()

    if (!newText && !source) return reply(help(p, intro))
    if (newText.length > MAX_TEXT) return reply(`Text intro terlalu panjang (${newText.length}/${MAX_TEXT} karakter).`)

    const patch = {}
    if (newText) patch.text = newText

    if (source) {
        const buf = await source.download().catch(() => null)
        if (!buf?.length) return reply('Nakaam download kar raha fotonya. Koshish karein bhejein ulang fotonya.')
        fs.mkdirSync(DIR, { recursive: true })
        const file = fileOf(jid)
        fs.writeFileSync(file, buf)
        patch.image = file
    }

    updateGroupSetting(jid, 'intro', patch)

    const parts = []
    if (patch.text) parts.push('teks')
    if (patch.image) parts.push('foto')
    await reply(`Intro group kamyab tabdeel kiya gaya (${parts.join(' + ')}). Ye hasilnya:`)
    return sendIntro(sock, m, jid, sender)
}

function help(p, intro) {
    return `╭─▣「 *INTRO Group* 」▣─╮
┃ ✦ Text : ${intro.text ? 'custom' : 'bawaan'}
┃ ✦ Foto : ${hasImage(intro) ? 'ada' : 'tidak ada'}
╰─────────────➤

${p}intro → dekhein intro (sab member)

*Sirf admin ke liye hai group & owner:*
${p}setintro <text> → badlein text saja
Bhejein / reply karein FOTO ke sath ${p}setintro <text> → badlein foto + text
Reply karein FOTO ke sath ${p}setintro (baghair text) → badlein foto saja
Paigham ko reply karein text ke sath ${p}setintro → istemal karein paigham wo sebagai text
${p}intro hapusfoto → delete karein foto, jadi text saja
${p}intro reset → kembalikan ke bawaan

Variabel text: @user @group @count @desc`
}

handler.command = ['intro', 'setintro']
handler.tags = ['group']
handler.group = true

export default handler
