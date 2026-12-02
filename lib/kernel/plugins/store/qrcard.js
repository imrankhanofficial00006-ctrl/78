// cr: Abdul MD
import { storeReply, cfg, gwReady, gateway, scrub, allocTotal, rp, quick, sendBtn } from '../../lib/store/merchant.js'
import { homeBtn, MIN_PRICE } from '../../lib/store/order.js'

const MAX_AMOUNT = 10_000_000

// "15000", "15.000", "15k", "15rb" -> 15000
function parseNominal(raw) {
    const s = String(raw || '').toLowerCase().replace(/rp\.?/g, '').trim()
    const mm = s.match(/^(\d+(?:[.,]\d+)*)\s*(k|rb|ribu|jt|juta)?$/)
    if (!mm) return NaN
    let num = mm[1]
    const mult = { k: 1e3, rb: 1e3, ribu: 1e3, jt: 1e6, juta: 1e6 }[mm[2]]
    if (mult) return Math.round(parseFloat(num.replace(',', '.')) * mult)
    return parseInt(num.replace(/[.,]/g, ''), 10)
}

// ===== .qrcard nominal [note] (owner) =====
let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
    const reply = storeReply(sock, m, baseReply)
    const p = prefix || '.'
    const body = (text || '').trim()
    const c = cfg()
    const send = (o) => sendBtn(sock, m.chat, o, m)
    if (!isOwner) return reply(global.mess?.owner || 'Khusus owner.')
    if (!gwReady()) return reply('Gateway abhi nahi dikonfigurasi. Isi global.merchantGw (url & token) di config.js.')

    const [first, ...rest] = body.split(/\s+/)
    const price = parseNominal(first)
    const note = rest.join(' ').replace(/\s+/g, ' ').trim().slice(0, 30)
    if (!Number.isFinite(price)) return reply(`Format: ${p}qrcard nominal [note]\nMisaal: ${p}qrcard 25000 Tagihan Budi\nNominal boleh 25000, 25.000, ya 25k.`)
    if (price < MIN_PRICE) return reply(`Nominal minimal ${rp(MIN_PRICE)}.`)
    if (price > MAX_AMOUNT) return reply(`Nominal maksimal ${rp(MAX_AMOUNT)}.`)

    // hindari nominal jo sama persis ke sath order jo ho raha menunggu bayar (sakta hai ghalat melunasi order wo)
    const a = allocTotal(price)
    if (!a) return reply('Sab nominal unik ho raha terpakai order lain. Koshish karein dobara thora.')

    try {
        const { ok, httpStatus, data } = await gateway('/api/gopay/qr-image', {
            query: { amount: a.total, title: c.storeName, ref: note || undefined, format: 'json' }
        })
        if (httpStatus === 401) return reply('❌ Token ditolak gateway (401). Samakan token di config.js ke sath INTERNAL_TOKEN di Vercel.')
        if (!ok || !data.base64) return reply(`❌ Nakaam bana raha QR: ${scrub(data?.error || `HTTP ${httpStatus}`)}`)

        const image = Buffer.from(data.base64, 'base64')
        const caption =
            `💳 *KARTU QRIS*\n\n` +
            `Nominal: *${rp(a.total)}*\n` +
            (a.unique ? `_Ditambah ${rp(a.unique)} supaya nahi bentrok ke sath order jo ho raha menunggu bayar._\n` : '') +
            (note ? `Note: ${note}\n` : '') +
            `\nTasveer bhejein ye ke pembayar. QR nahi kedaluwarsa, tapi nahi terhubung ke order, jadi nahi maujood hai konfirmasi automatic ke pembayar. ` +
            `Begitu dibayar, aap sakta hai notifikasi *Paise Dakhil hon*.`
        const sent = await send({ image, text: caption, buttons: [quick('🧾 Transaksi', `${p}transaksi 30`), homeBtn(p)] })
        if (!sent) return reply('❌ Tasveer QR nakaam terkirim. Koshish karein dobara.')
    } catch (e) {
        if (e.httpStatus === 404 || e.noJson) return reply('⚠️ Gateway abhi nahi punya endpoint /api/gopay/qr-image. Deploy ulang gateway ke sath file terbaru.')
        return reply(`❌ Gateway nahi sakta hai dihubungi:\n${scrub(e?.message || e)}`)
    }
}

handler.command = ['qrcard']
handler.tags = ['store']
handler.help = ['qrcard']

export default handler
