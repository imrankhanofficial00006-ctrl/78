// cr: Abdul MD
// group/addtoxic — satu file: metadata + kode feature (gabungan se engine3/plugins/group/addtoxic.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "addtoxic",
  "command": [
    "addtoxic",
    "tambahtoxic",
    "addkata"
  ],
  "category": "group",
  "desc": "add karein kata toxic ke List",
  "usage": ".addtoxic <kata>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/addtoxic", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addtoxic.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'addtoxic',
      alias: ['tambahtoxic', 'addkata'],
      category: 'group',
      description: 'Add karein kata toxic ke list',
      usage: '.addtoxic <kata>',
      example: '.addtoxic kata_kasar',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const word = m.args.join(' ').trim().toLowerCase()
      
      if (!word) {
          return m.reply(
              `📝 *ᴀᴅᴅ ᴛᴏxɪᴄ*\n\n` +
              `> Istemal karein: \`.addtoxic <kata>\`\n\n` +
              `\`Misaal: ${m.prefix}addtoxic katakasar\``
          )
      }
      
      if (word.length < 2) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Kata terlalu pendek (min 2 huruf)`)
      }
      
      if (word.length > 30) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Kata terlalu panjang (max 30 huruf)`)
      }
      
      const groupData = db.getGroup(m.chat) || {}
      const toxicWords = groupData.toxicWords || []
      
      if (toxicWords.includes(word)) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Kata \`${word}\` ho chuka maujood hai di list`)
      }
      
      toxicWords.push(word)
      db.setGroup(m.chat, { toxicWords })
      
      m.react('✅')
      
      await m.reply(
          `✅ *ᴋᴀᴛᴀ ᴛᴏxɪᴄ ᴅɪᴛᴀᴍʙᴀʜ*\n\n` +
          `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
          `┃ 📝 ᴋᴀᴛᴀ: \`${word}\`\n` +
          `┃ 📊 ᴛᴏᴛᴀʟ: \`${toxicWords.length}\` kata\n` +
          `╰┈┈⬡`
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
