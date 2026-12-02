// cr: Abdul MD
import { fetchJSON, FriendlyError, cached, guard, nowWib, pad, HARI, BULAN } from '../../lib/services/scraper.js'

// Beberapa sumber dicoba berurutan sampai maujood hai jo berisi data.
const SOURCES = [
    (y) => `https://api-harilibur.vercel.app/api?year=${y}`,
    (y) => `https://api-hari-libur.vercel.app/api?year=${y}`,
    (y) => `https://dayoffapi.vercel.app/api?year=${y}`,
    (y) => `https://date.nager.at/api/v3/PublicHolidays/${y}/ID`
]
const DAY = 24 * 3600 * 1000

// samakan format se sab sumber -> { date: 'YYYY-MM-DD', name, cuti }
function normalize(json) {
    const list = Array.isArray(json) ? json : (Array.isArray(json?.data) ? json.data : [])
    const out = []
    for (const x of list) {
        const raw = String(x?.holiday_date ?? x?.tanggal ?? x?.date ?? '').trim()
        const mt = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
        const name = String(x?.holiday_name ?? x?.keterangan ?? x?.localName ?? x?.name ?? '').trim()
        if (!mt || !name) continue
        const cuti = x?.is_cuti === true || /cuti/i.test(name) || x?.is_national_holiday === false
        out.push({ date: `${mt[1]}-${pad(mt[2])}-${pad(mt[3])}`, name, cuti })
    }
    return out
}

async function holidaysOf(year) {
    return cached(`libur:${year}`, DAY, async () => {
        for (const src of SOURCES) {
            try {
                const list = normalize(await fetchJSON(src(year)))
                if (list.length) {
                    const seen = new Set()
                    return list
                        .sort((a, b) => a.date.localeCompare(b.date))
                        .filter(h => { const k = h.date + h.name; if (seen.has(k)) return false; seen.add(k); return true })
                }
            } catch {
                // koshish karein sumber berikutnya
            }
        }
        return []
    })
}

function label(h) {
    const [y, m, d] = h.date.split('-').map(Number)
    const day = HARI[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]
    return `${day}, ${d} ${BULAN[m - 1].slice(0, 3)} ${y}`
}

const line = (h) => `${label(h)}\n   ${h.name}${h.cuti && !/cuti/i.test(h.name) ? ' (cuti bersama)' : ''}`
const FOOT = '\n\n_Sumber: data hari libur nasional & cuti bersama (SKB 3 Menteri)_'

let handler = guard(async (m, { text, reply }) => {
    const arg = String(text || '').trim()
    const today = nowWib()
    const todayStr = `${today.y}-${pad(today.m)}-${pad(today.d)}`

    // harilibur 2026  → tamam saal
    if (/^\d{4}$/.test(arg)) {
        const year = Number(arg)
        if (year < 2015 || year > today.y + 2) return reply('Saal di luar jangkauan data. Koshish karein saal jo zyada dekat.')
        const list = await holidaysOf(year)
        if (!list.length) throw new FriendlyError(`Data din libur saal ${year} abhi nahi tersedia.`)
        return reply(`📅 *Din LIBUR ${year}* (${list.length})\n\n${list.map(line).join('\n')}${FOOT}`)
    }

    // harilibur 10  → satu mahina di saal ye
    if (/^\d{1,2}$/.test(arg)) {
        const month = Number(arg)
        if (month < 1 || month > 12) return reply('Mahina zaroori hai 1-12.')
        const list = (await holidaysOf(today.y)).filter(h => Number(h.date.slice(5, 7)) === month)
        if (!(await holidaysOf(today.y)).length) throw new FriendlyError(`Data din libur saal ${today.y} abhi nahi tersedia.`)
        if (!list.length) return reply(`Nahi maujood hai din libur nasional di mahina ${BULAN[month - 1]} ${today.y}.`)
        return reply(`📅 *Din LIBUR ${BULAN[month - 1].toUpperCase()} ${today.y}*\n\n${list.map(line).join('\n')}${FOOT}`)
    }

    if (arg) return reply('Format tidak dikenal.\n\nGunakan:\n- harilibur (libur terdekat)\n- harilibur 10 (per bulan)\n- harilibur 2026 (per tahun)')

    // harilibur  → status din ye + 5 libur terdekat
    const thisYear = await holidaysOf(today.y)
    if (!thisYear.length) throw new FriendlyError(`Data din libur saal ${today.y} abhi nahi tersedia.`)
    const nextYear = await holidaysOf(today.y + 1).catch(() => [])

    const all = [...thisYear, ...nextYear]
    const todayHit = all.filter(h => h.date === todayStr)
    const upcoming = all.filter(h => h.date > todayStr).slice(0, 5)

    const status = todayHit.length
        ? `Din ye *libur*: ${todayHit.map(h => h.name).join(', ')} 🎉`
        : 'Hari ini bukan hari libur nasional.'

    return reply(
        `📅 *Din LIBUR TERDEKAT*\n\n${status}` +
        (upcoming.length ? `\n\n*Selanjutnya*\n${upcoming.map(line).join('\n')}` : '\n\nBelum ada data libur berikutnya.') +
        FOOT
    )
})

handler.command = ['harilibur']
handler.help = ['harilibur']
handler.tags = ['tools']

export default handler
