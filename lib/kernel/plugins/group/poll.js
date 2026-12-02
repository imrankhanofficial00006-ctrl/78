// cr: Abdul MD
// .poll Unwan | Opsi A | Opsi B | Opsi C [| 10m]   banayein polling (opsi 2-10, limit waqt opsional)
// .chunein <number>        chunein opsi (boleh badlein pilihan)
// .pollhasil           dekhein nateeja sementara
// .pollstop            band karein polling (pembuat / admin)
import { groupData, groupsWith, save, num, parseDuration, formatDuration, rememberSock, getSock } from '../../lib/group/sosial.js'

const bar = (pct, size = 10) => '█'.repeat(Math.round(pct / 100 * size)) + '░'.repeat(size - Math.round(pct / 100 * size))

function render(p) {
    const votes = Object.values(p.votes)
    const total = votes.length
    const lines = p.options.map((o, i) => {
        const c = votes.filter(v => v === i).length
        const pct = total ? Math.round(c / total * 100) : 0
        return `${i + 1}. ${o}\n   ${bar(pct)} ${pct}% (${c})`
    })
    const sisa = p.closed ? '🔒 *Ditutup*' : p.until ? `⏳ Sisa ${formatDuration(p.until - Date.now())}` : '♾️ Tanpa batas waktu'
    return `╭─▣「 *POLLING* 」▣─╮\n┃ ${p.title}\n╰─────────────➤\n\n${lines.join('\n')}\n\n👥 Total awaz: ${total}\n${sisa}`
}

async function closePoll(jid, p, sock) {
    if (p.closed) return
    p.closed = true; save()
    await sock.sendMessage(jid, { text: `🏁 *Polling khatam!*\n\n${render(p)}` }).catch(() => null)
}

// pemeriksa waqt: polling jo lewat limit ditutup automatic (satu interval global)
if (!global.__pollSweeper) {
    global.__pollSweeper = setInterval(async () => {
        const sock = getSock(); if (!sock || !global.kdb) return
        for (const [jid, g] of groupsWith('poll')) { const p = g.poll; if (p && !p.closed && p.until && Date.now() >= p.until) await closePoll(jid, p, sock) }
    }, 15000)
    global.__pollSweeper.unref?.()
}

let handler = async (m, { sock, text, command, prefix, jid, reply, isAdmin, isOwner }) => {
    rememberSock(sock)
    const gd = groupData(jid) // data group ye saja
    const p = gd.poll
    const me = num(m.sender)

    if (command === 'poll') {
        if (!text) return reply(`Format:\n${prefix}poll Unwan | Opsi A | Opsi B | Opsi C | 10m\n\nBatas waqt opsional di bagian terakhir (30s, 10m, 2h, 1d).`)
        if (p && !p.closed && (!p.until || p.until > Date.now())) return reply(`Abhi bhi maujood hai polling on di group ye.\nLihat: ${prefix}pollhasil  •  Band karein: ${prefix}pollstop`)
        const parts = text.split('|').map(s => s.trim()).filter(Boolean)
        let until = null
        if (parts.length > 3 && parseDuration(parts[parts.length - 1])) until = Date.now() + parseDuration(parts.pop())
        const [title, ...options] = parts
        if (!title || options.length < 2) return reply('Minimal 1 unwan aur 2 opsi, dipisah tanda |')
        if (options.length > 10) return reply('Maksimal 10 opsi.')
        gd.poll = { title, options, votes: {}, by: me, until, closed: false, at: Date.now() }
        save()
        return reply(`${render(gd.poll)}\n\nPilih ke sath *${prefix}chunein <number>*`)
    }

    if (!p) return reply(`Abhi nahi maujood hai polling. Banayein ke sath ${prefix}poll Unwan | A | B`)
    if (!p.closed && p.until && Date.now() >= p.until) await closePoll(jid, p, sock)

    if (command === 'pollhasil') return reply(render(p))

    if (command === 'pollstop') {
        if (p.closed) return reply('Polling ho chuka ditutup.')
        if (me !== p.by && !isAdmin && !isOwner) return reply('Sirf pembuat polling ya admin jo sakta hai menutup.')
        return closePoll(jid, p, sock)
    }

    // vote
    if (p.closed) return reply('Polling ho chuka ditutup.')
    const n = parseInt(text)
    if (!n || n < 1 || n > p.options.length) return reply(`Chunein number 1-${p.options.length}. Misaal: ${prefix}chunein 1`)
    const changed = me in p.votes
    p.votes[me] = n - 1
    save()
    return reply(`${changed ? 'Pilihan diganti' : 'Suara tercatat'}: *${p.options[n - 1]}* ✅`)
}

handler.command = ['poll', 'pollhasil', 'pollstop']
handler.help = ['poll', 'poll pilih', 'poll pollhasil', 'poll pollstop']
handler.tags = ['group']
handler.group = true

export default handler
