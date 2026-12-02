// cr: Abdul MD
import { createHash, randomBytes } from 'node:crypto'

const UA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Mobile Safari/537.36'

const VIU_API = 'https://viu.interflazz.my.id/?action=account'
const TIMEOUT_MS = 20000

// ===== HELPER =====
async function react(sock, m, emoji) {
    try {
        await sock.sendMessage(m.chat, {
            react: { text: emoji, key: m.key }
        })
    } catch {}
}

/**
 * Generate device_id 32 hex chars (mirip fingerprint browser)
 * Kalau pakai seed → deterministic (biar user dapet akun yg sama)
 */
function generateDeviceId(seed = null) {
    if (seed) {
        return createHash('md5').update(String(seed)).digest('hex')
    }
    return randomBytes(16).toString('hex')
}

function isValidDeviceId(id) {
    return typeof id === 'string' && /^[a-f0-9]{32}$/i.test(id.trim())
}

// ===== FETCHER =====
async function fetchViuAccount(deviceId) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

    let res
    try {
        res = await fetch(VIU_API, {
            method: 'POST',
            headers: {
                'User-Agent': UA,
                Accept: 'application/json',
                'Content-Type': 'application/json',
                Origin: 'https://viu.interflazz.my.id',
                Referer: 'https://viu.interflazz.my.id/'
            },
            body: JSON.stringify({ device_id: deviceId }),
            signal: controller.signal
        })
    } catch (err) {
        if (err.name === 'AbortError') {
            throw new Error(`Request timeout baad ${TIMEOUT_MS}ms`)
        }
        throw new Error(`Koneksi nakaam: ${err.message}`)
    } finally {
        clearTimeout(timer)
    }

    if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`)
    }

    let data
    try {
        data = await res.json()
    } catch {
        throw new Error('Response server nahi hai JSON valid.')
    }

    if (!data.success) {
        throw new Error(data.message || 'Gagal mengambil akun VIU.')
    }

    return {
        success: true,
        message: data.message ?? 'OK',
        is_new: Boolean(data.is_new),
        device_id: data.device_id ?? deviceId,
        account: {
            email: data.account?.email ?? null,
            password: data.account?.password ?? null
        },
        fetched_at: new Date().toISOString()
    }
}

// ===== FORMAT Nateeja =====
function createResultText(result, deviceId) {
    const acc = result.account || {}
    const status = result.is_new ? '🆕 *AKUN BARU*' : '♻️ *AKUN EXISTING*'

    return (
`✅ *VIU PREMIUM ACCOUNT* 🎬✨

╭┈┈⬡「 🔐 *KREDENSIAL* 」
┃ 📧 *Email:* ${acc.email || '-'}
┃ 🔑 *Password:* ${acc.password || '-'}
┃ 🆔 *Device ID:* ${result.device_id || deviceId}
┃ 🏷️ *Status:* ${status}
┃ 🌐 *Server:* ${result.message || 'OK'}
┃ 🕒 *Diambil:* ${new Date(result.fetched_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}
╰┈┈┈┈┈┈┈┈⬡

> 🔒 *Save karein device_id aap!* Istemal karein device_id jo sama ke liye login ulang ke akun jo sama.
> 📱 Login di: https://viu.com — chunein "Login via email"
> ⚠️ Mat badlein password, biar sakta hai dipake bareng-bareng.

Semangat nonton, mat lupa istirahat ya~ 🌸💖`
    )
}

function helpText(prefix) {
    return (
`🎬 *VIU PREMIUM ACCOUNT* 🔐

> Ambil akun VIU premium gratis se server publik.
> Akun terikat ke sath *device_id* — istemal karein ID jo sama biar dapet akun jo sama.

╭┈┈⬡「 📖 *PENGGUNAAN* 」
┃ • ${prefix}viu
┃   → Generate akun naya (device_id random)
┃
┃ • ${prefix}viu --device <id>
┃   → Login istemal karein device_id tertentu
┃
┃ • ${prefix}viu <id>
┃   → Sama seperti di atas (shortcut)
╰┈┈┈┈┈┈┈┈⬡

Misaal:
> ${prefix}viu
> ${prefix}viu 0123456789abcdef0123456789abcdef
> ${prefix}viu --device 0123456789abcdef0123456789abcdef

_Bisa bhi reply paigham jo berisi device_id._`
    )
}

// ===== HANDLER =====
const handler = async (m, { sock, text, prefix, reply, command }) => {
    const raw = String(text || m.quoted?.text || m.quoted?.body || '').trim()

    // check karein apakah user minta madad / khali
    const wantsHelp = /^(help|\?|-h|--help)$/i.test(raw)

    if (wantsHelp) {
        return reply(helpText(prefix))
    }

    // parsing device_id
    let deviceId = ''
    let isNew = false

    // format: --device <id> ya -d <id>
    const flagMatch = raw.match(/(?:--device|-d)\s+([a-f0-9]{32})/i)
    if (flagMatch) {
        deviceId = flagMatch[1].toLowerCase()
    } else {
        // format: langsung id (32 hex)
        const idMatch = raw.match(/\b([a-f0-9]{32})\b/i)
        if (idMatch) {
            deviceId = idMatch[1].toLowerCase()
        }
    }

    // agar maujood hai device_id jo diinput tapi ghalat format → bantu generate se seed
    if (!deviceId && raw && !/^\s*$/.test(raw)) {
        // anggap user kasih seed bebas (username, number, dll)
        deviceId = generateDeviceId(raw)
        isNew = true
    }

    // agar khali total → device_id random naya
    if (!deviceId) {
        deviceId = generateDeviceId()
        isNew = true
    }

    await react(sock, m, '⏳')

    try {
        const result = await fetchViuAccount(deviceId)
        const resultText = createResultText(result, deviceId)

        await reply(resultText)
        await react(sock, m, '✅')
    } catch (err) {
        console.error('[VIU ERROR]', err.message)
        await react(sock, m, '❌')

        return reply(
`❌ *Nakaam mengambil akun VIU*

╭┈┈⬡「 🧾 *DETAIL ERROR* 」
┃ ${err.message}
┃ 🆔 Device ID: ${deviceId}
╰┈┈┈┈┈┈┈┈⬡

> Koshish karein dobara beberapa waqt, ya istemal karein device_id jo berbeda.
> Agar terus nakaam, kemungkinan server ho raha down ya~ 🌸`
        )
    }
}

handler.help = ['viuprem [device_id]', 'viuprem --device <id>', 'viuprem help']
handler.tags = ['premium']
handler.command = ['viupremium']
handler.premium = true
handler.limit = true

export default handler