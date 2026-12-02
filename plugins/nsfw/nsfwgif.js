// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')
module.exports = {
  name: 'nsfwgif', command: ['nsfwgif', 'gif18'], category: 'nsfw', emoji: '🔞', plain: true, desc: '18+ Animated NSFW GIF mangwayein', usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const res = await nsfw.fetchMediaUrl([() => nsfw.getNekobot('pgif'), () => nsfw.getWaifuPics('blowjob'), () => nsfw.getWaifuPics('waifu')])
    if (!res) return reply('❌ NSFW GIF load nahi ho saka, dobara try karein.')
    const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
    if (res.contentType.includes('mp4') || res.url.endsWith('.mp4')) {
      await rawSend(from, { video: res.buf, gifPlayback: true, caption: '🔞 *Abdul MD NSFW GIF*' }, { quoted: msg })
    } else {
      await rawSend(from, { image: res.buf, caption: '🔞 *Abdul MD NSFW*' }, { quoted: msg })
    }
  }
}
