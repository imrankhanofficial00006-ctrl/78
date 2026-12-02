// cr: Abdul MD
// .setdo <token>        -> save karein token DigitalOcean milikmu sendiri (chat pribadi)
// .setdo                -> dekhein status      .setdo delete karein -> delete karein token milikmu
// .setdo global <token> -> (owner) tabdeel karein token bawaan di config.js
import { applyConfigChanges } from '../../lib/core/file.js'
import { getOwn, setOwn, delOwn, resolve, mask, secretGuard, wipeMessage } from '../../lib/core/usercreds.js'

let handler = async (m, { sock, text, prefix, command, reply, sender, isOwner }) => {
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const cmd = `${prefix}${command}`

    if (!args.length) {
        const own = getOwn(sender, 'digitalocean')
        const now = resolve('digitalocean')
        const sumber = now.source === 'user' ? 'token milikmu' : now.source === 'config' ? 'bawaan bot (config.js)' : 'belum ada'
        return reply(
            `☾ *DIGITALOCEAN TOKEN*\n\n` +
            `• Token aap : \`${own ? mask(own.token) : 'belum diset'}\`\n` +
            `• Jo istemal hota hai : ${sumber}\n\n` +
            `Save karein: *${cmd} <token>*\nHapus : *${cmd} delete karein*\n` +
            `_Lakukan di chat pribadi. VPS banaya gaya di akun DigitalOcean milikmu (biaya ditanggung akunmu)._`
        )
    }

    if (/^(hapus|delete|del|reset)$/i.test(args[0])) {
        return reply(delOwn(sender, 'digitalocean') ? '🗑️ Token DigitalOcean milikmu dihapus.' : 'Kamu belum menyimpan token DigitalOcean.')
    }

    if (/^(global|config)$/i.test(args[0])) {
        if (!isOwner) return reply(global.mess?.owner || 'Khusus owner.')
        if (!args[1]) return reply(`Misaal: *${cmd} global <token>*`)
        if (!(await secretGuard(sock, m, reply, prefix))) return
        global.kdigitalocean = { ...(global.kdigitalocean || {}), token: args[1] }
        const saved = applyConfigChanges([{ op: 'nested', path: 'digitalocean.token', value: args[1] }]).ok
        await wipeMessage(sock, m)
        return reply(saved ? '✅ Token DigitalOcean bawaan (config.js) diperbarui.' : '✅ Token bawaan aktif di memory, tetapi gagal menyimpan ke config.js.')
    }

    if (!(await secretGuard(sock, m, reply, prefix))) return
    const token = args[0]
    if (token.length < 20 || !/^[\w-]+$/.test(token)) return reply('Token nahi terlihat valid. Banayein token (Read & Write) di cloud.digitalocean.com/account/api/tokens')
    const st = setOwn(sender, 'digitalocean', { token })
    await wipeMessage(sock, m)
    return reply(`✅ *Token DigitalOcean ${st === 'diganti' ? 'diganti dengan yang baru' : 'tersimpan'}* aur istemal hota hai ke liye akunmu saja. Nahi zaroorat hai set ulang dobara.

Koshish karein: ${prefix}listvps
_Pesan berisi token ho chuka koshish karein delete kiya gaya; agar abhi bhi maujood hai, delete karein manual._`)
}

handler.command = ['setdo']
handler.help = ['setdo <token>']
handler.tags = ['vps']

export default handler
