// cr: Abdul MD
'use strict'
const axios = require('axios')
const nsfw = require('../../lib/nsfw.js')
const FALLBACK_STORIES = [
  'Barish ki thandi raat thi, kamre mein sirf halki si roshni thi. Wo khirki ke paas khari baarish ki boondein dekh rahi thi jab peeche se us ne ahista se uska haath thama. Dono ki nazrein milein, khamooshi mein bhi dil ki dhadkanein saaf sunayi de rahi theen. Us ne dheere se kaha, "Aaj ki raat sirf hamari hai..."',
  'Raat ke 12 baj rahe thay, shehar so chuka tha magar un dono ki chat abhi tak jari thi. Achanak darwaze par dastak hui — bahir wo muskurata hua khara tha. "Kaha tha na, tumse mile baghair neend nahi aati," us ne kaha, aur dono ne ek yaadgar shaam sath guzari.'
]
module.exports = {
  name: 'nsfwstory', command: ['nsfwstory', 'romanticstory'], category: 'nsfw', emoji: '💋', plain: true,
  desc: 'AI se 18+ bold romantic kahani Roman Urdu mein likhwayein', usage: '[topic]',
  run: async ({ sock, from, msg, isGroup, isOwner, text, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const topic = (text || 'Barish ki raat aur do aashiqon ki mulaqat').trim()
    let story = ''
    try {
      const r = await axios.post('https://gen.pollinations.ai/v1/chat/completions', {
        model: 'openai',
        messages: [
          { role: 'system', content: 'Write a short, passionate, bold 18+ romantic story in Roman Urdu (around 100 words) with some English highlight words.' },
          { role: 'user', content: topic }
        ]
      }, { timeout: 15000 })
      story = r.data?.choices?.[0]?.message?.content?.trim() || ''
    } catch {}
    if (!story) story = FALLBACK_STORIES[Math.floor(Math.random() * FALLBACK_STORIES.length)]
    const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
    await rawSend(from, { text: `╭───「 💋 *ABDUL MD 18+ STORY* 」───╮\n\n${story}\n\n╰──────────────────────────────────╯` }, { quoted: msg })
  }
}
