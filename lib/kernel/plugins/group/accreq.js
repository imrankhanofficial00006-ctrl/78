// cr: Abdul MD
import { waError } from '../../lib/platform/wa.js'
import { formatWib, saveDB } from '../../lib/core/system.js'
import { primaryPrefix } from '../../lib/engine/plugins.js'

// Terima / tolak permintaan bergabung ke group (feature "Setujui member naya" di info group).
// Taruh di: plugins/group/accreq.js
//
//   .listreq                       dekhein list jo minta dakhil hon
//   .accreq all                    terima Sab
//   .accreq 10                     terima 10 pertama (sesuai urutan .listreq)
//   .accreq 628123456789 0812...   terima number tertentu (boleh banyak, pisah spasi / koma)
//   .tolakreq all | 10 | number     tolak, formatnya sama
//
// Auto respon (baghair .accreq): di group, admin cukup ketik
//   acc all        terima sab
//   acc 1          terima 1 pertama
// .acc bhi istemal hota hai feature store (.acc INV-0001), jadi plugin ye menanganinya zyada dulu:
//   - "acc all" / "acc <jumlah>" / "acc <number>" di group  -> terima permintaan dakhil hon group
//   - selain wo (mis. acc INV-0001, ya di chat pribadi) -> diteruskan ke feature store seperti biasa
// Supaya plugin ye dipanggil zyada dulu se store/acc.js, restart bot baad memasang (urutan muat A-Z).
// .tolak sengaja nahi istemal hota hai (bentrok ke sath game & store): istemal karein .tolakreq.
//
// NOTIF Automatic (baghair command): begitu maujood hai jo minta dakhil hon group, bot bhej raha paigham ke group
// jo memanggil admin, lengkap ke sath tombol pilihan (single select):
//   - Acc sab / Acc 1 pertama / Acc 5 pertama
//   - Chunein number (personal): acc Sirf number jo dipilih
//   - Tolak sab / Tolak 1 pertama
// Permintaan jo dakhil hon beruntun digabung jadi satu paigham (maks. 1 paigham per minute per group).
//   .reqnotif off | on   band karein / on karein notif ke liye group ye (bawaan: nyala), sirf admin
//   .reqnotif all off|on band karein / on karein notif ke liye Sab group, sirf owner
// Syarat: bot admin di group, "Setujui member naya" on.
//
// Sirf admin ke liye hai group. Akun bot zaroori hai admin di group wo.

const CHUNK = 20            // WhatsApp zyada aman diproses bertahap
const SHOW = 15             // maksimal baris jo ditampilkan di paigham
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

const digitsOf = (j) => String(j || '').split('@')[0].split(':')[0].replace(/\D/g, '')
// 08xxx -> 628xxx
const normNum = (n) => {
    let d = String(n || '').replace(/\D/g, '')
    if (d.startsWith('0')) d = '62' + d.slice(1)
    return d
}
// number jo ditampilkan: istemal karein number telepon agar maujood hai (jid sakta hai berupa LID)
const phoneOf = (r) => digitsOf(r.phone_number || r.pn || r.jid)

const methodLabel = (r) => {
    const v = String(r.request_method || '').toLowerCase()
    if (v.includes('invite')) return 'lewat link'
    if (v.includes('linked')) return 'lewat komunitas'
    if (v.includes('non_admin')) return 'ditambah member'
    return ''
}

const rowText = (r, i) => {
    const t = Number(r.request_time)
    const when = Number.isFinite(t) && t > 0 ? formatWib(t < 1e12 ? t * 1000 : t) : ''
    const via = methodLabel(r)
    return `${i + 1}. @${phoneOf(r)}${via ? ` · ${via}` : ''}${when ? `\n    ${when}` : ''}`
}

async function getPending(sock, jid) {
    const list = await sock.groupRequestParticipantsList(jid)
    return Array.isArray(list) ? list.filter(r => r?.jid) : []
}

// ═══════════════ NOTIF Automatic: maujood hai jo minta dakhil hon ═══════════════
const DEBOUNCE = () => Number(global.reqJoinDelay ?? 4000)      // thora intezar karein, gabungkan permintaan beruntun
const COOLDOWN = () => Number(global.reqJoinCooldown ?? 60000)  // maks. 1 notif per group per minute
const notifyTimers = (global.__reqJoinTimers ||= new Map())
const lastNotify = (global.__reqJoinLast ||= new Map())

const notifyOn = (jid) => !global.kdb?.reqnotifAllOff && !global.kdb?.reqnotifOff?.[jid]

function buildNotice(pending, p) {
    const N = pending.length
    const list = pending.slice(0, 5).map((r, i) => {
        const via = methodLabel(r)
        return `${i + 1}. +${phoneOf(r)}${via ? ` · ${via}` : ''}`
    }).join('\n')
    const more = N > 5 ? `\n…aur ${N - 5} lainnya` : ''

    const terima = [{ title: `✅ Acc sab (${N})`, description: 'Terima sab jo menunggu', id: `${p}accreq all` }]
    if (N > 1) terima.push({ title: '✅ Acc 1 pertama', description: 'Terima jo paling purana menunggu', id: `${p}accreq 1` })
    if (N > 5) terima.push({ title: '✅ Acc 5 pertama', description: 'Terima 5 jo paling purana menunggu', id: `${p}accreq 5` })

    // personal: acc / tolak sirf number jo dipilih
    const personal = pending.slice(0, 5).map((r, i) => ({
        title: `${i + 1}. +${phoneOf(r)}`.slice(0, 24),
        description: `Acc number ye saja${methodLabel(r) ? ` (${methodLabel(r)})` : ''}`,
        id: `${p}accreq ${phoneOf(r)}`
    }))

    const tolak = [{ title: '❌ Tolak sab', description: 'Tolak sab jo menunggu', id: `${p}tolakreq all` }]
    if (N > 1) tolak.push({ title: '❌ Tolak 1 pertama', description: 'Tolak jo paling purana menunggu', id: `${p}tolakreq 1` })

    return {
        text: `📥 *PERMINTAAN BERGABUNG*\n\n*${N}* shakhs menunggu persetujuan:\n${list}${more}\n\nAdmin, chunein tindakan lewat tombol di bawah 👇`,
        footer: `Tolak number tertentu: ${p}tolakreq <number> · Band karein notif: ${p}reqnotif off`,
        buttons: [{
            type: 'list',
            text: '📋 Chunein tindakan',
            sections: [
                { title: 'Terima', rows: terima },
                { title: 'Chunein number (personal)', rows: personal },
                { title: 'Tolak', rows: tolak }
            ]
        }]
    }
}

async function sendNotice(sock, jid) {
    let pending
    try { pending = await getPending(sock, jid) } catch { return } // bot nahi hai admin / feature persetujuan mati
    if (!pending.length) {
        // list di server kadang abhi nahi terbarui waqt event naya dakhil hon: koshish karein sekali dobara
        await sleep(3000)
        try { pending = await getPending(sock, jid) } catch { return }
        if (!pending.length) return
    }

    let admins = []
    try {
        const meta = await sock.groupMetadata(jid)
        const me = [sock.user?.id, sock.user?.lid].filter(Boolean).map(j => digitsOf(j))
        admins = (meta?.participants || []).filter(x => x.admin && !me.includes(digitsOf(x.id))).map(x => x.id).slice(0, 50)
    } catch { }

    const p = primaryPrefix() ?? '.'
    const n = buildNotice(pending, p)
    lastNotify.set(jid, Date.now())

    // mentions baghair text @ = admin tetap sakta hai notifikasi, paigham tetap rapi (gaya hidetag)
    try {
        await sock.sendButtons(jid, { text: n.text, footer: n.footer, buttons: n.buttons, mentions: admins })
    } catch {
        const fallback = pending.slice(0, 5).map((r, i) => `• ${p}accreq ${phoneOf(r)}`).join('\n')
        await sock.sendMessage(jid, { text: `${n.text}\n\n${p}accreq all → terima sab\n${fallback}`, mentions: admins })
    }
}

// dipanggil se event Baileys "group.join-request"
async function onRequest(sock, u) {
    if (!u || u.action !== 'created') return // abaikan dibatalkan / ditolak
    const jid = u.id
    if (!jid || !String(jid).endsWith('@g.us') || !notifyOn(jid) || notifyTimers.has(jid)) return
    const wait = Math.max(DEBOUNCE(), (lastNotify.get(jid) || 0) + COOLDOWN() - Date.now())
    notifyTimers.set(jid, setTimeout(async () => {
        notifyTimers.delete(jid)
        try { await sendNotice(sock, jid) } catch (e) { console.error('[REQJOIN]', e.message) }
    }, wait))
}

// pasang pendengar event sekali per koneksi. Logika lewat global.__reqJoinHandler supaya
// agar plugin ye di-update (.editplugin), versi barunya langsung istemal hota hai baghair restart.
global.__reqJoinHandler = onRequest
function hook(sock) {
    if (!sock?.ev || sock.__reqJoinHook) return
    sock.__reqJoinHook = true
    sock.ev.on('group.join-request', (u) => { Promise.resolve(global.__reqJoinHandler?.(sock, u)).catch(() => { }) })
}
hook(global.sock)
clearInterval(global.__reqJoinWatch)
// koneksi naya (reconnect) automatic dipasangi dobara
global.__reqJoinWatch = setInterval(() => hook(global.sock), 5000)
global.__reqJoinWatch.unref?.()

// "acc all" / "acc 5" / "acc 628xxx" = permintaan dakhil hon group. ID order store (INV-0001) punya huruf, jadi nahi tertukar.
const isJoinForm = (tokens) => tokens.length > 0 && tokens.every(t =>
    /^(all|semua|everyone)$/i.test(t) || /^\d{1,4}$/.test(t) || normNum(t).length >= 8)

async function storeAcc(m, ctx) {
    const mod = await import('../store/acc.js').catch(() => null)
    const run = mod?.default
    if (typeof run !== 'function') return ctx.reply(`Format: ${ctx.prefix || '.'}acc <all|jumlah|number>   (terima permintaan dakhil hon group)`)
    if (run.owner && !ctx.isOwner) return ctx.reply(global.mess?.owner || 'Khusus owner.')
    return run(m, ctx)
}

// ═══════════════ HANDLER AKSES: group / admin / owner ═══════════════
// Dicek per command di mein handler (nahi hai handler.group = true di plugin), kyunke .acc bhi milik
// store aur zaroori hai tetap jalan di chat pribadi. Owner automatic lolos check karein admin & group-admin.
//   group : sirf di mein group
//   admin : admin group (owner lolos)
//   owner : sirf owner
//   silent: agar ditolak cukup reaksi 🚫 (tombol notif sakta hai ditekan siapa saja, mat spam group)
const ACCESS = {
    accreq:    { group: true, admin: true, silent: true },
    accjoin:   { group: true, admin: true, silent: true },
    tolakreq:  { group: true, admin: true, silent: true },
    tolakjoin: { group: true, admin: true, silent: true },
    rejectreq: { group: true, admin: true, silent: true },
    listreq:   { group: true, admin: true },
    reqjoin:   { group: true, admin: true },
    reqnotif:  { group: true, admin: true }
}
const OWNER_ONLY = { group: false, admin: false, owner: true }

// true = ditolak (balasan ho chuka bheja gaya)
async function denied(m, ctx, rule) {
    const { sock, jid, reply, isOwner, isAdmin } = ctx
    const isGroup = String(jid || '').endsWith('@g.us')
    if (rule.owner && !isOwner) { await reply(global.mess?.owner || 'Khusus owner.'); return true }
    if (rule.group && !isGroup) { await reply(global.mess?.group || 'Fitur ini cuma jalan di dalam grup ya!'); return true }
    if (rule.admin && !isAdmin && !isOwner) {
        if (rule.silent) await sock.sendMessage(jid, { react: { text: '🚫', key: m.key } }).catch(() => null)
        else await reply(global.mess?.admin || 'Khusus admin.')
        return true
    }
    return false
}

let handler = async (m, ctx) => {
    const { sock, text, command, prefix, jid, reply, isOwner, isAdmin } = ctx
    const cmd = String(command || '').toLowerCase()
    const isGroup = String(jid || '').endsWith('@g.us')

    // .acc: permintaan dakhil hon group agar bentuknya "all" / number / number, selain wo milik store
    if (cmd === 'acc') {
        const tk = String(text || '').split(/[\s,;]+/).filter(Boolean)
        if (!isGroup || !isJoinForm(tk)) return storeAcc(m, ctx)
        if (!isAdmin && !isOwner) return // nahi hai admin: diam saja (nahi spam group)
    } else {
        const argNow = String(text || '').trim().toLowerCase()
        // .reqnotif all on|off = saklar global, sirf owner (sakta hai se mana saja)
        const globalSwitch = cmd === 'reqnotif' && /^(all|semua|global)\b/.test(argNow)
        if (await denied(m, ctx, globalSwitch ? OWNER_ONLY : (ACCESS[cmd] || { group: true, admin: true }))) return
    }

    // .reqnotif on|off
    if (cmd === 'reqnotif') {
        const arg = String(text || '').trim().toLowerCase()
        const off = (global.kdb.reqnotifOff ||= {})
        const gm = arg.match(/^(?:all|semua|global)\s*(\S*)/)
        if (gm) {
            const v = gm[1]
            if (/^(off|mati|0|false)$/.test(v)) { global.kdb.reqnotifAllOff = true; try { saveDB(global.kdb) } catch { } return reply('🔕 Notif permintaan dakhil hon *dimatikan ke liye Sab group*.') }
            if (/^(on|nyala|1|true)$/.test(v)) { delete global.kdb.reqnotifAllOff; try { saveDB(global.kdb) } catch { } return reply('🔔 Notif permintaan dakhil hon *dinyalakan ke liye sab group* (kecuali jo dimatikan per group).') }
            return reply(`Notif global: *${global.kdb.reqnotifAllOff ? 'MATI' : 'NYALA'}*\n\n${prefix}reqnotif all on\n${prefix}reqnotif all off`)
        }
        if (/^(off|mati|0|false)$/.test(arg)) { off[jid] = true; try { saveDB(global.kdb) } catch { } return reply('🔕 Notif permintaan dakhil hon group *dimatikan* ke liye group ye.') }
        if (/^(on|nyala|1|true)$/.test(arg)) { delete off[jid]; try { saveDB(global.kdb) } catch { } return reply('🔔 Notif permintaan dakhil hon group *dinyalakan* ke liye group ye.') }
        return reply(`Notif permintaan dakhil hon: *${off[jid] ? 'MATI' : 'NYALA'}*\n\n${prefix}reqnotif on\n${prefix}reqnotif off`)
    }

    const isReject = /^(tolakreq|tolakjoin|rejectreq)$/.test(cmd)
    const isList = /^(listreq|reqjoin)$/.test(cmd)

    let pending
    try {
        pending = await getPending(sock, jid)
    } catch (e) {
        return reply(`Nakaam mengambil list permintaan.\n${waError(e)}`)
    }

    // ───────── .listreq ─────────
    if (isList) {
        if (!pending.length) {
            return reply('📭 Tidak ada permintaan bergabung.\n\n_Pastikan "Setujui anggota baru" aktif di info grup._')
        }
        const rows = pending.slice(0, SHOW).map(rowText).join('\n')
        const more = pending.length > SHOW ? `\n…aur ${pending.length - SHOW} lainnya` : ''
        return reply(
            `📥 *PERMINTAAN BERGABUNG* (${pending.length})\n\n${rows}${more}\n\n` +
            `acc all → terima sab\nacc 10 → terima 10 pertama\n${prefix}tolakreq all → tolak sab`,
            { mentions: pending.slice(0, SHOW).map(r => `${phoneOf(r)}@s.whatsapp.net`) }
        )
    }

    // ───────── .acc / .tolak ─────────
    const tokens = String(text || '').split(/[\s,;]+/).filter(Boolean)

    if (!tokens.length) {
        return reply(
            `*${isReject ? 'TOLAK' : 'TERIMA'} PERMINTAAN BERGABUNG*\n\n` +
            `Menunggu: *${pending.length}* permintaan\n\n` +
            `Contoh:\n` +
            `${prefix}${cmd} all\n` +
            `${prefix}${cmd} 10\n` +
            `${prefix}${cmd} 628123456789 08123456780\n\n` +
            `Dekhein list: ${prefix}listreq`
        )
    }

    if (!pending.length) return reply('📭 Nahi maujood hai permintaan bergabung jo menunggu.')

    let targets = []
    const first = tokens[0].toLowerCase()

    if (/^(all|semua|everyone)$/.test(first)) {
        targets = pending
    } else if (tokens.length === 1 && /^\d{1,4}$/.test(first)) {
        const n = Number(first)
        if (n < 1) return reply('Jumlah minimal 1.')
        targets = pending.slice(0, n)
    } else {
        const wanted = new Set(tokens.map(normNum).filter(n => n.length >= 8))
        if (!wanted.size) return reply(`Format ghalat hai. Ketik *${prefix}${cmd}* ke liye dekhein contoh.`)
        targets = pending.filter(r => wanted.has(phoneOf(r)) || wanted.has(digitsOf(r.jid)))
        if (!targets.length) return reply('Nomor itu tidak ada di daftar permintaan.\nCek dengan ' + prefix + 'listreq')
    }

    if (targets.length > CHUNK) await reply(`⏳ Memproses ${targets.length} permintaan...`)

    const action = isReject ? 'reject' : 'approve'
    const okList = []
    let failed = 0
    let lastError = ''

    for (let i = 0; i < targets.length; i += CHUNK) {
        const part = targets.slice(i, i + CHUNK)
        try {
            const res = await sock.groupRequestParticipantsUpdate(jid, part.map(r => r.jid), action)
            if (Array.isArray(res) && res.length) {
                for (const r of res) {
                    const hit = part.find(p => p.jid === r.jid)
                    if (String(r.status) === '200') okList.push(hit || { jid: r.jid })
                    else failed++
                }
            } else {
                okList.push(...part)
            }
        } catch (e) {
            failed += part.length
            lastError = waError(e)
            if (/bukan admin/i.test(lastError)) break // nahi maujood hai gunanya aage barhein
        }
        if (i + CHUNK < targets.length) await sleep(1200)
    }

    const done = isReject ? 'ditolak' : 'diterima'
    const icon = isReject ? '❌' : '✅'
    const shown = okList.slice(0, SHOW).map(r => `• @${phoneOf(r) || digitsOf(r.jid)}`).join('\n')
    const rest = okList.length > SHOW ? `\n…aur ${okList.length - SHOW} lainnya` : ''

    let out = `${icon} *${okList.length}* permintaan ${done}`
    if (failed) out += `\n⚠️ ${failed} gagal${lastError ? `: ${lastError}` : ''}`
    if (okList.length) out += `\n\n${shown}${rest}`
    const left = Math.max(0, pending.length - okList.length)
    out += `\n\nSisa menunggu: ${left}`

    return reply(out, { mentions: okList.slice(0, SHOW).map(r => `${phoneOf(r) || digitsOf(r.jid)}@s.whatsapp.net`) })
}

handler.command = ['accreq', 'tolakreq', 'listreq', 'accjoin', 'tolakjoin', 'reqjoin', 'reqnotif', 'acc']
handler.help = ['accreq <all|jumlah|nomor>', 'tolakreq <all|jumlah|nomor>', 'listreq', 'reqnotif <on|off>']
handler.tags = ['group']
// group & admin dicek di mein handler (supaya .acc milik store tetap jalan di chat pribadi ke liye owner)

export default handler
