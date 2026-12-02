// cr: Abdul MD
import { getMeta, resolveTargets, botIsAdmin, waError, updateGroupSetting } from '../../lib/platform/wa.js'
import { memberIds } from '../../lib/core/data.js'
import {
    addEntry, delEntry, listEntries, applyPreset, PRESETS, saveBackup, restoreBackup, dashboard, parseHM, fmtHM, installGuardPlus
} from '../../lib/group/guardplus.js'

// Command pendukung penjaga & setting group (sirf admin):
//   .gsetting                          dasbor sab settings group
//   .preset ketat|ho raha|longgar|off   paket keamanan sekali klik
//   .trusted add|del|list @user        member tepercaya (dikecualikan se sab penjaga)
//   .blmember add|del|list @user       blacklist: automatic nikala gaya waqt join
//   .hukuman on|off|mute <warn-ke> <minute>   hukuman bertingkat: warn -> mute -> kick
//   .jadwalgc kholein 06:00 band karein 22:00   jadwal kholein/band karein group harian (WIB)
//   .gsetbackup / .gsetrestore [kode]  save karein, pulihkan, ya salin setting ke group lain
//   .autoclear on|off|<second>          delete karein automatic paigham welcome/goodbye/promote/demote bot

installGuardPlus()

const num = (j) => String(j || '').split('@')[0].split(':')[0]
const ON = ['on', 'aktif']
const OFF = ['off', 'mati', 'nonaktif']

let handler = async (m, ctx) => {
    const { sock, text = '', command, jid, prefix, reply, example } = ctx
    const p = prefix || '.'
    const raw = text.trim()
    const sub = (raw.split(/\s+/)[0] || '').toLowerCase()
    const value = raw.slice(sub.length).trim()
    const g = () => global.kdb.groups?.[jid] || {}

    try {
        // ───────── dasbor ─────────
        if (command === 'gsetting') return reply(await dashboard(sock, jid, p))

        // ───────── preset ─────────
        if (command === 'preset') {
            if (sub === 'off' || PRESETS[sub]) {
                applyPreset(jid, sub)
                const meta = await getMeta(sock, jid, true).catch(() => null)
                const warn = meta && !botIsAdmin(sock, meta) ? '\n\n⚠️ Bot belum jadi admin, penjaga tidak bisa menghapus pesan / mengeluarkan member.' : ''
                return reply(sub === 'off'
                    ? '🛡️ Semua penjaga proteksi dimatikan.'
                    : `🛡️ Preset *${sub}* diterapkan.\n${Object.keys(PRESETS[sub]).join(', ')}\n+ hukuman bertingkat (mute di warn ke-2, kick di limit warn).\n\nLihat hasilnya: ${p}gsetting${warn}`)
            }
            return reply(`🛡️ *PRESET KEAMANAN*\n${p}preset longgar → antilink, antitoxic, antivirtex\n${p}preset ho raha → + antispam, antiphishing, antiswgc\n${p}preset ketat → + antilink sab, forward, tag massal, promosi, bot lain, anti-raid, tag status\n${p}preset off → band karein sab penjaga\n\n_Fitur seperti antimedia, slowmode, antiasing, antipromote nahi disentuh preset._`)
        }

        // ───────── trusted & blacklist ─────────
        if (command === 'trusted' || command === 'blmember') {
            const field = command === 'trusted' ? 'trusted' : 'blacklist'
            const title = command === 'trusted' ? 'TRUSTED' : 'BLACKLIST'
            if (sub === 'list') {
                const rows = listEntries(jid, field)
                if (!rows.length) return reply(`${title} khali.`)
                return reply(`*▢ ${title}* (${rows.length})\n${rows.map(e => `-▢ @${num(e.jid || e.ids[0])}${e.reason ? ` (${e.reason})` : ''}`).join('\n')}`, { mentions: rows.map(e => e.jid).filter(Boolean) })
            }
            if (!['add', 'del'].includes(sub)) {
                return reply(command === 'trusted'
                    ? `⭐ *TRUSTED*\nMember tepercaya dikecualikan se sab penjaga (antilink, antispam, dst).\n\n${p}trusted add @user\n${p}trusted del @user\n${p}trusted list`
                    : `🚫 *BLACKLIST MEMBER*\nMember di list ye automatic nikala gaya waqt dakhil hon group.\n\n${p}blmember add @user [alasan]\n${p}blmember del @user\n${p}blmember list`)
            }
            const meta = await getMeta(sock, jid, true)
            const found = resolveTargets(m, value, meta)
            const nums = (value.match(/\d{8,15}/g) || []).map(n => n.replace(/^0/, '62'))
            if (!found.length && !nums.length) return example(`${sub} @user  (atau reply pesannya)`)

            const reason = value.replace(/@\d+/g, '').replace(/\d{8,15}/g, '').trim().slice(0, 60)
            const lines = [], mentions = []
            const targets = found.map(t => ({ ids: memberIds(t), jid: t.id, admin: !!t.admin }))
            for (const n of nums) if (!targets.some(t => t.ids.includes(n))) targets.push({ ids: [n], jid: `${n}@s.whatsapp.net`, admin: false })

            for (const t of targets) {
                mentions.push(t.jid)
                const tag = `@${num(t.jid)}`
                if (sub === 'del') {
                    lines.push(`-▢ ${tag} ${delEntry(jid, field, t.ids) ? 'dihapus dari daftar' : 'tidak ada di daftar'}`)
                    continue
                }
                if (field === 'blacklist' && t.admin) { lines.push(`-▢ ${tag} (admin) dilewati`); continue }
                addEntry(jid, field, t.ids, t.jid, reason ? { reason } : {})
                let extra = ''
                if (field === 'blacklist' && found.some(f => f.id === t.jid)) {
                    if (botIsAdmin(sock, meta)) {
                        const ok = await sock.groupParticipantsUpdate(jid, [t.jid], 'remove').then(() => true).catch(() => false)
                        extra = ok ? ' dan dikeluarkan' : ' (gagal dikeluarkan)'
                    } else extra = ' (bot belum admin, tidak bisa mengeluarkan)'
                }
                lines.push(`-▢ ${tag} ditambahkan${extra}`)
            }
            return reply(lines.join('\n'), { mentions })
        }

        // ───────── hukuman bertingkat ─────────
        if (command === 'hukuman') {
            const cfg = g().hukuman || {}
            if (ON.includes(sub)) { updateGroupSetting(jid, 'hukuman', { on: true, muteAt: cfg.muteAt || 2, muteMin: cfg.muteMin || 10 }); return reply(`Hukuman bertingkat *ON*.\nPelanggar: warn → di warn ke-${cfg.muteAt || 2} di-mute ${cfg.muteMin || 10} minute → nikala gaya di limit ${p}setwarn.`) }
            if (OFF.includes(sub)) { updateGroupSetting(jid, 'hukuman', { on: false }); return reply('Hukuman bertingkat *OFF*.') }
            if (sub === 'mute') {
                const [a, b] = value.split(/\s+/).map(Number)
                if (!Number.isInteger(a) || a < 1 || a > 19 || !Number.isInteger(b) || b < 1 || b > 1440) return reply(`Format: ${p}hukuman mute <warn ke 1-19> <minute 1-1440>\nMisaal: ${p}hukuman mute 2 10`)
                updateGroupSetting(jid, 'hukuman', { on: true, muteAt: a, muteMin: b })
                return reply(`Di warn ke-*${a}* pelanggar di-mute *${b} minute*.`)
            }
            return reply(`⚖️ *HUKUMAN BERTINGKAT*: ${cfg.on ? 'ON' : 'OFF'}\nWarn ke-${cfg.muteAt || 2} → mute ${cfg.muteMin || 10} minute\nBatas warn → bahir niklein (${p}setwarn)\n\n${p}hukuman on|off\n${p}hukuman mute <warn ke> <minute>\n_Berlaku ke liye sab penjaga (antilink, antitoxic, antispam, dst), walau feature wo abhi nahi memakai mode warn._`)
        }

        // ───────── jadwal kholein/band karein group ─────────
        if (command === 'jadwalgc') {
            const j = g().jadwalgc
            if (OFF.includes(sub) || sub === 'hapus') { updateGroupSetting(jid, 'jadwalgc', { open: undefined, close: undefined, last: undefined }); return reply('Jadwal kholein/band karein group delete kiya gaya.') }
            const open = raw.match(/(?:buka|open)\s+(\d{1,2}[:.]\d{2})/i)?.[1]
            const close = raw.match(/(?:tutup|close)\s+(\d{1,2}[:.]\d{2})/i)?.[1]
            if (open || close) {
                if ((open && parseHM(open) === null) || (close && parseHM(close) === null)) return reply('Ghanta ghalat hai. Istemal karein format 24 ghanta, contoh 06:00 ya 22:30.')
                updateGroupSetting(jid, 'jadwalgc', { ...(open ? { open: fmtHM(open) } : {}), ...(close ? { close: fmtHM(close) } : {}) })
                const now = g().jadwalgc
                return reply(`🕒 *JADWAL Group* (WIB)\n🔓 Kholein : ${now.open || '-'}\n🔒 Band karein : ${now.close || '-'}\n\n_Bot zaroori hai admin. Delete karein: ${p}jadwalgc off_`)
            }
            return reply(`🕒 *JADWAL Group* (WIB)\n🔓 Kholein : ${j?.open || '-'}\n🔒 Band karein : ${j?.close || '-'}\n\n${p}jadwalgc kholein 06:00 band karein 22:00\n${p}jadwalgc band karein 23:00  (tabdeel karein ghalat satu)\n${p}jadwalgc off\n_Tiap din, waqt WIB. Ke liye band karein sementara istemal karein ${p}closegc 30m._`)
        }

        // ───────── backup / restore ─────────
        if (command === 'gsetbackup') {
            const meta = await getMeta(sock, jid).catch(() => null)
            const { code, count } = saveBackup(jid, meta?.subject)
            return reply(`💾 Backup setting tersimpan (${count} kelompok setting).\nKode: *${code}*\n\nPulihkan di group ye: ${p}gsetrestore\nSalin ke group lain: bhejein *${p}gsetrestore ${code}* di group tujuan (zaroori hai admin).\n_Daftar member (trusted, blacklist, warn, mute) nahi ikut disalin._`)
        }
        if (command === 'gsetrestore') {
            const code = (sub || g().lastBackup || '').toLowerCase()
            if (!code) return reply(`Abhi nahi maujood hai backup. Banayein dulu ke sath ${p}gsetbackup`)
            const b = restoreBackup(jid, code)
            if (!b) return reply(`Kode backup *${code}* nahi mila.`)
            return reply(`✅ Setting dipulihkan se backup *${code}*${b.name ? ` (${b.name})` : ''}.\nLihat hasilnya: ${p}gsetting`)
        }

        // ───────── delete karein automatic notifikasi bot ─────────
        if (command === 'autoclear') {
            const cfg = g().autoclear || {}
            const n = parseInt(sub, 10)
            if (Number.isInteger(n)) {
                if (n < 5 || n > 3600) return reply('Durasi 5-3600 second.')
                updateGroupSetting(jid, 'autoclear', { on: true, sec: n })
                return reply(`🧹 Paigham welcome / goodbye / promote / demote se bot delete kiya gaya automatic baad *${n} second*.`)
            }
            if (ON.includes(sub)) { updateGroupSetting(jid, 'autoclear', { on: true, sec: cfg.sec || 60 }); return reply(`🧹 Autoclear *ON* (${cfg.sec || 60} second).`) }
            if (OFF.includes(sub)) { updateGroupSetting(jid, 'autoclear', { on: false }); return reply('🧹 Autoclear *OFF*.') }
            return reply(`🧹 *AUTOCLEAR*: ${cfg.on ? `ON (${cfg.sec || 60} detik)` : 'OFF'}\nMenghapus automatic paigham welcome, goodbye, promote, aur demote se bot supaya group nahi bhara hua.\n\n${p}autoclear on|off\n${p}autoclear <second>  (5-3600)\n_Notifikasi sistem WhatsApp sendiri ("X bergabung") nahi sakta hai delete kiya gaya bot._`)
        }
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['gsetting', 'preset', 'trusted', 'blmember', 'hukuman', 'jadwalgc', 'gsetbackup', 'gsetrestore', 'autoclear']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
