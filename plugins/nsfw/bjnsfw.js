// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')
module.exports = {
  name: 'bjnsfw', command: ["bjnsfw"], category: 'nsfw', emoji: '🔞', plain: true, desc: "Random NSFW Anime Oral Art", usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const res = await nsfw.fetchMediaUrl([() => nsfw.getWaifuPics("blowjob"), () => nsfw.getWaifuIm("oral")])
    if (!res) return reply('❌ NSFW server abhi busy hai, thori der baad dobara try karein.')
    const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
    await rawSend(from, { image: res.buf, caption: '🔞 *Abdul MD NSFW* — ORAL' }, { quoted: msg })
  }
}
