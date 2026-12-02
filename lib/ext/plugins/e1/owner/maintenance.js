// cr: Abdul MD
const { getDatabase } = require("../../../src/lib/database.js")
const config = require("../../../config.js")

const pluginConfig = {
    name: 'maintenance',
    alias: ['matiin', 'nyalain', 'setmaintenance', 'cekstatus'],
    category: 'owner',
    description: 'Mode maintenance — bot sirf respon owner, user lain sakta hai paigham custom',
    usage: '.maintenance on/off [paigham] | .cekstatus',
    example: '.maintenance on Bot lagi update ya, tunggu sebentar~',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

const AI = {
    ok:   (msg) => `✨ *${msg}*\n\n> Ai seneng sakta hai bantu aap~ 💖`,
    err:  (msg) => `💔 *Aduh~ Maujood hai jo ghalat nih!*\n\n> ${msg}\n\n> Mat nyerah ya, Ai tetap di sini! ✨`,
    warn: (msg) => `🌸 *Hmm~ Perhatiin dulu ya!*\n\n> ${msg}`,
}

// ── Export fungsi check karein, dipanggil se handler.js ya plugin lain ─────────────
function isMaintenanceActive(db) {
    return db.setting('maintenanceMode') === true
}

function getMaintenanceMsg(db) {
    return db.setting('maintenanceMsg') ||
        '🔧 Bot sedang dalam mode maintenance~\n\nTunggu sebentar ya, Ai balik lagi segera! 💕⭐'
}

async function handler(m, { sock }) {
    const db = getDatabase()
    const cmd = m.command.toLowerCase()

    // ── Check karein STATUS ────────────────────────────────────────────────────────────
    if (cmd === 'cekstatus') {
        const aktif = isMaintenanceActive(db)
        const pesan = getMaintenanceMsg(db)
        const since = db.setting('maintenanceSince')
        const sinceText = since
            ? new Date(since).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })
            : '-'

        return m.reply(
            `🔧 *sᴛᴀᴛᴜs ᴍᴀɪɴᴛᴇɴᴀɴᴄᴇ*\n\n` +
            `╭┈┈⬡「 📋 *ɪɴꜰᴏ* 」\n` +
            `┃ 🔧 sᴛᴀᴛᴜs: *${aktif ? '🔴 AKTIF' : '🟢 NONAKTIF'}*\n` +
            `┃ ⏱️ sᴇᴊᴀᴋ: *${sinceText}*\n` +
            `╰┈┈⬡\n\n` +
            `╭┈┈⬡「 💬 *ᴘᴇsᴀɴ ᴜsᴇʀ* 」\n` +
            `┃ ${pesan.replace(/\n/g, '\n┃ ')}\n` +
            `╰┈┈⬡`
        )
    }

    // ── ON / OFF ──────────────────────────────────────────────────────────────
    const toggle = m.args?.[0]?.toLowerCase()

    if (!toggle || !['on', 'off'].includes(toggle)) {
        const aktif = isMaintenanceActive(db)
        return m.reply(
            `🔧 *ᴍᴀɪɴᴛᴇɴᴀɴᴄᴇ ᴍᴏᴅᴇ*\n\n` +
            `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
            `┃ ◦ \`${m.prefix}maintenance on\` — On karein\n` +
            `┃ ◦ \`${m.prefix}maintenance on <paigham>\` — On karein + custom msg\n` +
            `┃ ◦ \`${m.prefix}maintenance off\` — Off karein\n` +
            `┃ ◦ \`${m.prefix}cekstatus\` — Check karein status\n` +
            `╰┈┈⬡\n\n` +
            `> Status abhi: *${aktif ? '🔴 AKTIF' : '🟢 NONAKTIF'}*\n` +
            `> _Saat on, sirf owner jo sakta hai menggunakan bot._`
        )
    }

    if (toggle === 'on') {
        if (isMaintenanceActive(db)) {
            return m.reply(AI.warn('Mode maintenance sudah aktif nih~\n\n> Gunakan `off` untuk mematikan dulu'))
        }

        // Custom paigham agar maujood hai
        const customMsg = m.args.slice(1).join(' ').trim()
        const finalMsg = customMsg ||
            `🔧 *Bot Maintenance*\n\nBot dobara diperbaiki sama owner~\nThora intezar karein ya, Ai balik dobara segera! 💕⭐`

        db.setting('maintenanceMode', true)
        db.setting('maintenanceMsg', finalMsg)
        db.setting('maintenanceSince', Date.now())

        const botName = config.bot?.name || 'Abdul MD'

        m.react('🔧')
        return m.reply(
            `🔧 *ᴍᴀɪɴᴛᴇɴᴀɴᴄᴇ ᴅɪᴀᴋᴛɪꜰᴋᴀɴ* 🌸\n\n` +
            `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
            `┃ 🔧 sᴛᴀᴛᴜs: *🔴 On*\n` +
            `┃ 🤖 ʙᴏᴛ: *${botName}*\n` +
            `┃ 👑 ʜᴀɴʏᴀ: *Owner sakta hai akses*\n` +
            `╰┈┈⬡\n\n` +
            `╭┈┈⬡「 💬 *ᴘᴇsᴀɴ ᴜsᴇʀ* 」\n` +
            `┃ ${finalMsg.replace(/\n/g, '\n┃ ')}\n` +
            `╰┈┈⬡\n\n` +
            `> _Gunakan \`${m.prefix}maintenance off\` ke liye mematikan~ 💖_`
        )
    }

    if (toggle === 'off') {
        if (!isMaintenanceActive(db)) {
            return m.reply(AI.warn('Mode maintenance ho chuka nahi on nih~'))
        }

        const since = db.setting('maintenanceSince')
        const durasiMs = since ? Date.now() - since : 0
        const durasiMenit = Math.floor(durasiMs / 60000)
        const durasiText = durasiMenit < 60
            ? `${durasiMenit} menit`
            : `${Math.floor(durasiMenit / 60)} jam ${durasiMenit % 60} menit`

        db.setting('maintenanceMode', false)
        db.setting('maintenanceMsg', null)
        db.setting('maintenanceSince', null)

        m.react('✅')
        return m.reply(
            `✅ *ᴍᴀɪɴᴛᴇɴᴀɴᴄᴇ ᴅɪɴᴏɴᴀᴋᴛɪꜰᴋᴀɴ* 🌸\n\n` +
            `╭┈┈⬡「 📋 *ʀᴇᴋᴀᴘ* 」\n` +
            `┃ 🟢 sᴛᴀᴛᴜs: *Off*\n` +
            `┃ ⏱️ ᴅᴜʀᴀsɪ: *${since ? durasiText : '-'}*\n` +
            `╰┈┈⬡\n\n` +
            `> _Bot ho chuka sakta hai istemal hota hai sab user dobara~ 💕_`
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler,
    isMaintenanceActive,
    getMaintenanceMsg
}