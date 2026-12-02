// cr: Abdul MD
// XP & level chat per group (baghair API, murni lokal)
// .xpchat on|off     on/off karein di group ye (admin). Default: mati.
// .levelgrup         dekhein level & XP aap di group ye
// .rankgrup          10 member paling on di group ye
// Tiap paigham (cooldown 45 dtk) memberi 5-15 XP. Naik level = hadiah paise RPG.
import { groupData, peekGroup, save, num, rupiah, addMoney, rememberSock } from '../../lib/group/sosial.js'

const levelOf = (xp) => Math.floor(Math.sqrt(xp / 50))
const needFor = (lvl) => lvl * lvl * 50
const COOLDOWN = 45_000
const cd = new Map()

const bar = (v, max, size = 12) => { const f = Math.max(0, Math.min(size, Math.round(v / max * size))); return '▰'.repeat(f) + '▱'.repeat(size - f) }

let handler = async (m, { sock, text, command, prefix, jid, reply, isAdmin, isOwner }) => {
    rememberSock(sock)
    // ── jalur pasif: dipanggil ke liye har paigham biasa ──
    if (!command) {
        const g = peekGroup(jid)?.xp // nahi bana raha data ke liye group jo XP-nya nahi on
        if (!g?.on || m.fromMe) return false
        const me = num(m.sender)
        const now = Date.now()
        if (now - (cd.get(jid + me) || 0) < COOLDOWN) return false
        cd.set(jid + me, now)
        const u = (g.users[me] ||= { xp: 0, level: 0, name: m.pushName || me, jid: m.sender })
        u.name = m.pushName || u.name
        u.xp += 5 + Math.floor(Math.random() * 11)
        const lvl = levelOf(u.xp)
        save()
        if (lvl > u.level) {
            u.level = lvl
            const reward = lvl * 500
            await addMoney(sock, m.sender, m.pushName, reward).catch(() => null)
            await sock.sendMessage(jid, { text: `🎊 *LEVEL UP!*\n@${me} naik ke *level ${lvl}* di group ye!\n💰 Hadiah: ${rupiah(reward)}`, mentions: [m.sender] }).catch(() => null)
            save()
        }
        return false // mat menghalangi plugin pasif lain
    }

    const g = (groupData(jid).xp ||= { on: false, users: {} }) // data XP group ye saja

    if (command === 'xpchat') {
        if (!isAdmin && !isOwner) return reply(global.mess.admin)
        const v = String(text).trim().toLowerCase()
        if (!['on', 'off'].includes(v)) return reply(`XP chat: *${g.on ? 'AKTIF' : 'MATI'}*\nUbah: ${prefix}xpchat on / off`)
        g.on = v === 'on'; save()
        return reply(`XP chat group ye *${g.on ? 'diaktifkan ✅' : 'dimatikan'}*.`)
    }

    if (!g.on) return reply(`XP chat abhi nahi on di group ye. Admin sakta hai menyalakan ke sath ${prefix}xpchat on`)

    if (command === 'levelgrup') {
        const me = num(m.sender)
        const u = g.users[me]
        if (!u) return reply('Aap abhi nahi punya XP. Ngobrol dulu di group ya 💬')
        const lvl = levelOf(u.xp), lo = needFor(lvl), hi = needFor(lvl + 1)
        const rank = Object.values(g.users).sort((a, b) => b.xp - a.xp).findIndex(x => x === u) + 1
        return reply(`╭─▣「 *LEVEL Group* 」▣─╮\n┃ 👤 @${me}\n┃ 🏅 Level : ${lvl}\n┃ ✨ XP    : ${u.xp}\n┃ 🏆 Rank  : #${rank}\n╰─────────────➤\n${bar(u.xp - lo, hi - lo)} ${u.xp - lo}/${hi - lo}\n_${hi - u.xp} XP dobara menuju level ${lvl + 1}_`, { mentions: [m.sender] })
    }

    // rankgrup
    const top = Object.entries(g.users).sort((a, b) => b[1].xp - a[1].xp).slice(0, 10)
    if (!top.length) return reply('Abhi nahi maujood hai data. Ayo ngobrol!')
    const medal = ['🥇', '🥈', '🥉']
    return reply(`🏆 *TOP On Group*\n\n${top.map(([id, u], i) => `${medal[i] || `${i + 1}.`} @${id} — Lv ${levelOf(u.xp)} • ${u.xp} XP`).join('\n')}`, { mentions: top.map(([, u]) => u.jid) })
}

handler.command = ['xpchat', 'levelgrup', 'rankgrup']
handler.customPrefix = /[\s\S]/
handler.help = ['xpchat', 'xpchat levelgrup', 'xpchat rankgrup']
handler.tags = ['group']
handler.group = true

export default handler
