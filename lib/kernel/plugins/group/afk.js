// cr: Abdul MD
import { setAfk, afkCleanReason } from '../../lib/engine/plugins.js'

// .afk                 -> AFK baghair alasan
// .afk chahte hain tidur       -> AFK ke sath alasan
// Bhejein paigham apa saja di group wo ke liye bahir niklein se AFK (dicek di handler.js lewat lib/engine/plugins.js).
// Status AFK tersimpan per group: AFK di satu group nahi berlaku di group lain.

let handler = async (m, { sock, text }) => {
    const reason = afkCleanReason(text)
    await setAfk(sock, m, reason)

    return sock.sendMessage(m.chat, {
        text: `╭─▣「 *Ho raha AFK* 」▣─╮\n` +
            `┃ 👤 @${String(m.sender).split('@')[0].split(':')[0]}\n` +
            `┃ 📝 Alasan   : ${reason || 'Tanpa alasan'}\n` +
            `╰─────────────➤`,
        mentions: [m.sender]
    }, { quoted: m })
}

handler.command = ['afk']
handler.tags = ['group']
handler.group = true

export default handler
