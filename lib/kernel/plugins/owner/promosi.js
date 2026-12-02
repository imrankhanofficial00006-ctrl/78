// cr: Abdul MD
// plugins/owner/promosi.js
// Auto promosi ke group tertentu (default tiap 20 minute), tampilan tasveer + text
// (baghair tombol).
//
// Command (owner):
//   .promosi on | off            on karein / band karein
//   .promosi addgrup [idgrup]    add karein group (baghair id = group tempat command bheja gaya)
//   .promosi delgrup [idgrup]    delete karein group
//   .promosi list                dekhein status + list group
//   .promosi interval <minute>    tabdeel karein jeda (minimal 5 minute)
//   .promosi set <text>          tabdeel karein isi promosi (kosongkan: .promosi set reset)
//   .promosi link <url>          tabdeel karein link
//   .promosi label <text>       tabdeel karein label link
//   .promosi test                bhejein abhi ke sab group terdaftar
//
// Wajib: tambahkan 1 baris di index.js, tepat baad `currentSock = sock`:
//   global.sock = sock

import { primaryPrefix } from '../../lib/engine/plugins.js'

const DEFAULTS = {
    on: false,
    interval: 20, // minute
    groups: [],
    text: '',
    link: 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d',
    button: 'information',
    lastRun: 0
}

const MIN_INTERVAL = 5
const TICK = 30 * 1000
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

// ───────── config (disimpan di global.kdb supaya awet baad restart) ─────────
const getCfg = () => ({ ...DEFAULTS, ...(global.kdb?.promosi || {}) })

// global.kdb hai Proxy: zaroori hai di-assign ulang agar tersimpan ke file
const saveCfg = (patch) => {
    global.kdb.promosi = { ...getCfg(), ...patch }
}

// ───────── isi paigham (gaya info.js) ─────────
function buildMessage(cfg) {
    const nama = global.namebot || 'Bot'
    const p = primaryPrefix() || '.'

    const body = `> *halow semuanya, ${nama} izin promosi yaa*`
    const footer = (cfg.text?.trim() || `
${nama} siap bantu kebutuhan aap.

Check karein produk jo tersedia lewat *${p}produk*, ya ketik *${p}menu* ke liye dekhein sab feature.

Ke liye maloomat terbaru, update, aur promo lainnya, meherbani kar ke kunjungi saluran resmi di link bawah ye
`).trim()

    return { body, footer }
}

// Urutan percobaan: tasveer URL -> text biasa. Link ditulis di akhir paigham (baghair tombol).
async function sendPromo(sock, jid, cfg) {
    const { body, footer } = buildMessage(cfg)
    const text = [body, footer, `${cfg.button}: ${cfg.link}`].join('\n\n')

    if (global.kthumb?.utama) {
        try {
            return await sock.sendMessage(jid, { image: { url: global.kthumb.utama }, caption: text })
        } catch (e) {
            console.error('[PROMOSI] tasveer nakaam:', e.message)
        }
    }

    return sock.sendMessage(jid, { text })
}

async function broadcast(sock, cfg) {
    let ok = 0
    let fail = 0
    for (const jid of cfg.groups) {
        try {
            await sendPromo(sock, jid, cfg)
            ok++
        } catch (e) {
            fail++
            console.error(`[PROMOSI] nakaam bhejein ke ${jid}:`, e.message)
        }
        // jeda acak antar group supaya nahi terlihat seperti spam massal
        await sleep(5000 + Math.floor(Math.random() * 5000))
    }
    return { ok, fail }
}

// ───────── scheduler ─────────
// Check karein tiap 30 second, bhejein agar ho chuka lewat `interval` minute sejak lastRun.
// lastRun disimpan di db, jadi jadwal aage barhein normal baad restart.
let running = false

async function tick() {
    if (running) return
    const cfg = getCfg()
    if (!cfg.on || !cfg.groups.length) return
    if (Date.now() - cfg.lastRun < cfg.interval * 60 * 1000) return

    const sock = global.sock
    if (!sock?.user) return

    running = true
    try {
        saveCfg({ lastRun: Date.now() })
        const { ok, fail } = await broadcast(sock, cfg)
        console.log(`[PROMOSI] terkirim ${ok} group, nakaam ${fail}`)
    } catch (e) {
        console.error('[PROMOSI] tick error:', e.message)
    } finally {
        running = false
    }
}

// plugin di-hot-reload: bersihkan timer purana supaya nahi dobel
if (global.__promosiTimer) clearInterval(global.__promosiTimer)
global.__promosiTimer = setInterval(tick, TICK)
global.__promosiTimer.unref?.()

// ───────── command ─────────
let handler = async (m, { sock, text, prefix, jid, reply }) => {
    const p = prefix || primaryPrefix() || '.'
    // pisahkan sub-command se isinya Baghair merusak baris naya (text promosi sakta hai multi-baris)
    const parsed = String(text || '').trim().match(/^(\S*)\s*([\s\S]*)$/)
    const sub = parsed?.[1] || ''
    const value = (parsed?.[2] || '').trim()
    const cfg = getCfg()

    switch (sub.toLowerCase()) {
        case 'on': {
            if (!cfg.groups.length) return reply(`Abhi nahi maujood hai group. Add karein dulu ke sath *${p}promosi addgrup*`)
            saveCfg({ on: true, lastRun: 0 })
            return reply(`Auto promosi *on*. Bheja gaya tiap *${cfg.interval} minute* ke *${cfg.groups.length}* group (kiriman pertama mein ±30 second).`)
        }

        case 'off': {
            saveCfg({ on: false })
            return reply('Auto promosi *dimatikan*.')
        }

        case 'addgrup': {
            const target = value || (m.isGroup ? jid : '')
            if (!target.endsWith('@g.us')) return reply(`Bhejein command ye di mein group, ya istemal karein id group:\n${p}promosi addgrup 1203xxxxxxxx@g.us\n\n(id group sakta hai dilihat ke sath *${p}idgrup*)`)
            if (cfg.groups.includes(target)) return reply('Group wo ho chuka maujood hai di list.')
            saveCfg({ groups: [...cfg.groups, target] })
            return reply(`Group shamil kiya gaya. Total: *${cfg.groups.length + 1}* group.`)
        }

        case 'delgrup': {
            const target = value || (m.isGroup ? jid : '')
            if (!cfg.groups.includes(target)) return reply('Group wo nahi maujood hai di list.')
            saveCfg({ groups: cfg.groups.filter(g => g !== target) })
            return reply('Group delete kiya gaya se list promosi.')
        }

        case 'interval': {
            const minutes = parseInt(value)
            if (!minutes || minutes < MIN_INTERVAL) return reply(`Isi number minute, minimal *${MIN_INTERVAL}*.\nMisaal: ${p}promosi interval 20`)
            saveCfg({ interval: minutes })
            return reply(`Jeda promosi tabdeel kiya gaya jadi *${minutes} minute*.`)
        }

        case 'set': {
            if (!value) return reply(`Teksnya abhi nahi diisi.\nMisaal: ${p}promosi set Halo sab! Maujood hai promo din ye...\n\nReset ke text bawaan: ${p}promosi set reset`)
            saveCfg({ text: value.toLowerCase() === 'reset' ? '' : value })
            return reply(value.toLowerCase() === 'reset' ? 'Teks promosi dikembalikan ke bawaan.' : 'Teks promosi diperbarui.')
        }

        case 'link': {
            if (!/^https?:\/\//i.test(value)) return reply(`Isi link jo valid.\nMisaal: ${p}promosi link `)
            saveCfg({ link: value })
            return reply('Link diperbarui.')
        }

        case 'label':
        case 'tombol': {
            if (!value) return reply(`Isi label link-nya.\nMisaal: ${p}promosi label kunjungi saluran`)
            saveCfg({ button: value.slice(0, 25) })
            return reply('Label link diperbarui.')
        }

        case 'test': {
            if (!cfg.groups.length) return reply(`Abhi nahi maujood hai group. Add karein dulu ke sath *${p}promosi addgrup*`)
            await reply(`Bhej raha promosi ke ${cfg.groups.length} group...`)
            const { ok, fail } = await broadcast(sock, cfg)
            return reply(`Khatam. Kamyab: *${ok}*, nakaam: *${fail}*`)
        }

        case 'list': {
            const lines = []
            for (const [i, g] of cfg.groups.entries()) {
                const meta = await sock.groupMetadata(g).catch(() => null)
                lines.push(`${i + 1}. ${meta?.subject || '(tidak bisa dibaca)'}\n   ${g}`)
            }
            return reply(
                `╭─▣「 *AUTO PROMOSI* 」▣─╮\n` +
                `│ Status : *${cfg.on ? 'aktif' : 'nonaktif'}*\n` +
                `│ Jeda   : *${cfg.interval} minute*\n` +
                `│ Tombol : *${cfg.button}*\n` +
                `│ Link   : ${cfg.link}\n` +
                `│ Text   : ${cfg.text ? 'kustom' : 'bawaan'}\n` +
                `╰─────────────➤\n\n` +
                (lines.length ? `List group:\n${lines.join('\n')}` : 'Belum ada grup terdaftar.')
            )
        }

        default:
            return reply(
                `*AUTO PROMOSI*\n\n` +
                `${p}promosi on / off\n` +
                `${p}promosi addgrup [idgrup]\n` +
                `${p}promosi delgrup [idgrup]\n` +
                `${p}promosi list\n` +
                `${p}promosi interval <minute>\n` +
                `${p}promosi set <text>\n` +
                `${p}promosi link <url>\n` +
                `${p}promosi label <text>\n` +
                `${p}promosi test`
            )
    }
}

handler.command = ['promosi']
handler.tags = ['owner']
handler.owner = true

export default handler
