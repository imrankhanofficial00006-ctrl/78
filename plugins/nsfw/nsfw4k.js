// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')
module.exports = {
  name: 'nsfw4k', command: ["nsfw4k", "real18"], category: 'nsfw', emoji: '🔞', plain: true, desc: "4K Real 18+ NSFW Photo", usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const res = await nsfw.fetchMediaUrl([() => nsfw.getNekobot("4k"), () => nsfw.getNekobot("ass"), () => nsfw.getWaifuIm("milf")])
    if (!res) return reply('❌ NSFW server abhi busy hai, thori der baad dobara try karein.')
    const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
    await rawSend(from, { image: res.buf, caption: '🔞 *Abdul MD NSFW* — 4K' }, { quoted: msg })
  }
}
