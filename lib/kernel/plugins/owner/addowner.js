// cr: Abdul MD
import { getMeta } from '../../lib/platform/wa.js'
import { getOwners } from '../../lib/core/system.js'
import { resolveIds, phoneOf, pickTargetJid, digits, userOf, addDbOwner, delDbOwner, dbOwners } from '../../lib/core/data.js'

// .addowner @user | .addowner 628xxx | (reply) .addowner
// .delowner ...   | .listowner
// Owner izafi disimpan di database (nahi hai config.js). Owner di config.js sirf sakta hai
// delete kiya gaya lewat config.js. addowner / delowner sirf boleh istemal hota hai owner bunyadi (config.js)
// ya akun bot sendiri, supaya owner izafi nahi sakta hai mengangkat owner lain.

const configOwners = () => [...(Array.isArray(global.owners) ? global.owners : []), global.nomorbot].map(digits).filter(Boolean)

async function isRoot(sock, m, sender, meta) {
    if (m.fromMe && !sock.isJadiBot) return true // akun bot bunyadi; owner number jadibot nahi dihitung
    const ids = await resolveIds(sock, [sender, m.key.participantAlt, m.key.participantPn], meta)
    return ids.some(i => configOwners().includes(i))
}

let handler = async (m, ctx) => {
    const { sock, text = '', command, jid, sender, reply, example } = ctx

    if (command === 'listowner') {
        const main = [...new Set(configOwners())]
        const extra = dbOwners()
        return reply(
            `*▢ Owner*\n\n*Bunyadi (config.js)*\n${main.map(n => `-▢ +${n}`).join('\n') || '-'}\n\n` +
            `*Izafi (.addowner)*\n${extra.map(n => `-▢ +${n}`).join('\n') || '-'}`
        )
    }

    const meta = m.isGroup ? await getMeta(sock, jid).catch(() => null) : null
    if (!(await isRoot(sock, m, sender, meta))) return reply('Sirf owner bunyadi (config.js) jo boleh mengatur owner.')

    const target = pickTargetJid(m, text)
    if (!target) return example('@user  (atau reply pesannya, atau 628xxx)')

    const phone = await phoneOf(sock, target, meta)
    if (!phone) return reply('Number shakhs ye nahi sakta hai dibaca se mention. Ketik nomornya langsung, misaal: 628123456789')

    const mention = { mentions: [target] }

    if (command === 'addowner') {
        if (getOwners().map(digits).includes(phone)) return reply(`+${phone} ho chuka menjadi owner.`)
        addDbOwner(phone)
        return reply(`✅ +${phone} abhi owner.\nAktif baghair restart aur tersimpan di database.`, mention)
    }

    // delowner
    if (configOwners().includes(phone)) return reply(`+${phone} owner bunyadi se config.js. Delete karein lewat config.js, nahi hai lewat command.`)
    if (!delDbOwner(phone)) return reply(`+${phone} nahi hai owner izafi.`)

    // cabut bhi LID jo ho chuka tersimpan, agar nahi dia tetap dikenali sebagai owner sampai restart
    const lids = new Set([target.endsWith('@lid') ? userOf(target) : null])
    try {
        const lid = await sock.signalRepository?.lidMapping?.getLIDForPN?.(`${phone}@s.whatsapp.net`)
        if (lid) lids.add(userOf(lid))
    } catch {}
    global.lidowners = (global.lidowners || []).filter(l => !lids.has(l))

    return reply(`✅ +${phone} nahi hai owner dobara.`, mention)
}

handler.command = ['addowner', 'delowner', 'listowner']
handler.tags = ['owner']
handler.owner = true

export default handler
