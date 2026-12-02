// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')
const TAGS = ['hentai', 'ecchi', 'milf', 'ass', 'oral', 'paizuri', 'ero']
module.exports = {
  name: 'waifuim', command: ['waifuim', 'hentaitag'], category: 'nsfw', emoji: '🔞', plain: true,
  desc: 'Tag ke sath HD Anime NSFW art mangwayein (hentai, ecchi, milf, ass, oral, paizuri, ero)', usage: '[tag]',
  run: async ({ sock, from, msg, isGroup, isOwner, args, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const reqTag = (args[0] || '').toLowerCase()
    const tag = TAGS.includes(reqTag) ? reqTag : TAGS[Math.floor(Math.random() * TAGS.length)]
    const res = await nsfw.fetchMediaUrl([() => nsfw.getWaifuIm(tag), () => nsfw.getWaifuPics('waifu'), () => nsfw.getNekobot('hentai')])
    if (!res) return reply('❌ HD NSFW image load nahi ho saki, dobara try karein.')
    const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
    await rawSend(from, { image: res.buf, caption: `🔞 *Abdul MD HD NSFW*\n▸ *Tag:* ${tag.toUpperCase()}\n_Available: ${TAGS.join(', ')}_` }, { quoted: msg })
  }
}
