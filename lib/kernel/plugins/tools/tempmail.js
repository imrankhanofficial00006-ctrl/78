// cr: Abdul MD
import { tempMailCreate, tempMailInbox, tempMailRead } from '../../lib/services/scraper.js'

// Email sementara. Dekhein inbox: .cekmail <email>   Baca paigham: .pesanmail <id>
//   .tempmail               -> banayein email sementara
//   .tempmail check karein <email>   -> dekhein inbox
//   .tempmail baca <id>     -> baca paigham 
const fail = (reply, e) => reply(e.friendly ? e.message : `❌ ${e.message}`)

async function create(reply, prefix) {
    const { email, deletedIn } = await tempMailCreate()
    return reply(`📫 *Email Sementara kamyab banaya gaya!*
📧 Email: ${email}
🕐 Expired: ${deletedIn}

Check karein inbox:
*${prefix}tempmail check karein ${email}*`)
}

async function inbox(reply, prefix, email) {
    if (!email) return reply(`Misaal: ${prefix}tempmail check karein <alamat_email>`)

    const { mailbox, messages } = await tempMailInbox(email)
    if (!messages.length) return reply('📭 Abhi nahi maujood hai paigham jo dakhil hon.')

    let out = `📥 *List Paigham Dakhil hon*\n📫 Email: ${mailbox}\n\n`
    out += messages.map((v, i) => `🔹 *${i + 1}*. ${v.subject || '(Tanpa Subjek)'}\n📩 ID: ${v.id}`).join('\n\n')
    return reply(out + `\n\nBaca isi paigham: *${prefix}tempmail baca <id>*`)
}

async function read(reply, prefix, id) {
    if (!id) return reply(`Misaal: ${prefix}tempmail baca <message_id>`)

    const msg = await tempMailRead(id)
    const rawContent = msg.content || ''

    // ambil sab link pehle tag HTML dibuang
    const links = [...new Set(rawContent.match(/(https?:\/\/[^\s"'<>]+)/g) || [])]
    const linkSection = links.length
        ? '\n\n🔗 *Link yang Ditemukan:*\n' + links.map((link, i) => `${i + 1}. ${link}`).join('\n')
        : ''

    const cleanContent = rawContent.replace(/<[^>]*>/g, '').trim()

    return reply(`📨 *Isi Paigham*
📌 Subjek: ${msg.subject}
👤 Se: ${msg.from} <${msg.fromEmail}>
🕐 Diterima: ${msg.receivedAt}
🆔 ID: ${msg.id}

📬 Paigham:
${cleanContent || '(Tidak ada isi)'}${linkSection}`)
}

let handler = async (m, { text, reply, prefix }) => {
    try {
        const [first = '', ...rest] = String(text || '').trim().split(/\s+/)
        const arg = rest.join(' ').trim()
        const sub = first.toLowerCase()

        if (!sub) return await create(reply, prefix)
        if (['cek', 'inbox'].includes(sub)) return await inbox(reply, prefix, arg)
        if (['baca', 'read'].includes(sub)) return await read(reply, prefix, arg)

        // .tempmail <email> langsung dianggap check karein inbox
        if (first.includes('@')) return await inbox(reply, prefix, first)

        return reply(
            `*Tempmail*\n` +
            `• ${prefix}tempmail  → banayein email naya\n` +
            `• ${prefix}tempmail check karein <email>  → dekhein inbox\n` +
            `• ${prefix}tempmail baca <id>  → baca paigham`
        )
    } catch (e) {
        fail(reply, e)
    }
}

handler.command = ['tempmail']
handler.help = ['tempmail [cek <email> | baca <id>]']
handler.tags = ['tools']

export default handler
