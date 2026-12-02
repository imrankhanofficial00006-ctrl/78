// cr: Abdul MD
// .autodl on|off  -> on karein / band karein auto-download di chat ye.
// Agar on, cukup bhejein link TikTok / Instagram / YouTube / Facebook / Twitter(X), bot langsung mengunduhnya
// baghair command. Di group sirf admin/owner jo sakta hai mengatur; di private chat siapa saja (ke liye chat-nya sendiri).
import { saveDB } from '../../lib/core/system.js'

const ON = /^(on|1|true|aktif|nyala)$/i
const OFF = /^(off|0|false|mati|nonaktif)$/i

let handler = async (m, { text, jid, prefix, isAdmin, isOwner, reply }) => {
    const cfg = (global.kdb.groups ||= {})
    const chat = (cfg[jid] ||= {})
    const arg = String(text || '').trim().split(/\s+/)[0]

    if (!ON.test(arg) && !OFF.test(arg)) {
        return reply(
            `*▢ AUTO DOWNLOAD*\nStatus chat ye: ${chat.autodl ? '✅ ON' : '❌ OFF'}\n\n` +
            `${prefix}autodl on  → link automatic diunduh\n${prefix}autodl off\n\n` +
            `Mendukung: TikTok, Instagram, YouTube, Facebook, Twitter/X.`
        )
    }
    if (m.isGroup && !isAdmin && !isOwner) return reply(global.mess.admin)

    const on = ON.test(arg)
    chat.autodl = on
    saveDB(global.kdb)
    return reply(on
        ? '✅ Auto-download *aktif*. Kirim link TikTok / IG / YouTube / FB / X dan bot akan mengunduhnya.'
        : '❌ Auto-download *dimatikan* di chat ini.')
}

handler.command = ['autodl']
handler.help = ['autodl on/off']
handler.tags = ['download']

export default handler
