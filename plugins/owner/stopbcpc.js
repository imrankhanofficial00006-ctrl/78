// cr: Abdul MD
// owner/stopbcpc — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/stopbcpc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "stopbcpc",
  "command": [
    "stopbcpc",
    "stopbroadcastpc"
  ],
  "category": "owner",
  "desc": "stop karein broadcast private jo sedang berjalan",
  "usage": ".stopbcpc",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/stopbcpc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stopbcpc.js'
  const __hmExports = {};
  const pluginConfig = {
    name: 'stopbcpc',
    alias: ['stopbroadcastpc'],
    category: 'owner',
    description: 'stop karein broadcast private jo ho raha berjalan',
    usage: '.stopbcpc',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
  }
  
  async function handler(m) {
    if (!global.statusBcpc) {
      return m.reply('❌ Nahi maujood hai broadcast private jo ho raha berjalan.')
    }
    global.stopBcpc = true
    return m.reply('⏹️ Menghentikan broadcast private...')
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
