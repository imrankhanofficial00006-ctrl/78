// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')
module.exports = {
  name: 'trapnsfw', command: ["trapnsfw"], category: 'nsfw', emoji: '🔞', plain: true, desc: "Random HD NSFW Anime Trap", usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const res = await nsfw.fetchMediaUrl([() => nsfw.getWaifuPics("trap"), () => nsfw.getWaifuIm("ecchi")])
    if (!res) return reply('❌ NSFW server abhi busy hai, thori der baad dobara try karein.')
    const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
    await rawSend(from, { image: res.buf, caption: '🔞 *Abdul MD NSFW* — TRAP' }, { quoted: msg })
  }
}
