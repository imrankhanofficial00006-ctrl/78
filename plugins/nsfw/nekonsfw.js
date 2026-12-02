// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')
module.exports = {
  name: 'nekonsfw', command: ["nekonsfw"], category: 'nsfw', emoji: '🔞', plain: true, desc: "Random HD NSFW Anime Neko", usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const res = await nsfw.fetchMediaUrl([() => nsfw.getWaifuPics("neko"), () => nsfw.getNekobot("hneko"), () => nsfw.getWaifuIm("ecchi")])
    if (!res) return reply('❌ NSFW server abhi busy hai, thori der baad dobara try karein.')
    const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
    await rawSend(from, { image: res.buf, caption: '🔞 *Abdul MD NSFW* — NEKO' }, { quoted: msg })
  }
}
