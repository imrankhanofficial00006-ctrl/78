// cr: Abdul MD
import { adapt, clockString } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, args, usedPrefix }) => {
let user = global.kdb.data.users[m.sender]

if (!args[0]) {
return conn.reply(m.chat, `${(global.namebot || 'BOT').toUpperCase()} INSTAGRAM RPG ❀

Istemal karein command neeche diye gaye

${usedPrefix}liveig banayein <username>
Bana raha akun Instagram

${usedPrefix}liveig check karein
Melihat akun Instagram aap

${usedPrefix}liveig post
Upload postingan

${usedPrefix}liveig delete
Delete kar raha akun`, global.kfstatus)
}

let type = args[0].toLowerCase()

if (type == 'buat') {
if (user.instagram) return conn.reply(m.chat, `Aap ho chuka memiliki akun Instagram.`, global.kfstatus)

if (!args[1]) return conn.reply(m.chat, `Istemal ki misaal

${usedPrefix}liveig banayein haimiya_chan`, global.kfstatus)

let username = args[1]

user.instagram = {
username: username,
followers: 0,
like: 0,
post: 0,
verified: false,
lastpost: 0
}

return conn.reply(m.chat, `❀ AKUN INSTAGRAM Kamyab Banaya gaya ❀

📷 Username : ${username}
👥 Followers : 0
❤️ Like : 0
📸 Post : 0

Abhi aap sakta hai upload postingan`, global.kfstatus)
}

if (type == 'cek') {
if (!user.instagram) return conn.reply(m.chat, `Aap abhi nahi memiliki akun Instagram

Istemal karein
${usedPrefix}liveig banayein <username>`, global.kfstatus)

let ig = user.instagram

let teks = `❀ INSTAGRAM ACCOUNT ❀

📷 Username : ${ig.username}
👥 Followers : ${ig.followers}
❤️ Like : ${ig.like}
📸 Post : ${ig.post}
${ig.verified ? '✔️ Verified' : '❌ Not Verified'}
`

return conn.reply(m.chat, teks, global.kfstatus)
}

if (type == 'delete') {
if (!user.instagram) return conn.reply(m.chat, `Aap abhi nahi memiliki akun Instagram`, global.kfstatus)

let username = user.instagram.username

delete user.instagram

return conn.reply(m.chat, `❀ AKUN INSTAGRAM Delete kiya gaya ❀

Akun @${username} telah delete kiya gaya se sistem.`, global.kfstatus)
}

if (type == 'post') {
if (!user.instagram) return conn.reply(m.chat, `Aap abhi nahi memiliki akun Instagram

Istemal karein
${usedPrefix}liveig banayein <username>`, global.kfstatus)

let ig = user.instagram

let __timers = (new Date - ig.lastpost)
let _timers = (1800000 - __timers)
let timers = clockString(_timers)

if (new Date - ig.lastpost < 1800000) {
return conn.reply(m.chat, `❀ INSTAGRAM POST ❀

Aap ho chuka posting sebelumnya

Koshish karein dobara mein
${timers}`, global.kfstatus)
}

let like = Math.floor(Math.random() * 2000) + 100
let followers = Math.floor(Math.random() * 300) + 20
let money = Math.floor(Math.random() * 200000) + 50000
let exp = Math.floor(Math.random() * 200) + 50

ig.like += like
ig.followers += followers
ig.post += 1
ig.lastpost = new Date * 1

user.money += money
user.exp += exp

let hasil = `❀ INSTAGRAM POSTING ❀

📷 @${ig.username} mengupload postingan naya

❤️ Like : +${like}
👥 Followers : +${followers}

📸 Total Post : ${ig.post}

💰 Paise : +${money}
Exp : +${exp}
`

conn.reply(m.chat, hasil, global.kfstatus)
}
}

handler.help = ['rpg-liveig']
handler.tags = ['rpg']
handler.command = ['rpg-liveig']
handler.limit = true

export default adapt(handler, { category: 'rpg' })
