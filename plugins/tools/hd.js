// cr: Abdul MD
// .hd .hdr .upscale .remini .unblur — satu feature HD tasveer (gabungan hd, hd2, hd3, hd4, hd5, hd8, remini, remini2).
// Mesin: lib/hdkit.js (AI online berurutan + mesin lokal sebagai cadangan). Nateeja bheja gaya sebagai tasveer Aur dokumen
// (dokumen = kualitas bhara hua, nahi dikompres WhatsApp).
const { getMedia } = require('../../lib/utils')
const limit = require('../../lib/limit')
const hdkit = require('../../lib/hdkit')
const { panel } = require('../../lib/uitext')

const COST = 1

module.exports = {
  name: 'hd',
  command: ['hd', 'hdr', 'upscale', 'remini', 'unblur'],
  category: 'tools',
  emoji: '✨',
  desc: 'Jernihkan & perbesar Photo jadi HD (reply tasveer). .hd = 2x, .hdr = 4x',
  usage: '[2|3|4] (reply / bhejein tasveer)',
  run: async ({ sock, msg, from, sender, isOwner, args, prefix, command, reply, react }) => {
    let media = null
    try {
      media = await getMedia(sock, msg, ['imageMessage', 'documentMessage', 'stickerMessage'])
    } catch {
      return reply('Nakaam download kar raha tasveer se paigham. Koshish karein bhejein ulang.')
    }
    const mime = String((media && media.info && media.info.mimetype) || '')
    if (!media || (media.type === 'documentMessage' && !/^image\//.test(mime))) {
      return reply(
        panel('HD FOTO', [
          { head: '📖 *CARA PAKAI*', lines: [`Reply / bhejein tasveer ke sath ${prefix}hd`, `${prefix}hd  → perbesar 2x`, `${prefix}hdr → perbesar 4x (zyada tajam & besar)`] },
          { head: '💡 *LAINNYA*', lines: [`${prefix}upscale 3 → chunein skala 2 / 3 / 4`, `${prefix}remini, ${prefix}unblur → sama ke sath ${prefix}hd`] }
        ], { tip: `💡 Memakai ${COST} limit. Nateeja bheja gaya bhi sebagai dokumen supaya kualitasnya nahi turun.` })
      )
    }

    const num = parseInt(args.find((a) => /^[2-4]$/.test(a)) || '', 10)
    const scale = command === 'hdr' ? 4 : num || 2

    const lack = limit.lack(sender, COST, isOwner)
    if (lack) return reply(lack)

    await react('⏳')
    try {
      const r = await hdkit.enhanceImage(media.buffer, { scale, log: (t) => console.log(t) })
      limit.spend(sender, COST, isOwner)
      const caption =
        `✨ *HD Kamyab*\n\n` +
        `📐 Ukuran : ${r.from.w}x${r.from.h} → ${r.to.w}x${r.to.h}\n` +
        `⚙️ Mesin  : ${r.engine === 'lokal' ? 'Lokal (penajaman)' : 'AI ' + r.engine}\n` +
        `📎 Versi kualitas bhara hua bheja gaya sebagai dokumen di bawah.`
      await sock.sendMessage(from, { image: r.buffer, caption }, { quoted: msg })
      await sock.sendMessage(from, { document: r.buffer, mimetype: r.mime, fileName: `HD_${scale}x_${Date.now()}.jpg` }, { quoted: msg })
      await react('✅')
    } catch (err) {
      console.log('[HD]', err.message)
      await react('❌')
      return reply(`❌ Process karne mein nakami hui tasveer: ${String(err.message || err).slice(0, 160)}`)
    }
  }
}
