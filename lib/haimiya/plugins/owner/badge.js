// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

// .badge — badlein stiker badge (reply stiker) / .badge on | off | status

const { downloadContentFromMessage } = require('@whiskeysockets/baileys')
const { saveBadge, setAuto, getAuto } = require('../../lib/autobadge.cjs')

let handler = async (m, { KUREZA, text, isCreator, prefix, Reply }) => {
    if (!isCreator) return Reply('*Khusus Owner*')
    const arg = String(text || '').trim().toLowerCase()

    if (/^(on|off|status)$/.test(arg)) {
        if (arg === 'on') setAuto(KUREZA, true)
        else if (arg === 'off') setAuto(KUREZA, false)
        const st = getAuto(KUREZA) ? 'ON' : 'OFF'
        return Reply(arg === 'status' ? `ℹ️ *Auto Badge:* ${st}` : `✅ *Auto Badge ${st}*\nPengaturan sirf berlaku ke liye bot ye.`)
    }

    const sticker = m.msg?.contextInfo?.quotedMessage?.stickerMessage || m.quoted?.msg?.stickerMessage || (m.quoted?.mtype === 'stickerMessage' ? m.quoted.msg || m.quoted : null)
    if (!sticker) return Reply(`❌ Reply sebuah stiker ke liye mengganti badge.\n\nPengaturan: ${prefix}badge on / off / status`)

    const react = (e) => KUREZA.sendMessage(m.chat, { react: { text: e, key: m.key } }).catch(() => {})
    await react('⏱️')
    try {
        const stream = await downloadContentFromMessage(sticker, 'sticker')
        const chunks = []
        for await (const c of stream) chunks.push(c)
        const buf = Buffer.concat(chunks)
        if (!buf.length) throw new Error('Download karne mein nakami hui file stiker.')

        const animated = !!sticker.isAnimated
        saveBadge(buf, animated)
        await react('✅')
        return Reply(`✅ *Badge kamyab diganti!*\n\n*Tipe:* ${animated ? 'Animasi 🎞️' : 'Statis 🖼️'}\n*Ukuran:* ${(buf.length / 1024).toFixed(1)} KB\n\nPengaturan Auto Badge: ${prefix}badge on / off / status`)
    } catch (e) {
        console.error('[badge] Error:', e)
        await react('❌')
        return Reply(`❌ Nakaam menyimpan badge: ${e.message}`)
    }
}

handler.command = ['badge']
handler.help = ['badge on|off|status']
handler.tags = ['owner']
handler.owner = true

module.exports = handler
