// cr: Abdul MD
import { getMeta } from '../../lib/platform/wa.js'
import {
    resolveIds,
    phoneOf,
    pickTargetJid,
    parseDuration,
    formatRemaining,
    formatDate,
    addPremium,
    delPremium,
    listPremium,
    userOf
} from '../../lib/core/data.js'

// .addprem @user 30d   | .addprem 628xxx perm | (reply paigham) .addprem 7d
// .delprem @user       | .listprem
// Durasi: 12h (ghanta), 30d (din), 2w (hafta), 1mo (mahina), 1y (saal), perm (permanen).
// Add kar raha premium ke jo ho chuka premium = memperpanjang masa aktifnya.
// User premium sakta hai pengingat automatic lewat chat pribadi waqt sisa 3 din aur 1 din.

let handler = async (m, ctx) => {
    const { sock, text = '', command, jid, reply, example } = ctx

    if (command === 'listprem') {
        const rows = listPremium()
        if (!rows.length) return reply('Abhi nahi maujood hai user premium.')
        const lines = rows.map((e, i) => `${i + 1}. +${e.label}\n   ${e.until === null ? 'permanen' : `${formatRemaining(e.until)} (sampai ${formatDate(e.until)})`}`)
        return reply(`*▢ USER PREMIUM* (${rows.length})\n\n${lines.join('\n')}`)
    }

    const meta = m.isGroup ? await getMeta(sock, jid).catch(() => null) : null
    const target = pickTargetJid(m, text)
    if (!target) return example(command === 'addprem' ? '@user 30d  (atau reply pesannya, atau 628xxx 30d)' : '@user  (atau reply pesannya, atau 628xxx)')

    const ids = await resolveIds(sock, target, meta)
    const label = (await phoneOf(sock, target, meta)) || userOf(target)
    const mention = { mentions: [target] }

    if (command === 'delprem') {
        return delPremium(ids)
            ? reply(`@${userOf(target)} nahi hai premium dobara.`, mention)
            : reply(`@${userOf(target)} memang nahi terdaftar premium.`, mention)
    }

    const dur = text.split(/\s+/).map(a => parseDuration(a)).find(Boolean)
    if (!dur) return reply('Durasi wajib diisi.\nContoh: 12h, 30d, 2w, 1mo, 1y, atau perm (permanen).\n\n' + `.addprem @user 30d`)

    const { entry, extended } = addPremium(ids, label, dur.ms, target)
    const until = entry.until === null ? 'permanen' : `${formatRemaining(entry.until)} (sampai ${formatDate(entry.until)})`
    return reply(`✅ @${userOf(target)} ${extended ? 'diperpanjang' : 'sekarang premium'}.\nMasa on: ${until}`, mention)
}

handler.command = ['premium', 'addprem', 'delprem', 'listprem']
handler.as = 'addprem'
handler.tags = ['owner']
handler.owner = true

export default handler
