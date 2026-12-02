// cr: Abdul MD
// tools/cekxl — satu file: metadata + kode feature (gabungan se engine3/plugins/tools/cekxl.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "cekxl",
  "command": [
    "cekxl",
    "checkxl",
    "xlcheck",
    "xlcek"
  ],
  "category": "tools",
  "desc": "check karein Info paket aur kuota Number XL/Axis secara detail",
  "usage": ".cekxl <nomor>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/cekxl", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekxl.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: "cekxl",
      alias: ["checkxl", "xlcheck", "xlcek"],
      category: "tools",
      description: "Check karein maloomat paket aur kuota number XL/Axis secara detail",
      usage: ".cekxl <number>",
      example: ".cekxl 083150850721",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  function cleanNumber(phoneNumber) {
      let num = phoneNumber.replace(/\D/g, "")
      if (num.startsWith("0")) num = "62" + num.substring(1)
      if (!num.startsWith("62")) num = "62" + num
      return num
  }
  
  function formatBytes(bytes) {
      if (!bytes || bytes <= 0) return "0 B"
      const units = ["B", "KB", "MB", "GB", "TB"]
      const i = Math.floor(Math.log(bytes) / Math.log(1024))
      return (bytes / Math.pow(1024, i)).toFixed(2) + " " + units[i]
  }
  
  async function handler(m, { sock }) {
      const input = m.args[0] || m.text?.trim()
  
      if (!input) {
          return m.reply(
              `📱 *Check karein XL/AXIS*\n\n` +
              `Feature ye istemal hota hai ke liye mengecek maloomat paket aur kuota jo tersedia par number XL ya Axis aap secara lengkap aur detail\n\n` +
              `*Istemal ka tareeqa:*\n` +
              `> \`${m.prefix}cekxl <number hp>\`\n\n` +
              `*Contoh:*\n` +
              `> \`${m.prefix}cekxl 083150850721\`\n` +
              `> \`${m.prefix}cekxl 6281234567890\`\n\n` +
              `_Format number sakta hai istemal karein 08xx, 628xx, ya baghair awalan_`
          )
      }
  
      const cleanNum = cleanNumber(input)
  
      if (cleanNum.length < 10 || cleanNum.length > 15) {
          return m.reply(`❌ Number jo aap daalein ghalat hai, pastikan number tersebut merupakan number XL ya Axis jo sahi ya`)
      }
  
      m.react("🕕")
  
      try {
          const { data } = await axios.get(
              `https://xl-ku.my.id/end.php?check=package&number=${cleanNum}&version=2`,
              { timeout: 30000 }
          )
  
          if (!data || data.error || data.status === false) {
              m.react("❌")
              return m.reply(`❌ Nahi sakta hai mengecek number *${cleanNum}*, pastikan number tersebut merupakan number XL ya Axis jo on`)
          }
  
          let txt = `📱 *Maloomat XL/AXIS*\n\n`
          txt += `📞 Number: *${cleanNum}*\n`
  
          if (data.msisdn) txt += `🆔 MSISDN: *${data.msisdn}*\n`
          if (data.status) txt += `📊 Status: *${data.status}*\n`
          if (data.activeDate) txt += `📅 On Sejak: *${data.activeDate}*\n`
          if (data.expireDate) txt += `⏰ Masa On: *${data.expireDate}*\n`
          if (data.graceDate) txt += `⚠️ Masa Tenggang: *${data.graceDate}*\n`
  
          if (data.packages && Array.isArray(data.packages) && data.packages.length > 0) {
              txt += `\n📦 *List PAKET On*\n\n`
              for (const pkg of data.packages) {
                  txt += `- *${pkg.name || pkg.packageName || "Paket"}*\n`
                  if (pkg.quota || pkg.remainingQuota) txt += `  > Sisa Kuota: *${pkg.remainingQuota || pkg.quota}*\n`
                  if (pkg.totalQuota) txt += `  > Total Kuota: *${pkg.totalQuota}*\n`
                  if (pkg.expireDate || pkg.validUntil) txt += `  > Berlaku Sampai: *${pkg.expireDate || pkg.validUntil}*\n`
                  if (pkg.type) txt += `  > Tipe: *${pkg.type}*\n`
                  txt += `\n`
              }
          }
  
          if (data.balance || data.pulsa) {
              txt += `💰 *Balance*\n`
              txt += `> Pulsa: *${data.balance || data.pulsa}*\n\n`
          }
  
          if (data.result && typeof data.result === "object") {
              const r = data.result
              if (r.name) txt += `👤 Naam Paket: *${r.name}*\n`
              if (r.quota) txt += `📊 Kuota: *${r.quota}*\n`
              if (r.masa_aktif) txt += `📅 Masa On: *${r.masa_aktif}*\n`
              if (r.status) txt += `📊 Status: *${r.status}*\n`
          }
  
          if (typeof data === "object" && !data.packages && !data.result) {
              const skipKeys = ["error", "status", "msisdn", "activeDate", "expireDate", "graceDate", "balance", "pulsa"]
              const extraKeys = Object.keys(data).filter(k => !skipKeys.includes(k))
              if (extraKeys.length > 0) {
                  txt += `\n📋 *DETAIL LAINNYA*\n\n`
                  for (const key of extraKeys) {
                      const val = data[key]
                      if (typeof val === "string" || typeof val === "number") {
                          txt += `- ${key}: *${val}*\n`
                      }
                  }
              }
          }
  
          m.react("✅")
          await m.reply(txt.trim())
  
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          m.react("☢")
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
