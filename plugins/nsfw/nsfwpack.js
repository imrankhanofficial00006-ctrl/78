// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')
const TYPES = ['ass', 'boobs', 'thigh', 'pussy', 'anal', 'hentai', 'hneko', 'hboobs', 'hkitsune', 'hass', 'hthigh']
const FALLBACK_TAG = { ass: 'ass', hass: 'ass', boobs: 'paizuri', hboobs: 'paizuri', thigh: 'ecchi', hthigh: 'ecchi', pussy: 'hentai', anal: 'hentai', hentai: 'hentai', hneko: 'ero', hkitsune: 'ero' }
module.exports = {
  name: 'nsfwpack', command: ['nsfwpack', 'nsfwimg'], category: 'nsfw', emoji: '🔞', plain: true,
  desc: 'Category ke hisab se NSFW image mangwayein (ass, boobs, thigh, pussy, anal, hentai, hneko, hboobs)', usage: '<type>',
  run: async ({ sock, from, msg, isGroup, isOwner, args, prefix, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const t = (args[0] || '').toLowerCase()
    if (!t || !TYPES.includes(t)) return reply(`⚠️ Sahi type chunein.\n*Available:* ${TYPES.join(', ')}\nExample: *${prefix || '.'}nsfwpack boobs*`)
    const res = await nsfw.fetchMediaUrl([() => nsfw.getNekobot(t), () => nsfw.getWaifuIm(FALLBACK_TAG[t] || 'hentai'), () => nsfw.getWaifuPics('waifu')])
    if (!res) return reply('❌ NSFW server abhi busy hai, thori der baad dobara try karein.')
    const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
    await rawSend(from, { image: res.buf, caption: `🔞 *Abdul MD NSFW* — ${t.toUpperCase()}` }, { quoted: msg })
  }
}
