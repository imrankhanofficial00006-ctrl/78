// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

// .mutegc [durasi] — band karein group (sirf admin jo sakta hai bhejein paigham), automatic dibuka dobara baad durasi. .unmutegc — kholein abhi.

const mg = require('../../lib/mutegc.cjs')

let handler = async (m, { KUREZA, text, command, prefix, isCreator, Reply }) => {
    if (!m.isGroup) return Reply(global.mess?.group || 'Fitur ini hanya untuk grup.')
    if (!m.isAdmin && !isCreator) return Reply(global.mess?.admin || 'Fitur ini khusus admin grup.')
    if (!m.isBotAdmin) return Reply(global.mess?.botAdmin || 'Jadikan bot admin dulu supaya bisa mengatur grup.')

    const cmd = String(command).toLowerCase()

    if (cmd === 'unmutegc') {
        try {
            await KUREZA.groupSettingUpdate(m.chat, 'not_announcement')
            const was = mg.clear(m.chat)
            return Reply(was ? '🔊 *Mute grup dihentikan.* Semua member bisa mengirim pesan lagi.' : '🔊 Grup dibuka. Semua member bisa mengirim pesan.')
        } catch (e) {
            return Reply(`❌ Nakaam membuka group: ${e.message}`)
        }
    }

    const arg = String(text || '').trim()
    let ms = 0
    if (arg) {
        ms = mg.parseDuration(arg)
        if (!ms) return Reply(`Durasi ghalat hai.\nMisaal: ${prefix}mutegc 30m, ${prefix}mutegc 2h, ${prefix}mutegc 1d\nTanpa durasi = band karein sampai dibuka manual (${prefix}unmutegc).`)
        if (ms < 10e3 || ms > 30 * 864e5) return Reply('Durasi minimal 10 detik dan maksimal 30 hari.')
    }

    try {
        await KUREZA.groupSettingUpdate(m.chat, 'announcement')
        mg.set(m.chat, ms ? Date.now() + ms : 0, m.sender)
        return Reply(ms
            ? `🔇 *Group di-mute selama ${mg.fmtDuration(ms)}.*\nHanya admin jo sakta hai bhej raha paigham. Group dibuka automatic baad waktunya khatam, ya ketik ${prefix}unmutegc.`
            : `🔇 *Group di-mute.*\nHanya admin jo sakta hai bhej raha paigham. Kholein ke sath ${prefix}unmutegc.`)
    } catch (e) {
        return Reply(`❌ Nakaam me-mute group: ${e.message}`)
    }
}

handler.command = ['mutegc', 'unmutegc']
handler.help = ['mutegc [durasi]', 'unmutegc']
handler.tags = ['group']

module.exports = handler
