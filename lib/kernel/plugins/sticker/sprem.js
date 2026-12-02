// cr: Abdul MD
import { sendPremiumSticker } from '../../lib/engine/plugins.js'

// Bhejein ulang sticker ke sath atribut avatar / AI / premium
let handler = async (m, { sock, jid, reply }) => {
    const q = m.quoted
    if (q?.mtype !== 'stickerMessage') return reply('Reply sticker WEBP biasa dulu.')
    if (q.mimetype !== 'image/webp') return reply('Ye nahi hai sticker WEBP biasa. Ke liye lottie/application/was beda cara.')

    try {
        const buffer = await q.download()
        await sendPremiumSticker(sock, jid, buffer, { isAnimated: q.isAnimated, quoted: m })
    } catch (e) {
        console.error('[SPREM]', e)
        reply('Nakaam inject atribut sticker. Check karein console.')
    }
}

handler.command = ['sprem']
handler.help = ['sprem']
handler.tags = ['sticker']

export default handler
