// cr: Abdul MD
// owner/testplugin — satu file: metadata + kode feature (gabungan se engine1/plugins/owner/testplugin.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "testplugin",
  "command": [
    "testplugin",
    "dryrun",
    "simulateplugin"
  ],
  "category": "owner",
  "desc": "Simulasi eksekusi command tanpa efek samping (dry run) — banayein ngetes plugin naya",
  "usage": ".testplugin <command> [args]",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/testplugin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/testplugin.js'
  const module = { exports: {} }; const exports = module.exports;
  const { getPlugin } = require("../../lib/ext/src/lib/plugins.js")
  
  const pluginConfig = {
      name: 'testplugin',
      alias: ['dryrun', 'simulateplugin'],
      category: 'owner',
      description: 'Simulasi eksekusi command baghair efek samping (dry run) — banayein ngetes plugin naya',
      usage: '.testplugin <command> [args]',
      example: '.testplugin cekfemboy @user',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  }
  
  const handler = async (m, { config, db }) => {
      const input = m.args.join(' ').trim()
  
      if (!input) {
          return m.reply(
              `🧪 *ᴅʀʏ ʀᴜɴ ᴄᴏᴍᴍᴀɴᴅ*\n\n` +
              `Masukin command jo chahte hain ditest~ ✨\n\n` +
              `*Contoh:*\n` +
              `\`${m.prefix}testplugin cekfemboy @user\`\n` +
              `\`${m.prefix}dryrun menu\``
          )
      }
  
      const parts = input.split(/\s+/)
      let cmdRaw = parts[0]
      const args = parts.slice(1)
  
      let prefix = m.prefix
      let cmd = cmdRaw
      if (cmdRaw.startsWith(m.prefix)) {
          cmd = cmdRaw.slice(m.prefix.length)
      } else {
          const possiblePrefixes = ['.', '/', '#', '!', ',']
          const foundPrefix = possiblePrefixes.find(p => cmdRaw.startsWith(p))
          if (foundPrefix) {
              prefix = foundPrefix
              cmd = cmdRaw.slice(foundPrefix.length)
          }
      }
      cmd = cmd.toLowerCase()
  
      const plugin = getPlugin(cmd)
  
      if (!plugin) {
          return m.reply(
              `❌ *ᴄᴏᴍᴍᴀɴᴅ ᴛɪᴅᴀᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ*\n\n` +
              `Eeh~ command \`${cmd}\` nggak maujood hai di plugin store nih~ 🌸\n` +
              `Check karein dobara typo-nya ya~`
          )
      }
  
      const pc = plugin.config
  
      let result = `🧪 *ᴅʀʏ ʀᴜɴ ʀᴇsᴜʟᴛ*\n\n`
      result += `📦 *Plugin:* ${pc.name}\n`
      result += `📂 *Category:* ${pc.category || '-'}\n`
      result += `📝 *Description:* ${pc.description || '-'}\n`
      result += `💡 *Istemal:* ${pc.usage || '-'}\n`
      result += `🎯 *Command terdeteksi:* ${cmd}\n`
      result += `📋 *Args:* ${args.length ? args.join(' ') : '(kosong)'}\n`
      result += `🔢 *Jumlah args:* ${args.length}\n`
      result += `🏷️ *Alias:* ${pc.alias?.length ? pc.alias.join(', ') : '(tidak ada)'}\n\n`
  
      result += `⚙️ *ᴋᴏɴꜰɪɢ*\n`
      result += `• isEnabled: ${pc.isEnabled !== false ? '✅' : '❌'}\n`
      result += `• isOwner: ${pc.isOwner ? '✅' : '❌'}\n`
      result += `• isPremium: ${pc.isPremium ? '✅' : '❌'}\n`
      result += `• isGroup: ${pc.isGroup ? '✅' : '❌'}\n`
      result += `• isPrivate: ${pc.isPrivate ? '✅' : '❌'}\n`
      result += `• isAdmin: ${pc.isAdmin ? '✅' : '❌'}\n`
      result += `• isBotAdmin: ${pc.isBotAdmin ? '✅' : '❌'}\n`
      result += `• cooldown: ${pc.cooldown || 0}s\n`
      result += `• taqat: ${pc.energi || 0}\n\n`
  
      result += `🔍 *ᴄᴇᴋ ᴀᴋsᴇs (kondisi aap waqt ye)*\n`
  
      if (pc.isEnabled === false) {
          result += `⚠️ Plugin ho raha *band hai*, nahi akan jalan\n`
      }
  
      if (pc.isOwner && !m.isOwner) {
          result += `⛔ Butuh akses *Owner* — aap nahi hai owner\n`
      } else if (pc.isOwner) {
          result += `✅ Akses Owner terpenuhi\n`
      }
  
      if (pc.isPremium && !m.isPremium && !m.isOwner) {
          result += `⛔ Butuh akses *Premium* — aap nahi hai premium\n`
      } else if (pc.isPremium) {
          result += `✅ Akses Premium terpenuhi\n`
      }
  
      if (pc.isGroup && !m.isGroup) {
          result += `⛔ Command ye *sirf ke liye group*, aap dobara di chat pribadi\n`
      }
  
      if (pc.isPrivate && m.isGroup) {
          result += `⛔ Command ye *sirf ke liye private chat*, aap dobara di group\n`
      }
  
      if (pc.isAdmin && m.isGroup && !m.isAdmin && !m.isOwner) {
          result += `⛔ Butuh akses *Admin group*\n`
      }
  
      if (pc.isBotAdmin && m.isGroup && !m.isBotAdmin) {
          result += `⛔ Bot abhi nahi jadi *Admin group* di sini\n`
      }
  
      const energiEnabled = db.setting('energi') !== undefined ? db.setting('energi') : (config.energi?.enabled !== false)
      if (energiEnabled && pc.energi > 0) {
          const user = db.getUser(m.sender)
          const currentEnergi = user?.energi ?? 0
          result += `⚡ Taqat dibutuhkan: ${pc.energi} | Taqat aap: ${currentEnergi}\n`
          if (currentEnergi < pc.energi && !m.isOwner && !m.isPartner) {
              result += `⛔ Taqat aap nahi cukup\n`
          }
      }
  
      if (pc.cooldown > 0 && !m.isOwner && !m.isPartner) {
          const cooldownRemaining = db.checkCooldown(m.sender, pc.name, pc.cooldown)
          if (cooldownRemaining) {
              result += `⏱️ Command ye abhi bhi mein *cooldown*\n`
          } else {
              result += `✅ Nahi maujood hai cooldown on\n`
          }
      }
  
      result += `\n💡 *Note:* Ye sirf simulasi, command beneran *nahi dieksekusi* aur limit *nahi terpotong* ya~ 🌸`
  
      return m.reply(result, { mentions: m.mentionedJid || [] })
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
