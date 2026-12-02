// cr: Abdul MD
// Notif makan group: bot mengingatkan ghanta sarapan, makan siang, aur makan malam (WIB) di group ye.
// Data per group: global.kdb.groups[jid].notifmakan (database/bot.json). Switch on/off bhi maujood hai di .enable notifmakan / .disable notifmakan (plugins/group/guard.js).
// .makan (status) • .makan on/off • .makan set <sarapan|siang|malam> <ghanta> • .makan delete karein <waqt> • .makan tes
import { B, MEAL_DEFAULT, MEAL_LABEL, mealText } from '../../lib/core/data.js'
import { saveDB } from '../../lib/core/system.js'

const KINDS = { sarapan: 'sarapan', pagi: 'sarapan', siang: 'siang', malam: 'malam' }
const parseJam = (s) => {
    const m = /^(\d{1,2})[:.](\d{2})$/.exec(String(s || '').trim())
    if (!m || +m[1] > 23 || +m[2] > 59) return null
    return `${m[1].padStart(2, '0')}:${m[2]}`
}

let handler = async (m, { text, prefix, jid, reply, isAdmin, isOwner }) => {
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const sub = (args[0] || 'status').toLowerCase()
    const group = ((global.kdb.groups ||= {})[jid] ||= {})
    const cfg = (group.notifmakan ||= { on: false })
    const times = () => (cfg.times ||= { ...MEAL_DEFAULT })
    const save = () => saveDB(global.kdb)
    const jadwal = () => Object.keys(MEAL_DEFAULT).map(k => `${(cfg.times || MEAL_DEFAULT)[k] ? '◆' : '◇'} ${MEAL_LABEL[k]} : ${(cfg.times || MEAL_DEFAULT)[k] ? (cfg.times || MEAL_DEFAULT)[k] + ' WIB' : 'mati'}`).join('\n')

    if (['status', 'cek', 'info'].includes(sub)) {
        return reply(`☾ ${B('NOTIF MAKAN GRUP')}\nStatus: *${cfg.on ? 'AKTIF' : 'MATI'}*\n\n${jadwal()}\n\n_${prefix}makan tes • Admin: ${prefix}makan on/off • ${prefix}makan set <waqt> <ghanta> • ${prefix}makan delete karein <waqt>_`)
    }
    if (['tes', 'test', 'coba'].includes(sub)) {
        return reply(mealText(KINDS[(args[1] || 'siang').toLowerCase()] || 'siang'))
    }

    // sisanya mengubah settings group: sirf admin
    if (!isAdmin && !isOwner) return reply(global.mess.admin)

    if (['on', 'aktif', 'nyala'].includes(sub)) {
        cfg.on = true; times(); save()
        return reply(`✓ Notif makan ${B('AKTIF')} di group ye.\n\n${jadwal()}\n\n_Ubah ghanta: ${prefix}makan set siang 12:30_`)
    }
    if (['off', 'mati', 'nonaktif'].includes(sub)) {
        cfg.on = false; save()
        return reply('Notif makan group dimatikan. On karein dobara ke sath .makan on')
    }
    if (sub === 'set') {
        const kind = KINDS[(args[1] || '').toLowerCase()], jam = parseJam(args[2])
        if (!kind || !jam) return reply(`✕ Format ghalat hai.\nMisaal: ${prefix}makan set siang 12:30\nWaktu: sarapan, siang, malam`)
        times()[kind] = jam
        cfg.sent = { ...cfg.sent, [kind]: '' }
        save()
        return reply(`✓ ${MEAL_LABEL[kind]} diatur ghanta *${jam} WIB*.${cfg.on ? '' : `\n_Notif masih mati, nyalakan: ${prefix}makan on_`}`)
    }
    if (['hapus', 'del', 'skip'].includes(sub)) {
        const kind = KINDS[(args[1] || '').toLowerCase()]
        if (!kind) return reply(`✕ Chunein waqt: sarapan, siang, ya malam.\nMisaal: ${prefix}makan delete karein sarapan`)
        delete times()[kind]; save()
        return reply(`✓ Notif ${MEAL_LABEL[kind]} delete kiya gaya. Kembalikan: ${prefix}makan set ${kind} ${MEAL_DEFAULT[kind]}`)
    }
    return reply(`✕ Command nahi dikenal. Ketik ${prefix}makan ke liye melihat status.`)
}

handler.command = ['makan', 'jadwalmakan']
handler.help = ['makan']
handler.tags = ['group']
handler.group = true

export default handler
