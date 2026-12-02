// cr: Abdul MD
// Taruh di: plugins/rpg/addrpg.js  (aur Delete karein plugins/rpg/addmoney.js)
//
//   .addrpg paise @user 10000        add karein paise user jo di-tag
//   .addrpg apel 628xxx 50           target istemal karein number
//   .addrpg exp 5k                   baghair target = diri sendiri
//   .addrpg limit -10 (reply paigham)  jumlah minus = kurangi, target se reply
//   .addrpg list [@user]             dekhein sab field number milik user
//
// Target: tag, reply paigham, ya number (628xxx). Jumlah boleh 5k / 2m / 1b / 1t.
// User jo abhi nahi maujood hai di database banaya gaya automatic.
import { saveDB, isLidJid } from '../../lib/core/system.js'
import { digits, userOf } from '../../lib/core/data.js'
import { rpgStore, toPN, makeDefaultUser } from '../../lib/engine/plugins.js'

const SUFFIX = { k: 1e3, m: 1e6, b: 1e9, t: 1e12 }
const MAX = 1e15
const fmt = (n) => Math.floor(Number(n) || 0).toLocaleString('id-ID')

// Field jo abhi nahi maujood hai di user default tapi istemal hota hai plugin lain (pet dll).
// Agar user abhi nahi punya, field-nya banaya gaya automatic (nilai awal 0).
const PETS = ['horse', 'cat', 'fox', 'dog', 'dragon', 'wolf', 'phoenix', 'lion', 'centaur', 'griffin', 'kyubi', 'robo']
const EXTRA_FIELDS = new Set([
    ...PETS, ...PETS.map(p => p + 'exp'),
    'freelimit', 'plastik', 'gelas', 'sand', 'clay', 'chip', 'medal'
])

const USAGE = `
Istemal ki misaal:

.addrpg paise @tag 10000
.addrpg exp @tag 5000
.addrpg limit @tag 50
.addrpg level @tag 1
.addrpg bank @tag 10000
.addrpg gold @tag 100

⚔️ Equipment
.addrpg armor @tag 1
.addrpg sword @tag 1
.addrpg pickaxe @tag 1
.addrpg axe @tag 1
.addrpg fishingrod @tag 1
.addrpg atm @tag 1

🛠️ Durability
.addrpg sworddurability @tag 100
.addrpg pickaxedurability @tag 100
.addrpg axedurability @tag 100
.addrpg fishingroddurability @tag 100
.addrpg armordurability @tag 100

🐾 Pet
.addrpg horse @tag 1
.addrpg horseexp @tag 100
.addrpg cat @tag 1
.addrpg catexp @tag 100
.addrpg fox @tag 1
.addrpg foxexp @tag 100
.addrpg dragon @tag 1
.addrpg dragonexp @tag 500
.addrpg wolf @tag 1
.addrpg phoenix @tag 1
.addrpg centaur @tag 1
.addrpg griffin @tag 1
.addrpg kyubi @tag 1
.addrpg robo @tag 1

📊 Status
.addrpg health @tag 100
.addrpg stamina @tag 100
.addrpg mana @tag 50
.addrpg energy @tag 100
.addrpg warn @tag 1

💎 Material
.addrpg potion @tag 10
.addrpg wood @tag 100
.addrpg rock @tag 100
.addrpg coal @tag 100
.addrpg iron @tag 100
.addrpg string @tag 100
.addrpg diamond @tag 50
.addrpg emerald @tag 50
.addrpg trash @tag 100
.addrpg bait @tag 50
.addrpg fertilizer @tag 50

📦 Crate
.addrpg common @tag 10
.addrpg uncommon @tag 10
.addrpg mythic @tag 5
.addrpg legendary @tag 5

Item
.addrpg apel @tag 50
.addrpg mangga @tag 20
.addrpg jeruk @tag 20
.addrpg pisang @tag 20
.addrpg anggur @tag 20
.addrpg durian @tag 20

🌱 Bibit
.addrpg bibitapel @tag 5
.addrpg bibitmangga @tag 5
.addrpg bibitjeruk @tag 5
.addrpg bibitpisang @tag 5
.addrpg bibitanggur @tag 5
.addrpg bibitdurian @tag 5

🐄 Hewan
.addrpg ayam @tag 10
.addrpg sapi @tag 5
.addrpg kambing @tag 5
.addrpg kerbau @tag 5
.addrpg babi @tag 5
.addrpg banteng @tag 1
.addrpg harimau @tag 1
.addrpg gajah @tag 1
.addrpg panda @tag 1
.addrpg buaya @tag 1
.addrpg monyet @tag 1
.addrpg babihutan @tag 1

🐟 Ikan
.addrpg ikan @tag 20
.addrpg lele @tag 20
.addrpg nila @tag 20
.addrpg bawal @tag 20
.addrpg udang @tag 20
.addrpg kepiting @tag 20
.addrpg paus @tag 5

🍗 Makanan
.addrpg ayambakar @tag 5
.addrpg ayamgoreng @tag 5
.addrpg oporayam @tag 5
.addrpg gulaiayam @tag 5
.addrpg steak @tag 5
.addrpg rendang @tag 5
.addrpg babipanggang @tag 5
.addrpg ikanbakar @tag 5
.addrpg lelebakar @tag 5
.addrpg nilabakar @tag 5
.addrpg bawalbakar @tag 5
.addrpg udangbakar @tag 5
.addrpg pausbakar @tag 5
.addrpg kepitingbakar @tag 5

♻️ Mulung
.addrpg botol @tag 20
.addrpg kaleng @tag 20
.addrpg kardus @tag 20
.addrpg tiketcoin @tag 5

🧰 Lainnya
.addrpg list            dekhein sab field number aap
.addrpg list @tag       dekhein sab field number user lain
.addrpg paise 5k        baghair target = diri sendiri
.addrpg paise @tag 2m   singkatan: k = ribu, m = juta, b = miliar, t = triliun
.addrpg paise 628xxx 100   target istemal karein number
.addrpg paise @tag -500    jumlah minus = kurangi (minimal 0)
(reply paigham user lalu ketik .addrpg paise 1000)

💡 Sab field numerik jo maujood hai di database user sakta hai shamil kiya gaya menggunakan command ye.
`.trim()

function parseAmount(tok) {
    const s = String(tok || '').trim().toLowerCase().replace(/^\+/, '')
    const mm = s.match(/^(-?\d+(?:[.,]\d+)*)([kmbt])?$/)
    if (!mm) return null
    const v = mm[2] ? parseFloat(mm[1].replace(',', '.')) * SUFFIX[mm[2]] : Number(mm[1].replace(/[.,]/g, ''))
    if (!Number.isFinite(v)) return null
    return Math.floor(v)
}

// field number milik user (ke liye list & saran)
const numericFields = (user) => Object.keys(user).filter(k => typeof user[k] === 'number')

let handler = async (m, { sock, text, prefix, command, reply }) => {
    const tokens = String(text || '').split(/\s+/).filter(Boolean)
    if (!tokens.length) return reply(USAGE)

    const type = tokens[0].toLowerCase()
    const isList = /^(list|daftar|field|fields)$/.test(type)

    // jumlah = token terakhir jo berupa number (naam tag jo maujood hai spasi/angkanya diabaikan)
    let amount = null, amountIdx = -1
    if (!isList) {
        for (let i = tokens.length - 1; i >= 1; i--) {
            const a = parseAmount(tokens[i])
            if (a !== null) { amount = a; amountIdx = i; break }
        }
        if (amount === null) return reply(`Jumlah zaroori hai berupa number.\n\nMisaal: ${prefix}${command} ${type} @tag 100\nKetik *${prefix}${command}* ke liye list lengkap.`)
        if (amount === 0) return reply('Jumlah nahi boleh 0.')
        if (Math.abs(amount) > MAX) return reply('Jumlah terlalu besar.')
    }

    // target: tag -> reply -> number -> diri sendiri
    let target = m.mentionedJid?.[0] || m.quoted?.sender || null
    if (!target) {
        const upto = isList ? tokens.length : amountIdx
        const num = tokens.slice(1, upto).find(t => /^\+?\d{9,15}$/.test(t))
        if (num) target = `${digits(num).replace(/^0/, '62')}@s.whatsapp.net`
    }
    target ||= m.sender

    const pn = await toPN(sock, target)
    if (isLidJid(pn)) {
        return reply(`Number user nahi sakta hai dikenali (ID tersembunyi). Istemal karein nomornya:\n${prefix}${command} ${type} 628xxx${isList ? '' : ' ' + amount}`)
    }

    const users = rpgStore().users
    const user = users[pn] ||= makeDefaultUser(userOf(pn))

    // ─── .addrpg list ───
    if (isList) {
        const keys = numericFields(user).sort()
        const rows = keys.map(k => `${k}: ${fmt(user[k])}`)
        return reply(`📋 *Field number @${userOf(pn)}* (${keys.length})\n\n${rows.join('\n')}`, { mentions: [pn] })
    }

    // ─── add karein field ───
    if (!(type in user) && EXTRA_FIELDS.has(type)) user[type] = 0 // pet dll jo abhi nahi pernah dimiliki

    if (!(type in user)) {
        const like = numericFields(user).filter(k => k.includes(type) || type.includes(k)).slice(0, 8)
        const hint = like.length ? `\n\nMaksud aap: ${like.map(k => '*' + k + '*').join(', ')}?` : ''
        return reply(`Field *${type}* nahi mila mein database user.${hint}\n\nKetik *${prefix}${command} list* ke liye melihat sab field.`)
    }
    if (typeof user[type] !== 'number') return reply(`Field *${type}* nahi hai tipe number.`)

    const before = user[type]
    user[type] = Math.min(MAX, Math.max(0, before + amount))
    saveDB(global.kdb)

    const sign = amount > 0 ? 'menambahkan' : 'mengurangi'
    return reply(
        `✅ Kamyab ${sign} *${fmt(Math.abs(amount))}* ${amount > 0 ? 'ke' : 'dari'} *${type}*\n\n` +
        `👤 @${userOf(pn)}\n` +
        `📦 ${type}: ${fmt(before)} ➜ *${fmt(user[type])}*`,
        { mentions: [pn] }
    )
}

handler.command = ['addrpg']
handler.help = ['addrpg <field> <@user|nomor> <jumlah>', 'addrpg list [@user]']
handler.tags = ['owner', 'rpg']
handler.owner = true
export default handler
