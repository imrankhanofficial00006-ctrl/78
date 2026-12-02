// cr: Abdul MD
import fs from 'fs'
import path from 'path'
import { isOwnerNumber } from '../../lib/core/system.js'

const SPAM_COUNT = 10 // jumlah default agar nahi diisi
const MAX_COUNT = 50 // limit maksimal per tembakan (hindari spam berlebihan / limit WhatsApp)
const SPAM_DELAY_MS = 700
const MAX_PER_PACK = 50 // limit stiker mein satu paket
const MAX_NAME = 30
const DEFAULT_NAME = 'default'
const REACT_MAX_AGE_MS = 60 * 1000 // reaction purana (mis. terkirim waqt bot offline) diabaikan

const KEY_PACKS = 'rstc' // { naam: [stiker, ...] }
const KEY_REACT = 'rstcReact' // { on: true, map: { '🔥': { pack, count } } }
const LEGACY_FILES = ['./database/kernel/rstc.json', './data/rstc.json']

const sleep = (ms) => new Promise(r => setTimeout(r, ms))

// ───────── penyimpanan (global.kdb -> automatic tersimpan lewat proxy) ─────────

// data purana sakta hai berupa { naam: stiker } (satu stiker) -> jadikan paket
const normalize = (raw) => {
    const out = {}
    for (const [k, v] of Object.entries(raw || {})) out[k] = Array.isArray(v) ? v : (v ? [v] : [])
    return out
}

function packsDb() {
    if (global.kdb[KEY_PACKS] === undefined) {
        let raw = null
        for (const f of LEGACY_FILES) {
            try {
                if (!fs.existsSync(f)) continue
                raw = JSON.parse(fs.readFileSync(f, 'utf8'))
                try {
                    fs.mkdirSync('./database/kernel/backup-lama', { recursive: true })
                    fs.renameSync(f, path.join('./database/kernel/backup-lama', 'rstc.json'))
                } catch {}
                break
            } catch {}
        }
        global.kdb[KEY_PACKS] = normalize(raw)
    }
    return global.kdb[KEY_PACKS]
}

function reactDb() {
    const d = (global.kdb[KEY_REACT] ||= {})
    if (typeof d.on !== 'boolean') d.on = true
    d.map ||= {}
    return d
}

// assign ke proxy -> database ikut tersimpan
const save = () => {
    try {
        global.kdb[KEY_PACKS] = packsDb()
        global.kdb[KEY_REACT] = reactDb()
    } catch (e) { console.error('[RSTC]', e.message) }
}

const cleanName = (n) => String(n || '').toLowerCase().replace(/\s+/g, ' ').trim().slice(0, MAX_NAME) || DEFAULT_NAME

const packs = {
    names: () => Object.keys(packsDb()).filter(k => packsDb()[k]?.length),
    get: (name) => packsDb()[cleanName(name)] || null,
    add(name, entry) {
        const key = cleanName(name)
        const pack = (packsDb()[key] ||= [])
        if (pack.some(s => s.fileSha256 && s.fileSha256 === entry.fileSha256)) return { ok: false, key, msg: `Stiker wo ho chuka maujood hai di paket *${key}*.` }
        if (pack.length >= MAX_PER_PACK) return { ok: false, key, msg: `Paket *${key}* ho chuka bhara hua (maks ${MAX_PER_PACK} stiker).` }
        pack.push(entry)
        save()
        return { ok: true, key, msg: `Stiker ke-${pack.length} kamyab shamil kiya gaya ke *${key}*` }
    },
    removePack(name) {
        const key = cleanName(name)
        const db = packsDb()
        if (!db[key]) return `Paket *${key}* nahi mila.`
        const n = db[key].length
        delete db[key]
        save()
        return `Paket *${key}* (${n} stiker) delete kiya gaya.`
    },
    removeAt(name, no) {
        const key = cleanName(name)
        const pack = packsDb()[key]
        if (!pack || no < 1 || no > pack.length) return null
        pack.splice(no - 1, 1)
        if (!pack.length) delete packsDb()[key]
        save()
        return `Stiker number ${no} delete kiya gaya se *${key}*${pack.length ? ` (sisa ${pack.length})` : ' (paket khali, ikut delete kiya gaya)'}.`
    },
    removeSticker(name, sha) {
        const key = cleanName(name)
        const pack = packsDb()[key]
        if (!pack) return `Paket *${key}* nahi mila.`
        const i = pack.findIndex(s => s.fileSha256 === sha)
        if (i < 0) return `Stiker wo nahi maujood hai di paket *${key}*.`
        pack.splice(i, 1)
        if (!pack.length) delete packsDb()[key]
        save()
        return `Stiker delete kiya gaya se *${key}*${pack.length ? ` (sisa ${pack.length})` : ' (paket khali, ikut delete kiya gaya)'}.`
    }
}

// ───────── emoji ─────────

// VS16 aur skin tone dibuang supaya "❤" = "❤️" aur "👍🏽" = "👍"
const normEmoji = (t) => String(t || '')
    .replace(/[\uFE0E\uFE0F]/g, '')
    .replace(/[\u{1F3FB}-\u{1F3FF}]/gu, '')
    .trim()

const EMOJI_RE = /\p{Extended_Pictographic}|\p{Regional_Indicator}|[#*0-9]\u20E3/u
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

// ke liye tampilan: simbol text (mis. ❤) diberi VS16 supaya muncul sebagai emoji berwarna
const showEmoji = (e) => (e.length === 1 && /[\u00A9\u00AE\u2190-\u21FF\u2300-\u27BF\u2B00-\u2BFF]/.test(e)) ? `${e}\uFE0F` : e

// satu emoji saja (satu grapheme), selain wo null
function parseEmoji(token) {
    const t = normEmoji(token)
    if (!t || !EMOJI_RE.test(t)) return null
    return [...segmenter.segment(t)].length === 1 ? t : null
}

// ───────── konversi field mentah stickerMessage ↔ JSON ─────────
const toBase64 = (v) => {
    if (!v) return undefined
    return Buffer.isBuffer(v) ? v.toString('base64') : Buffer.from(v).toString('base64')
}
const toStrNum = (v) => {
    if (v === undefined || v === null) return undefined
    return typeof v?.toString === 'function' ? v.toString() : String(v)
}
// kebalikan toBase64, istemal hota hai waqt menembak stiker
const fromB64 = (v) => (Buffer.isBuffer(v) || v instanceof Uint8Array) ? v : Buffer.from(v, 'base64')

const toEntry = (q) => ({
    url: q.url,
    fileSha256: toBase64(q.fileSha256),
    fileEncSha256: toBase64(q.fileEncSha256),
    mediaKey: toBase64(q.mediaKey),
    mimetype: q.mimetype,
    height: q.height,
    width: q.width,
    directPath: q.directPath,
    fileLength: toStrNum(q.fileLength),
    mediaKeyTimestamp: toStrNum(q.mediaKeyTimestamp),
    isAnimated: !!q.isAnimated,
    isAvatar: !!q.isAvatar,
    isAiSticker: !!q.isAiSticker,
    isLottie: !!q.isLottie,
    // izafi ke liye stiker gerak (preview frame pertama)
    firstFrameLength: q.firstFrameLength || undefined,
    firstFrameSidecar: toBase64(q.firstFrameSidecar),
    pngThumbnail: toBase64(q.pngThumbnail),
    stickerSentTs: toStrNum(q.stickerSentTs)
})

const toContent = (s) => ({
    url: s.url,
    fileSha256: fromB64(s.fileSha256),
    fileEncSha256: fromB64(s.fileEncSha256),
    mediaKey: fromB64(s.mediaKey),
    mimetype: s.mimetype,
    height: s.height,
    width: s.width,
    directPath: s.directPath,
    fileLength: s.fileLength,
    mediaKeyTimestamp: s.mediaKeyTimestamp,
    isAnimated: s.isAnimated,
    isAvatar: s.isAvatar,
    isAiSticker: s.isAiSticker,
    isLottie: s.isLottie,
    ...(s.firstFrameLength ? { firstFrameLength: s.firstFrameLength } : {}),
    ...(s.firstFrameSidecar ? { firstFrameSidecar: fromB64(s.firstFrameSidecar) } : {}),
    ...(s.pngThumbnail ? { pngThumbnail: fromB64(s.pngThumbnail) } : {}),
    ...(s.stickerSentTs ? { stickerSentTs: s.stickerSentTs } : {})
})

// urutan acak baghair pengulangan sampai sab stiker bahir niklein, lalu diacak ulang
// (stiker jo sama nahi muncul dua kali berturut-turut)
function* shuffled(list) {
    let last = -1
    while (true) {
        const order = list.map((_, i) => i)
        for (let i = order.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [order[i], order[j]] = [order[j], order[i]]
        }
        if (order.length > 1 && order[0] === last) order.push(order.shift())
        for (const i of order) { last = i; yield list[i] }
    }
}

// ───────── menembak (istemal hota hai command aur reaction) ─────────

// chat jo ho raha ditembak, supaya nahi tumpang tindih
const running = new Set()

const clampCount = (n) => Math.min(MAX_COUNT, Math.max(1, Math.floor(Number(n)) || SPAM_COUNT))

async function fire(sock, chat, target, pack, count) {
    const picker = shuffled(pack)
    running.add(chat)
    try {
        for (let i = 0; i < count; i++) {
            const sticker = picker.next().value
            await sock.relayMessage(chat, {
                messageContextInfo: { messageAssociation: { associationType: 11, parentMessageKey: target } },
                stickerMessage: toContent(sticker)
            }, {})
            if (i < count - 1) await sleep(SPAM_DELAY_MS)
        }
    } finally {
        running.delete(chat)
    }
}

// "ara 20" -> { name: 'ara', count: 20 }; token terakhir berupa number = jumlah
function parsePackArgs(tokens) {
    const parts = [...tokens]
    let count = SPAM_COUNT
    let capped = false
    if (parts.length && /^\d+$/.test(parts[parts.length - 1])) count = parseInt(parts.pop(), 10)
    if (count > MAX_COUNT) { count = MAX_COUNT; capped = true }
    return { name: parts.join(' ') || DEFAULT_NAME, count, capped }
}

// ───────── tembak lewat reaction emoji ─────────

const numOf = (j) => String(j || '').split('@')[0].split(':')[0]

const isBotJid = (sock, j) => {
    const n = numOf(j)
    return !!n && [sock.user?.id, sock.user?.lid].filter(Boolean).map(numOf).includes(n)
}

// jo bereaksi zaroori hai owner: akun bot sendiri, ya number jo terdaftar sebagai owner
async function reactorIsOwner(sock, key) {
    if (key.fromMe) return true
    const candidates = [key.participant, key.participantAlt, key.participantPn, key.remoteJid]
        .filter(j => j && !/@g\.us$/.test(j))
    for (const j of candidates) {
        const n = numOf(j)
        if (n && await isOwnerNumber(sock, n).catch(() => false)) return true
    }
    return false
}

// Key paigham target par event reaction dihitung se sudut pandang jo bereaksi.
// relayMessage butuh sudut pandang akun bot, jadi dikonversi agar jo bereaksi nahi hai akun bot.
function targetFor(sock, rkey, tgt, chat) {
    const isGroup = /@g\.us$/.test(chat)

    if (rkey.fromMe) {
        return { remoteJid: chat, fromMe: !!tgt.fromMe, id: tgt.id, participant: isGroup ? tgt.participant : undefined }
    }

    const reactor = rkey.participant || rkey.remoteJid
    if (tgt.fromMe) {
        // paigham milik jo bereaksi (owner), nahi hai milik bot
        return { remoteJid: chat, fromMe: false, id: tgt.id, participant: isGroup ? reactor : undefined }
    }

    // paigham milik shakhs lain: di chat pribadi berarti milik bot
    const author = isGroup ? tgt.participant : undefined
    return { remoteJid: chat, fromMe: isGroup ? isBotJid(sock, author) : true, id: tgt.id, participant: author }
}

const seenReactions = new Map()

async function onReaction(sock, ev) {
    const r = ev?.reaction
    const tgt = ev?.key
    if (!sock || !r?.key || !tgt?.id) return

    const emoji = normEmoji(r.text)
    if (!emoji) return // reaction delete kiya gaya

    const cfg = reactDb()
    if (cfg.on === false) return
    const rule = cfg.map[emoji]
    if (!rule) return

    // abaikan reaction purana (terkirim waqt bot offline / sinkronisasi ulang)
    const ts = Number(String(r.senderTimestampMs ?? ''))
    if (ts && Date.now() - ts > REACT_MAX_AGE_MS) return

    // satu reaction mat diproses dua kali
    const dedupe = `${r.key.id}|${emoji}`
    if (seenReactions.has(dedupe)) return
    seenReactions.set(dedupe, Date.now())
    if (seenReactions.size > 200) seenReactions.delete(seenReactions.keys().next().value)

    if (!(await reactorIsOwner(sock, r.key))) return

    const chat = r.key.remoteJid || tgt.remoteJid
    if (!chat || chat === 'status@broadcast' || running.has(chat)) return

    const pack = packs.get(rule.pack)
    if (!pack?.length) return

    await fire(sock, chat, targetFor(sock, r.key, tgt, chat), pack, clampCount(rule.count))
}

// Plugin nahi menerima event reaction se handler, jadi pasang pendengar sendiri di socket on.
// global.sock diganti tiap bot tersambung ulang, jadi dicek berkala aur dipasang ulang.
// Agar plugin di-reload, pendengar purana dibuang dulu supaya nahi dobel.
const WATCHER = '__rstcReactWatcher'

function installWatcher() {
    const old = global[WATCHER]
    if (old) {
        clearInterval(old.timer)
        try { old.sock?.ev.off('messages.reaction', old.fn) } catch {}
    }

    const state = { sock: null, fn: null, timer: null }

    state.fn = (events) => {
        for (const ev of events || []) {
            onReaction(state.sock, ev).catch(e => console.error('[RSTC] reaction:', e?.message || e))
        }
    }

    const attach = () => {
        const sock = global.sock
        if (!sock?.ev || typeof sock.relayMessage !== 'function' || sock === state.sock) return
        try { state.sock?.ev.off('messages.reaction', state.fn) } catch {}
        sock.ev.on('messages.reaction', state.fn)
        state.sock = sock
    }

    attach()
    state.timer = setInterval(attach, 5000)
    state.timer.unref?.()
    global[WATCHER] = state
}

installWatcher()

// ───────── text ─────────

const listText = () => {
    const names = packs.names()
    return names.length ? `Stiker tersedia:\n${names.map(n => `• ${n} (${packsDb()[n].length})`).join('\n')}` : null
}

const emojiListText = (p) => {
    const cfg = reactDb()
    const rows = Object.entries(cfg.map)
    const head = `Tembak lewat reaction: *${cfg.on ? 'aktif' : 'mati'}*`
    if (!rows.length) return `${head}\n\nBelum maujood hai emoji. Set ke sath *${p}rstc emoji <emoji> [naam] [jumlah]*`
    return `${head}\n\n${rows.map(([e, r]) => `${showEmoji(e)}  →  ${r.pack} × ${r.count}${packs.get(r.pack)?.length ? '' : '  (paket belum ada)'}`).join('\n')}`
}

const helpText = (p) =>
    `*${p}rstc* [naam] [jumlah]  (reply paigham apa saja)\n` +
    `  → tembak stiker acak se paket "naam" (default: *${DEFAULT_NAME}*) sebanyak "jumlah" (default ${SPAM_COUNT}, maks ${MAX_COUNT})\n` +
    `  → misaal: *${p}rstc ara 20*, *${p}rstc win 1*, *${p}rstc 5*\n\n` +
    `*${p}rstc add [naam]*  (reply stiker, tasveer ya gerak)\n` +
    `  → add karein stiker ke paket "naam" (default: *${DEFAULT_NAME}*), satu paket boleh banyak stiker\n\n` +
    `*${p}rstc del <naam>*\n` +
    `  → delete karein tamam paket\n` +
    `*${p}rstc del <naam> <no>*\n` +
    `  → delete karein stiker number <no> se paket\n` +
    `*${p}rstc del <naam>*  (sambil reply stiker)\n` +
    `  → delete karein stiker wo saja se paket\n\n` +
    `*${p}rstc list*\n` +
    `  → dekhein sab paket aur jumlah stikernya\n\n` +
    `*Tembak lewat reaction*\n` +
    `*${p}rstc emoji <emoji> [naam] [jumlah]*\n` +
    `  → set emoji. Baad wo cukup beri reaction emoji tersebut ke paigham apa saja\n` +
    `*${p}rstc emoji del <emoji>*  → delete karein emoji\n` +
    `*${p}rstc emoji on|off*  → on / band karein\n` +
    `*${p}rstc emoji*  → dekhein emoji jo ho chuka diset`

// ───────── command ─────────

let handler = async (m, { sock, text, prefix, reply, isOwner }) => {
    if (!isOwner) return
    const p = prefix || '.'
    const q = m.quoted
    const trimmed = String(text || '').trim()
    const sub = trimmed.split(/\s+/)[0]?.toLowerCase() || ''
    const arg = trimmed.slice(sub.length).trim()

    // ───── .rstc add [naam] ─────
    if (sub === 'add') {
        if (!q || q.mtype !== 'stickerMessage') return reply('Reply ke stiker dulu ke liye di-add.')
        const r = packs.add(arg, toEntry(q))
        return reply(`${r.msg}\n\n${listText() || ''}`.trim())
    }

    // ───── .rstc del <naam> [no]  (ya reply stiker) ─────
    if (['del', 'delete', 'remove'].includes(sub)) {
        if (!arg) return reply(`Kasih naam paketnya, misaal: *${p}rstc del naam*`)

        // reply stiker → delete karein stiker wo saja
        if (q?.mtype === 'stickerMessage') return reply(packs.removeSticker(arg, toBase64(q.fileSha256)))

        // number di akhir → delete karein stiker number wo (agar paketnya maujood hai)
        const parts = arg.split(/\s+/)
        if (parts.length > 1 && /^\d+$/.test(parts[parts.length - 1])) {
            const no = parseInt(parts[parts.length - 1], 10)
            const res = packs.removeAt(parts.slice(0, -1).join(' '), no)
            if (res) return reply(res)
        }
        return reply(packs.removePack(arg))
    }

    // ───── .rstc list ─────
    if (sub === 'list') {
        return reply(listText() || `Abhi nahi maujood hai stiker. Tambahkan dulu istemal karein *${p}rstc add [naam]* (reply stiker).`)
    }

    // ───── .rstc emoji ... ─────
    if (['emoji', 'react', 'reaksi'].includes(sub)) {
        const tokens = arg.split(/\s+/).filter(Boolean)
        const first = tokens[0]?.toLowerCase()
        const cfg = reactDb()

        if (!first || first === 'list') return reply(emojiListText(p))

        if (first === 'on' || first === 'off') {
            cfg.on = first === 'on'
            save()
            return reply(`Tembak lewat reaction abhi *${cfg.on ? 'aktif' : 'mati'}*.`)
        }

        if (['del', 'delete', 'hapus', 'remove'].includes(first)) {
            const e = parseEmoji(tokens[1])
            if (!e) return reply(`Sebutkan emojinya, misaal: *${p}rstc emoji del 🔥*`)
            if (!cfg.map[e]) return reply(`Emoji ${showEmoji(e)} abhi nahi diset.`)
            delete cfg.map[e]
            save()
            return reply(`Emoji ${showEmoji(e)} delete kiya gaya.\n\n${emojiListText(p)}`)
        }

        const e = parseEmoji(tokens[0])
        if (!e) return reply(`Wo nahi hai emoji (cukup satu emoji).\nMisaal: *${p}rstc emoji 🔥 ara 20*`)

        const { name, count, capped } = parsePackArgs(tokens.slice(1))
        if (count < 1) return reply('Jumlah minimal 1.')
        const key = cleanName(name)
        cfg.map[e] = { pack: key, count }
        save()

        const notes = []
        if (capped) notes.push(`Jumlah dibatasi maksimal ${MAX_COUNT}.`)
        if (!packs.get(key)?.length) notes.push(`Paket *${key}* abhi nahi maujood hai, tambahkan istemal karein *${p}rstc add ${key}* (reply stiker).`)
        return reply([`Reaction ${showEmoji(e)} akan menembak *${key}* sebanyak ${count}x.`, ...notes, '', emojiListText(p)].join('\n'))
    }

    // ───── .rstc [naam] [jumlah] (reply paigham apa saja) → tembak stiker ─────
    if (!q) return reply(helpText(p))

    const { name, count, capped } = parsePackArgs(trimmed.split(/\s+/).filter(Boolean))
    if (count < 1) return reply('Jumlah minimal 1.')
    const pack = packs.get(name)
    if (!pack?.length) {
        return reply(
            `Stiker *${cleanName(name)}* abhi nahi maujood hai di list.\n` +
            (listText() || `Abhi nahi maujood hai stiker sama sekali, tambahkan dulu istemal karein *${p}rstc add [naam]* (reply stiker).`)
        )
    }

    if (typeof sock.relayMessage !== 'function') return reply('Feature ye sirf tersedia di WhatsApp.')
    if (running.has(m.chat)) return reply('Abhi bhi menembak di chat ye, intezar karein khatam dulu.')

    // key paigham jo ditembak
    const target = {
        remoteJid: q.chat || m.chat,
        fromMe: !!q.fromMe,
        id: q.id,
        participant: m.isGroup ? q.senderRaw : undefined
    }

    if (capped) await reply(`Jumlah dibatasi maksimal ${MAX_COUNT}.`)

    try {
        await fire(sock, m.chat, target, pack, count)
    } catch (e) {
        console.error('[RSTC]', e)
        return reply(`❌ Nakaam menembak stiker: ${e.message}`)
    }
}

handler.command = ['rstc']
handler.help = ['rstc [nama] [jumlah]', 'rstc add [nama]', 'rstc del <nama> [no]', 'rstc list', 'rstc emoji <emoji> [nama] [jumlah]']
handler.tags = ['owner']
handler.owner = true

export default handler
