// cr: Abdul MD
const { getDatabase } = require("../../../src/lib/database.js")

const pluginConfig = {
    name: 'savebotch',
    alias: ['sbc', 'wlchannel', 'channelwl'],
    category: 'owner',
    description: 'Daftarkan saluran (channel) tertentu supaya bot sakta hai istemal hota hai di situ walau mode onlygc on, plus opsi owner-only per saluran',
    usage: '.savebotch <add/del/list/ownerOnly> [jid/link saluran] [on/off]',
    example: '.savebotch add https://whatsapp.com/channel/0029VaXXXXXXXXXXXXXX',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

const FOOTER =
    `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n` +
    `🌸 savebotch • Abdul MD\n` +
    `「 推しの子 」`

function getRegisteredChannels(db) {
    return db.setting('savebotchChannels') || []
}

// istemal hota hai se luar (handler.js checkMode) banayein check karein apakah JID saluran ye diizinkan
function isRegisteredChannel(jid) {
    if (!jid) return false
    const db = getDatabase()
    const channels = getRegisteredChannels(db)
    return channels.some(c => c.jid === jid)
}

// istemal hota hai se luar (handler.js checkMode) banayein check karein apakah saluran ye di-set owner-only
function isChannelOwnerOnly(jid) {
    if (!jid) return false
    const db = getDatabase()
    const channels = getRegisteredChannels(db)
    const ch = channels.find(c => c.jid === jid)
    return !!(ch && ch.ownerOnly)
}

// terima JID langsung Ya link whatsapp.com/channel/xxxx / wa.me/channel/xxxx
// istemal karein fungsi bawaan fork vx: sock.cekIDSaluran(url) -> string JSON metadata
async function resolveChannel(input, sock) {
    if (!input) return null

    if (input.endsWith('@newsletter')) {
        return { jid: input, name: null }
    }

    const isLink = input.includes('whatsapp.com/channel/') || input.includes('wa.me/channel/')
    if (isLink) {
        try {
            const raw = await sock.cekIDSaluran(input)
            const meta = JSON.parse(raw)
            if (!meta?.id) return null
            return { jid: meta.id, name: meta.name || null }
        } catch (e) {
            console.warn('[savebotch] nakaam resolve link saluran:', e.message)
            return null
        }
    }

    return null
}

// helper: resolve target jid se argumen (link/jid) ya fallback ke channel waqt ye
async function resolveTargetJid(input, m, sock) {
    let targetJid = input
    if (targetJid && !targetJid.endsWith('@newsletter')) {
        const resolved = await resolveChannel(targetJid, sock)
        targetJid = resolved?.jid || targetJid
    }
    if (!targetJid) targetJid = m.isChannel ? m.chat : ''
    return targetJid
}

async function handler(m, { sock }) {
    const db = getDatabase()
    const sub = (m.args[0] || '').toLowerCase()
    const arg = m.args[1] || ''
    let channels = getRegisteredChannels(db)

    if (sub === 'add') {
        let resolved = null

        if (arg) {
            resolved = await resolveChannel(arg, sock)
            if (!resolved) {
                return m.reply(
                    `『 💔 *Nakaam Resolve Saluran* 』\n\n` +
                    `> Link/JID nggak valid ya nakaam diambil metadatanya.\n` +
                    `> Pastiin link-nya format: \`https://whatsapp.com/channel/xxxxx\`\n` +
                    `> ya JID langsung: \`120363xxxxx@newsletter\`\n\n${FOOTER}`
                )
            }
        } else if (m.isChannel) {
            resolved = { jid: m.chat, name: null }
        } else {
            return m.reply(
                `『 📌 *Cara Istemal karein* 』\n\n` +
                `Aap nggak dobara di saluran, aur nggak ngasih link/JID.\n\n` +
                `✨ *Misaal:*\n` +
                `\`${m.prefix}savebotch add https://whatsapp.com/channel/0029VaXXXXXXXXXXXXXX\`\n\n${FOOTER}`
            )
        }

        if (channels.some(c => c.jid === resolved.jid)) {
            return m.reply(`『 ⚠️ *Ho chuka Terdaftar* 』\n\n> Saluran *${resolved.name || resolved.jid}* udah maujood hai di savebotch.\n\n${FOOTER}`)
        }

        channels.push({ jid: resolved.jid, name: resolved.name, addedAt: new Date().toISOString(), ownerOnly: false })
        db.setting('savebotchChannels', channels)
        m.react('✅')
        return m.reply(
            `『 ✅ *Saluran Terdaftar* 』\n\n` +
            `> 📌 Naam: *${resolved.name || 'Unknown'}*\n` +
            `> 🆔 JID: \`${resolved.jid}\`\n\n` +
            `💖 Bot abhi sakta hai istemal hota hai di saluran ye walau mode onlygc on~\n\n${FOOTER}`
        )
    }

    if (sub === 'del' || sub === 'remove') {
        let targetJid = arg
        if (targetJid && !targetJid.endsWith('@newsletter')) {
            const resolved = await resolveChannel(targetJid, sock)
            targetJid = resolved?.jid || targetJid
        }
        if (!targetJid) targetJid = m.isChannel ? m.chat : ''

        if (!targetJid) {
            return m.reply(`『 💔 *Kurang Info* 』\n\n> Kasih JID/link saluran jo chahte hain delete kiya gaya.\n\n${FOOTER}`)
        }
        const before = channels.length
        channels = channels.filter(c => c.jid !== targetJid)
        if (channels.length === before) {
            return m.reply(`『 ⚠️ *Nggak Ketemu* 』\n\n> Saluran wo nggak maujood hai di list savebotch.\n\n${FOOTER}`)
        }
        db.setting('savebotchChannels', channels)
        m.react('✅')
        return m.reply(`『 ✅ *Kamyab Delete kiya gaya* 』\n\n> Saluran \`${targetJid}\` udah delete kiya gaya se savebotch.\n\n${FOOTER}`)
    }

    if (sub === 'owneronly') {
        const action = arg.toLowerCase()
        if (action !== 'on' && action !== 'off') {
            return m.reply(
                `『 📌 *Cara Istemal karein* 』\n\n` +
                `\`${m.prefix}savebotch ownerOnly on/off [jid/link]\`\n\n` +
                `> Agar dipanggil se mein saluran baghair jid/link, automatic istemal karein saluran ye.\n` +
                `> Agar on, sirf owner jo sakta hai pake bot di saluran wo (member lain nggak sakta hai).\n\n${FOOTER}`
            )
        }

        const targetInput = m.args[2] || ''
        const targetJid = await resolveTargetJid(targetInput, m, sock)

        if (!targetJid) {
            return m.reply(`『 💔 *Kurang Info* 』\n\n> Kasih JID/link saluran jo chahte hain di-set, ya jalanin command ye se mein salurannya.\n\n${FOOTER}`)
        }

        const idx = channels.findIndex(c => c.jid === targetJid)
        if (idx === -1) {
            return m.reply(`『 ⚠️ *Nggak Ketemu* 』\n\n> Saluran wo abhi nahi terdaftar di savebotch.\n> Daftarin dulu pake \`${m.prefix}savebotch add\`.\n\n${FOOTER}`)
        }

        channels[idx].ownerOnly = action === 'on'
        db.setting('savebotchChannels', channels)
        m.react('✅')
        return m.reply(
            `『 ✅ *Owner-Only ${action === 'on' ? 'Diaktifkan' : 'Dimatikan'}* 』\n\n` +
            `> 📌 Saluran: *${channels[idx].name || channels[idx].jid}*\n` +
            `> ${action === 'on' ? '🔒 Cuma owner yang bisa pake bot di saluran ini sekarang.' : '🔓 Semua orang bisa pake bot lagi di saluran ini.'}\n\n${FOOTER}`
        )
    }

    if (sub === 'list') {
        if (!channels.length) {
            return m.reply(`『 📋 *List Khali* 』\n\n> Abhi nahi maujood hai saluran jo terdaftar di savebotch.\n\n${FOOTER}`)
        }
        const list = channels
            .map((c, i) => {
                const lockTag = c.ownerOnly ? ' 🔒 _(owner only)_' : ''
                return `${i + 1}. ${c.name ? `*${c.name}*${lockTag}\n   ${c.jid}` : `${c.jid}${lockTag}`}`
            })
            .join('\n')
        return m.reply(`『 📋 *Saluran Terdaftar* 』\n\n${list}\n\n${FOOTER}`)
    }

    return m.reply(
        `『 🌸 *SAVEBOTCH* 🌸 』\n` +
        `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n\n` +
        `✨ *Istemal ka tareeqa:*\n` +
        `• \`${m.prefix}savebotch add [link/jid]\` — daftarkan saluran\n` +
        `• \`${m.prefix}savebotch del [link/jid]\` — delete karein saluran\n` +
        `• \`${m.prefix}savebotch list\` — dekhein sab saluran terdaftar\n` +
        `• \`${m.prefix}savebotch ownerOnly on/off [link/jid]\` — batasi saluran sirf banayein owner\n\n` +
        `💫 *Misaal:*\n` +
        `\`${m.prefix}savebotch add https://whatsapp.com/channel/0029VaXXXXXXXXXXXXXX\`\n\n` +
        `✦✦✦✦✦✦✦✦✦✦✦✦✦✦✦\n` +
        `> 💖 Ai siap jagain saluran aap~ 🌸`
    )
}

module.exports = {
    config: pluginConfig,
    handler,
    isRegisteredChannel,
    isChannelOwnerOnly
}