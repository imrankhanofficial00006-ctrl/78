// cr: Abdul MD
// ───────── cocofundl ─────────
// Dipecah se plugins/download/video.js (dulu digabung ke sath feature lain mein satu file)

import { te, wrapPlugin, oneCommand } from '../../lib/engine/plugins.js'
import { cocofun } from 'btch-downloader'

const _cocofundl = (() => {
const pluginConfig = {
    name: 'cocofundl',
    alias: [],
    category: 'download',
    description: 'Download video CocoFun',
    usage: '.cocofundl <url>',
    example: '.cocofundl https://www.cocofun.com/share/post/xxx',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

async function handler(m, { sock }) {
    const url = m.text?.trim()

    if (!url) {
        return m.reply(
            `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
            `> \`${m.prefix}cocofundl <url>\`\n\n` +
            `> Misaal:\n` +
            `> \`${m.prefix}cocofundl https://www.cocofun.com/share/post/xxx\``
        )
    }

    if (!url.match(/cocofun\.com/i)) {
        return m.reply(`❌ URL ghalat hai. Istemal karein link CocoFun.`)
    }

    await m.react('🕕')

    try {
        const data = await cocofun(url)

        if (!data?.status || !data?.result) {
            return m.reply(`❌ Nakaam mengambil video. Koshish karein link lain.`)
        }

        const result = data.result
        const videoUrl = result.no_watermark || result.watermark

        if (!videoUrl) {
            return m.reply(`❌ Video nahi mila.`)
        }

        await sock.sendMedia(m.chat, videoUrl, null, m, {
            type: 'video',
            contextInfo: {
                forwardingScore: 99,
                isForwarded: true
            }
        })
    } catch (err) {
        return m.reply(te(m.prefix, m.command, m.pushName))
    }
}

const __plugin = wrapPlugin(pluginConfig, handler)

  return __plugin
})()

_cocofundl.tags = ['download']   // category menu (dulu se mergePlugins)

// satu command = naam file
_cocofundl.limit = true
export default oneCommand(_cocofundl, 'cocofundl')
