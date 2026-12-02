// cr: Abdul MD
//.quiz [umum|geografi|sains|sejarah|teknologi]  -> kuis pilihan ganda
//    .qa A|B|C|D   -> jawab (ya tekan tombol di bawah soal)
//    Satu soal per chat. Jo pertama menjawab sahi sakta hai hadiah; tiap shakhs sirf 1x menjawab per soal.
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { adapt } from '../../lib/engine/plugins.js'
import { cfg, beri, happy } from '../../lib/engine/features.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const bacaSoal = () => {
    try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'data/quiz.json'), 'utf8')) } catch { return [] }
}
const HURUF = ['A', 'B', 'C', 'D']
const sesi = (global.__quizSesi ||= new Map()) // chat -> { soal, opsi, sahi, ghalat:Set, timer }

const acak = (arr) => {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] }
    return a
}

async function selesai(conn, chat, alasan) {
    const s = sesi.get(chat)
    if (!s) return
    clearTimeout(s.timer)
    sesi.delete(chat)
    if (alasan === 'waktu') {
        await conn.sendMessage(chat, { text: `*Waqt Khatam!*\n\nJawaban jo sahi: *${HURUF[s.benar]}. ${s.opsi[s.benar]}*` }).catch(() => null)
    }
}

let handler = async (m, { conn, command, args, usedPrefix }) => {
    const c = cfg('kuis')
    const chat = m.chat

    // ───── jawab ─────
    if (/^(qa|jawabquiz|jwbquiz)$/i.test(command)) {
        const s = sesi.get(chat)
        if (!s) return m.reply(`Nahi maujood hai kuis on. Shuru karein ke sath *${usedPrefix}quiz*`)
        const idx = HURUF.indexOf(String(args[0] || '').trim().toUpperCase())
        if (idx < 0) return m.reply(`Jawab ke sath huruf: *${usedPrefix}qa A* (A/B/C/D)`)
        if (s.salah.has(m.sender)) return m.reply('Aap ho chuka menjawab soal ye, intezar karein soal berikutnya ya~')

        if (idx !== s.benar) {
            s.salah.add(m.sender)
            return m.reply(`*Ghalat!* Kesempatanmu ke liye soal ye ho chuka khatam.`)
        }

        const user = global.kdb.data.users[m.sender]
        const got = beri(user, c.hadiah)
        const hp = happy()
        const benar = s.benar, opsi = s.opsi
        await selesai(conn, chat, 'benar')
        return conn.sendMessage(chat, {
            text: `🍓 *Sahi!* 🍓\n\n@${m.sender.split('@')[0]} menjawab *${HURUF[benar]}. ${opsi[benar]}*\n\n${got.join(' • ')}${hp.aktif ? `\n🍓 Jam Bahagia x${hp.mult}!` : ''}\n\n🍥 Dobara? ketik *${usedPrefix}quiz*`,
            mentions: [m.sender]
        }, { quoted: m })
    }

    // ───── shuru karein kuis ─────
    if (sesi.has(chat)) return m.reply(`Abhi bhi maujood hai soal jo abhi nahi terjawab di chat ye! Jawab ke sath *${usedPrefix}qa A/B/C/D*`)

    const semua = bacaSoal()
    if (!semua.length) return m.reply('Bank soal khali.')
    const kat = (args[0] || '').toLowerCase()
    const daftarKat = [...new Set(semua.map((x) => x.k))]
    if (args[0] && !daftarKat.includes(kat)) return m.reply(`🍅 Category nahi maujood hai.\n🍡 Pilihan: ${daftarKat.join(', ')}`)
    const pool = kat ? semua.filter((x) => x.k === kat) : semua

    const soal = pool[Math.floor(Math.random() * pool.length)]
    const benarTeks = soal.o[soal.a]
    const opsi = acak(soal.o)
    const benar = opsi.indexOf(benarTeks)

    const s = { soal, opsi, benar, salah: new Set(), timer: null }
    s.timer = setTimeout(() => selesai(conn, chat, 'waktu'), c.waktuDetik * 1000)
    s.timer.unref?.()
    sesi.set(chat, s)

    const teks = `*KUIS* • ${soal.k.toUpperCase()}\n\n${soal.q}\n\n${opsi.map((o, i) => `${['', '', '', ''][i]} *${HURUF[i]}.* ${o}`).join('\n')}\n\n Waqt ${c.waktuDetik} second\n Jawab: *${usedPrefix}qa A* (A/B/C/D)`

    try {
        await conn.sendButtons(chat, {
            text: teks,
            footer: global.namebot || 'Haimiya',
            buttons: HURUF.map((h) => ({ type: 'reply', text: h, id: `${usedPrefix}qa ${h}` }))
        }, { quoted: m })
    } catch {
        await conn.sendMessage(chat, { text: teks }, { quoted: m })
    }
}

handler.help = ['quiz [kategori]', 'qa <A-D>']
handler.tags = ['game']
handler.command = ['quiz', 'kuis', 'qa', 'jawabquiz', 'jwbquiz']
handler.exp = 0

export default adapt(handler, { category: 'game' })
