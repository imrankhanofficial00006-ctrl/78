// cr: Abdul MD
// Terjemahan tez Indonesia <-> Inggris (bhi bahasa lain lewat kode bahasa).
//   .translate <text>        automatic: text Indonesia -> Inggris, selain wo -> Indonesia
//   .translate id|en <text>  chunein sendiri arah terjemahan (list kode: .kodebahasa)
// Ke Inggris saja: .english   Ke Indonesia saja: .indo
// Sakta hai bhi reply paigham lalu ketik .translate baghair text.
import axios from 'axios'

const MAX_CHARS = 3000
const NAMA = {
    id: 'Indonesia', en: 'Inggris', ja: 'Jepang', ko: 'Korea', zh: 'Mandarin', 'zh-cn': 'Mandarin', ar: 'Arab',
    ms: 'Melayu', jw: 'Jawa', su: 'Sunda', es: 'Spanyol', fr: 'Prancis', de: 'Jerman', pt: 'Portugis',
    ru: 'Rusia', hi: 'Hindi', th: 'Thailand', vi: 'Vietnam', tr: 'Turki', it: 'Italia', nl: 'Belanda'
}
const nama = (code) => NAMA[String(code).toLowerCase()] || String(code).toUpperCase()

async function translate(text, to, from = 'auto') {
    const { data } = await axios.get('https://translate.googleapis.com/translate_a/single', {
        params: { client: 'gtx', sl: from, tl: to, dt: 't', q: text },
        headers: { 'user-agent': 'Mozilla/5.0' },
        timeout: 15000
    })
    const out = (data?.[0] || []).map(part => part?.[0] || '').join('').trim()
    if (!out) throw new Error('Nateeja terjemahan khali')
    return { text: out, from: data?.[2] || from, to }
}

let handler = async (m, { text, command, prefix, reply }) => {
    let input = String(text || '').trim()
    if (!input && m.quoted) input = String(m.quoted.text || '').trim()

    let to = null
    let from = 'auto'
    // .translate id|en text  (kode bahasa se .kodebahasa)
    const mm = input.match(/^([a-z]{2,3}(?:-[a-z]{2,4})?|auto)\s*[|>]\s*([a-z]{2,3}(?:-[a-z]{2,4})?)\s+([\s\S]+)$/i)
    if (mm) {
        from = mm[1].toLowerCase()
        to = mm[2].toLowerCase()
        input = mm[3].trim()
    }

    if (!input) {
        return reply(
            `*▢ TRANSLATE*\n\n` +
            `${prefix}translate <text>  → automatic (Indonesia ⇄ Inggris)\n` +
            `${prefix}translate id|ja <text>  → chunein bahasa sendiri\n` +
            `${prefix}english <text>  → ke Inggris\n` +
            `${prefix}indo <text>  → ke Indonesia\n\n` +
            `Sakta hai bhi reply paigham lalu ketik ${prefix}${command}`
        )
    }
    if (input.length > MAX_CHARS) return reply(`Text terlalu panjang (${input.length} karakter, maks ${MAX_CHARS}).`)

    try {
        let result
        if (to) {
            result = await translate(input, to, from)
        } else {
            // automatic: text Indonesia -> Inggris, bahasa lain -> Indonesia
            result = await translate(input, 'id')
            if (result.from === 'id') result = await translate(input, 'en', 'id')
        }

        return reply(`🌐 *Terjemahan* (${nama(result.from)} → ${nama(result.to)})\n\n${result.text}`)
    } catch (e) {
        console.error('[TRANSLATE]', e?.message || e)
        return reply(`Nakaam menerjemahkan: ${e?.response?.status ? `server menolak (HTTP ${e.response.status})` : e?.paigham || 'error'}.\nCoba dobara thora.`)
    }
}

handler.command = ['translate']
handler.help = ['translate <teks>', 'translate id|en <teks>']
handler.tags = ['tools']

export default handler
