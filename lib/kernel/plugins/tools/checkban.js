// cr: Abdul MD
import axios from 'axios'
import { reactTo } from '../../lib/core/file.js'

const API_URL = 'https://apiii-xrina.my.id/tools/cekban-wa'

let handler = async (m, { sock, text, prefix, command, reply }) => {
    const number = String(text || '').trim().split(/\s+/)[0]?.replace(/[^0-9]/g, '')

    if (!number) {
        return reply(`❀ Number likhein WhatsApp jo chahte hain dicek!\n\n乂 Misaal:\n  ${prefix}${command} 6283456789011`)
    }
    if (number.length < 8 || number.length > 15) return reply('❌ Format number ghalat hai!')

    try {
        await reactTo(sock, m, '🔎')

        const { data: res } = await axios.get(API_URL, {
            params: { number },
            timeout: 30000,
            headers: { 'User-Agent': 'Mozilla/5.0' }
        })

        if (!res?.status || !res?.data) {
            await reactTo(sock, m, '❌')
            return reply('❌ Nakaam mendapatkan data pengecekan number.')
        }

        const d = res.data
        const detail = d.detail || {}
        const banned = d.banned
        const exists = d.exists
        const registered = detail.registered

        const statusText = banned === true ? '🔴 BANNED'
            : banned === false ? '🟢 TIDAK BANNED'
            : String(d.status || 'Unknown').toUpperCase()
        const registeredText = registered === true ? '✅ Terdaftar' : registered === false ? '❌ Tidak terdaftar' : '❔ Tidak diketahui'
        const existsText = exists === true ? '✅ Ya' : exists === false ? '❌ Tidak' : '❔ Tidak diketahui'

        const methods = Array.isArray(detail.fallback_methods) ? detail.fallback_methods : []
        const recommended = Array.isArray(detail.recommended_method) ? detail.recommended_method : []
        const formatList = (arr) => arr.length ? arr.map((v, i) => `  ${i + 1}. ${v}`).join('\n') : '  Tidak tersedia'

        const checkedAt = detail.checked_at
            ? new Date(detail.checked_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'medium' })
            : 'Tidak tersedia'

        const teks = `
乂 *WHATSAPP BAN CHECK*

┌─「 📱 Maloomat Number 」
│ • Number: ${d.phone || number}
│ • Masked: ${d.masked || '-'}
│ • Status: ${statusText}
│ • Ban: ${banned === true ? 'Ya' : banned === false ? 'Tidak' : 'Unknown'}
│ • Terdaftar WA: ${existsText}
│ • Registrasi: ${registeredText}
└──────────────

┌─「 🔐 METODE LOGIN 」
│ • Total metode: ${detail.total_methods ?? 0}
│ • Database terlihat: ${detail.num_visible_dbs_methods ?? 0}
│ • Panjang kode SMS: ${detail.sms_length ?? '-'}
│ • Panjang kode awaz: ${detail.voice_length ?? '-'}
│ • Flash type: ${detail.flash_type ?? '-'}
└──────────────

┌─「 📋 FALLBACK METHODS 」
${formatList(methods)}
└──────────────

┌─「 ⭐ RECOMMENDED METHODS 」
${formatList(recommended)}
└──────────────

┌─「 🕒 Waqt PENGECEKAN 」
│ • ${checkedAt}
└──────────────

> *Haimiya </>*
`.trim()

        await sock.sendMessage(m.chat, { text: teks }, { quoted: m })
        await reactTo(sock, m, '✅')
    } catch (e) {
        console.error('[CEKBAN WA]', e)
        await reactTo(sock, m, '❌')
        return reply('❌ Gagal mengecek nomor WhatsApp.\nAPI mungkin sedang error atau timeout. Coba lagi nanti.')
    }
}

handler.command = ['checkban', 'cekbanwa']
handler.help = ['checkban <nomor>']
handler.tags = ['tools']

export default handler
