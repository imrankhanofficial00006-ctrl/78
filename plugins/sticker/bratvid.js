// cr: Abdul MD
// .bratvid — stiker brat ANIMASI (text muncul kata demi kata). Dirender lokal (canvas + ffmpeg); API luar sirf cadangan.
// Gabungan: bratvid, bratgif, bratanim, bratsticker, bratvideo, bratvid2, bratvidv2, bratvid3, teksvid, teksvid2 dst.
// Opsi: [putih|hitam|hijau] [blur0-3] <text>  (ya reply paigham)
const axios = require('axios')
const brat = require('../../lib/brat')
const kit = require('../../lib/stickerkit')
const ffm = require('../../lib/ffm')

const MAX_TEXT = 60

// mp4 -> WEBP animasi 512x512 (baghair bana raha latar putih jadi transparan) lalu dikecilkan agar > ~900KB
async function mp4ToWebp(buf) {
  const enc = (q, fps) => ffm.run(buf, 'webp', (i, o) => ['-i', i, '-vcodec', 'libwebp', '-vf', `fps=${fps},scale=512:512:flags=lanczos`, '-loop', '0', '-preset', 'default', '-an', '-vsync', '0', '-t', '6', '-q:v', String(q), o], 120000)
  let out = await enc(55, 15)
  if (out.length > 900 * 1024) out = await enc(35, 12)
  if (out.length > 900 * 1024) out = await enc(22, 10)
  return out
}

module.exports = {
  name: 'bratvid',
  command: ['bratvid', 'bratgif', 'bratanim', 'bratsticker', 'bratvideo', 'bratvid2', 'bratvidv2', 'bratvid3', 'bratv3', 'sbratvid3', 'sbrat3', 'teksvid', 'teksvideo', 'teksvid2', 'teksv2'],
  category: 'sticker',
  emoji: '🎬',
  desc: 'Stiker animasi brat (text muncul kata demi kata)',
  usage: '[putih|hitam|hijau] [blur0-3] <text>',
  run: async ({ sock, msg, from, args, config, prefix, command, reply, react }) => {
    const opt = brat.parseOptions(args, msg)
    const text = opt.text
    if (!text) return reply(`Text likheinnya (ya reply paigham).\nMisaal: ${prefix}${command} jo ye anak baik`)
    if (text.length > MAX_TEXT) return reply(`Text terlalu panjang ke liye stiker animasi. Maksimal ${MAX_TEXT} karakter.`)

    react && react('⏳')
    let webp
    try {
      if (!brat.hasFfmpeg()) throw new Error('nff')
      const res = await brat.enqueue(() => brat.renderVideo({ text, theme: opt.theme || 'white', blur: opt.blur }))
      if (res.error) throw new Error(res.error)
      webp = await mp4ToWebp(res.value)
    } catch (err) {
      console.log('[BRATVID] render lokal nakaam:', err.message)
      // cadangan: API luar (sirf istemal hota hai agar render lokal nakaam)
      try {
        const { data } = await axios.get(`https://brat.siputzx.my.id/gif?text=${encodeURIComponent(text)}`, { responseType: 'arraybuffer', timeout: 30000 })
        webp = await kit.videoToWebp(Buffer.from(data))
      } catch (e2) {
        react && react('❌')
        return reply(err.message === 'nff' ? 'ffmpeg belum terpasang di server bot. Owner perlu menginstalnya dulu.' : 'Gagal membuat stiker animasi. Coba lagi nanti.')
      }
    }
    try {
      const stamped = await kit.stamp(webp, config.stickerPack, config.stickerAuthor)
      await sock.sendMessage(from, { sticker: stamped }, { quoted: msg })
      react && react('✅')
    } catch (err) {
      console.log('[BRATVID] bhejein nakaam:', err)
      react && react('❌')
      await reply('Nakaam bhej raha stiker animasi. Baad mein dobara koshish karein.')
    }
  }
}
