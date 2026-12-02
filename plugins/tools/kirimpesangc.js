// cr: Abdul MD
// tools/kirimpesangc — satu file: metadata + kode feature (gabungan se engine7/plugins/tools/kirimpesangc.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "kirimpesangc",
  "command": [
    "kirimpesangc",
    "sendgc",
    "pesangc"
  ],
  "category": "tools",
  "desc": "bhejein Message ke group tertentu",
  "usage": ".kirimpesangc pesan",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/kirimpesangc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kirimpesangc.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Fitur By: Abdul MD\nFitur SC Bot Abdul MD 👑";
  
  
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
  name: "kirimpesangc",
  alias: ["sendgc","pesangc"],
  category: "tools",
  description: "Bhejein paigham ke group tertentu",
  usage: ".kirimpesangc paigham",
  example: ".kirimpesangc ingat masa sewa kalian tinggal dikit",
  isOwner: true,
  cooldown: 5,
  energi: 0,
  isEnabled: true
  }
  
  const pendingMessage = new Map()
  
  async function handler(m,{ sock }){
  
  const args = m.args || []
  const text = args.join(" ")
  
  if (args[0] === "--send" && args[1]) {
  
  const groupId = args[1]
  const message = pendingMessage.get(m.sender)
  
  if (!message) {
  return m.reply("⚠️ Nahi maujood hai paigham pending.")
  }
  
  try{
  
  let meta = await sock.groupMetadata(groupId)
  let groupName = meta.subject
  
  const sendText = `
  ${message}
  
  > Paigham se : Owner bot
  `
  
  await sock.sendMessage(groupId,{ text: sendText })
  
  await m.reply(`
  ╭━━━〔 💗 *Paigham TERKIRIM* 💗 〕━━━⬣
  ┃
  ┃ 🏠 Group :
  ┃ *${groupName}*
  ┃
  ┃ 📡 Status :
  ┃ *Kamyab terkirim*
  ┃
  ╰━━━━━━━━━━━━━━━━━━⬣
  `)
  
  pendingMessage.delete(m.sender)
  
  }catch(e){
  
  await m.reply(`
  ╭━━━〔 ⚠️ *Nakaam Bhej raha* ⚠️ 〕━━━⬣
  ┃
  ┃ Alasan :
  ┃ ${e.message}
  ┃
  ╰━━━━━━━━━━━━━━━━━━⬣
  `)
  
  }
  
  return
  }
  
  if (!text) {
  return m.reply(`
  ╭━━━〔 💗 *Abdul MD SEND GC* 💗 〕━━━⬣
  ┃
  ┃ Hai Owner 😋
  ┃
  ┃ Daalein paigham jo
  ┃ chahte hain bheja gaya ke group
  ┃
  ┃ Misaal:
  ┃
  ┃ .kirimpesangc
  ┃ ingat masa sewa kalian tinggal dikit
  ┃
  ╰━━━━━━━━━━━━━━━━━━⬣
  `)
  }
  
  pendingMessage.set(m.sender,text)
  
  try{
  
  const groups = await sock.groupFetchAllParticipating()
  const groupList = Object.entries(groups)
  
  if (groupList.length === 0){
  return m.reply("⚠️ Bot nahi berada di group manapun.")
  }
  
  const rows = groupList.map(([id,meta])=>({
  title: meta.subject || "Unknown Group",
  description: id,
  id: `.kirimpesangc --send ${id}`
  }))
  
  await sock.sendMessage(m.chat,{
  text: `
  ╭━━━〔 💗 *Chunein GROUP TUJUAN* 💗 〕━━━⬣
  ┃
  ┃ Chunein group jo chahte hain
  ┃ bheja gaya paigham oleh bot
  ┃
  ┃ 📊 Total group :
  ┃ *${groupList.length}*
  ┃
  ╰━━━━━━━━━━━━━━━━━━⬣
  `,
  footer: "Abdul MD BOT",
  interactiveButtons: [
  {
  name: "single_select",
  buttonParamsJson: JSON.stringify({
  title: "📂 Chunein Group",
  sections: [{
  title: "List Group",
  rows: rows
  }]
  })
  }
  ]
  },{ quoted:m })
  
  }catch(e){
  
  m.reply(`
  ❌ Error mengambil group
  
  ${e.message}
  `)
  
  }
  
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
