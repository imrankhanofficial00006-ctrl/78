// cr: Abdul MD
// owner/healthcheck — satu file: metadata + kode feature (gabungan se engine1/plugins/owner/healthcheck.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "healthcheck",
  "command": ["healthcheck", "hc", "cekhealth", "autohc", "stophc", "hcstatus"],
  "category": "owner",
  "desc": "check karein kesehatan bot aur atur auto report ke owner",
  "usage": ".healthcheck [auto <interval>|stop|status]",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/healthcheck", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/healthcheck.js'
  const module = { exports: {} }; const exports = module.exports;
  const {
      collectStats,
      formatReport,
      sendReport,
      startAutoHealthCheck,
      stopAutoHealthCheck,
      getHealthStatus,
      parseInterval,
  } = require("../../lib/ext/src/lib/healthCheck.js")
  
  const pluginConfig = {
      name: 'healthcheck',
      alias: ['health', 'hc', 'cekhealth', 'autohc', 'stophc', 'hcstatus'],
      category: 'owner',
      description: 'Check karein kesehatan bot aur atur auto report ke owner',
      usage: '.healthcheck [auto <interval>|stop|status]',
      example: '.healthcheck | .healthcheck auto 1h | .healthcheck stop',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const sub = (m.args?.[0] || 'now').toLowerCase()
  
      // ── .healthcheck / .healthcheck now ──────────────────────────────────────
      if (sub === 'now' || sub === 'cek' || sub === 'check') {
          m.react('🏥')
          const stats  = collectStats()
          const report = formatReport(stats)
          m.react('✅')
          return m.reply(report)
      }
  
      // ── .healthcheck auto <interval> ──────────────────────────────────────────
      if (sub === 'auto' || m.command === 'autohc') {
          const intervalStr = m.args?.[1] || m.args?.[0]
  
          if (!intervalStr || intervalStr === 'auto') {
              return m.reply(
                  `⚠️ *ɪɴᴛᴇʀᴠᴀʟ ᴅɪʙᴜᴛᴜʜᴋᴀɴ~*\n\n` +
                  `> \`.healthcheck auto <interval>\`\n\n` +
                  `*ᴄᴏɴᴛᴏʜ:*\n` +
                  `> \`.healthcheck auto 30m\` — tiap 30 minute\n` +
                  `> \`.healthcheck auto 1h\`  — tiap 1 ghanta\n` +
                  `> \`.healthcheck auto 6h\`  — tiap 6 ghanta\n` +
                  `> \`.healthcheck auto 1d\`  — tiap 1 din`
              )
          }
  
          const result = startAutoHealthCheck(intervalStr, sock)
  
          if (!result.success) {
              return m.reply(
                  `❌ *ɢᴀɢᴀʟ~*\n\n> ${result.error}\n\n` +
                  `> Format valid: \`30m\`, \`1h\`, \`6h\`, \`1d\``
              )
          }
  
          m.react('✅')
          return m.reply(
              `✅ *ᴀᴜᴛᴏ ʜᴇᴀʟᴛʜ ᴄʜᴇᴄᴋ ᴀᴋᴛɪꜰ~*\n\n` +
              `╭┈┈⬡「 ⚙️ *sᴇᴛᴛɪɴɢ* 」\n` +
              `┃ ⏱️ Interval: *${result.intervalStr}*\n` +
              `┃ 📤 Report bheja gaya ke: owner\n` +
              `┃ 📋 Isi report: CPU, RAM, Disk, Uptime, Plugin, Error\n` +
              `╰┈┈┈┈┈┈┈┈⬡\n\n` +
              `> Report pertama akan bheja gaya mein *${result.intervalStr}*~ 💖`
          )
      }
  
      // ── .healthcheck stop ─────────────────────────────────────────────────────
      if (sub === 'stop' || m.command === 'stophc') {
          const status = getHealthStatus()
  
          if (!status.enabled) {
              return m.reply(
                  `❌ *Auto health check abhi nahi on~*\n\n` +
                  `> On karein dulu ke sath \`.healthcheck auto <interval>\``
              )
          }
  
          stopAutoHealthCheck()
          m.react('✅')
          return m.reply(
              `✅ *ᴀᴜᴛᴏ ʜᴇᴀʟᴛʜ ᴄʜᴇᴄᴋ ᴅɪʜᴇɴᴛɪᴋᴀɴ~*\n\n` +
              `> Total report terkirim: *${status.reportCount}x*\n` +
              `> Istemal karein \`.healthcheck auto <interval>\` ke liye on karein dobara~`
          )
      }
  
      // ── .healthcheck status ───────────────────────────────────────────────────
      if (sub === 'status' || sub === 'info' || m.command === 'hcstatus') {
          const status = getHealthStatus()
          const stats  = collectStats()
  
          let txt = `📊 *sᴛᴀᴛᴜs ʜᴇᴀʟᴛʜ ᴄʜᴇᴄᴋ*\n\n`
  
          txt += `╭┈┈⬡「 🔧 *ᴀᴜᴛᴏ ʀᴇᴘᴏʀᴛ* 」\n`
          txt += `┃ 🔘 Status: ${status.enabled ? '✅ *ON*' : '❌ *OFF*'}\n`
          txt += `┃ ⏱️ Interval: *${status.intervalStr || '-'}*\n`
          txt += `┃ 📨 Total terkirim: *${status.reportCount}x*\n`
          if (status.startedAt) {
              const elapsed = Math.floor((Date.now() - status.startedAt) / 1000)
              const h = Math.floor(elapsed / 3600)
              const mn = Math.floor((elapsed % 3600) / 60)
              txt += `┃ 🕐 Berjalan sejak: *${h}j ${mn}m lalu*\n`
          }
          txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
  
          txt += `╭┈┈⬡「 🖥️ *sɴᴀᴘsʜᴏᴛ sᴇᴋᴀʀᴀɴɢ* 」\n`
          txt += `┃ CPU: *${stats.cpu}%*\n`
          txt += `┃ RAM: *${stats.ram.pct}%*\n`
          if (stats.disk) txt += `┃ Disk: *${stats.disk.pct}%*\n`
          txt += `┃ Uptime Bot: *${Math.floor(stats.uptime.process / 3600)}j ${Math.floor((stats.uptime.process % 3600) / 60)}m*\n`
          txt += `┃ Error (24j): *${stats.errorCount}*\n`
          txt += `╰┈┈┈┈┈┈┈┈⬡`
  
          return m.reply(txt)
      }
  
      // ── .healthcheck send (bhejein manual ke owner abhi) ────────────────────
      if (sub === 'send' || sub === 'kirim') {
          m.react('📤')
          await sendReport(sock, { isAuto: false })
          m.react('✅')
          return m.reply(
              `✅ *Report kamyab bheja gaya ke owner~*\n\n` +
              `> Check karein paigham dakhil hon di number owner~ 💖`
          )
      }
  
      // ── Madad ──────────────────────────────────────────────────────────────────
      return m.reply(
          `🏥 *ʜᴇᴀʟᴛʜ ᴄʜᴇᴄᴋ ʙᴏᴛ*\n\n` +
          `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
          `┃ \`.healthcheck\`          — check karein abhi\n` +
          `┃ \`.healthcheck auto 1h\`  — auto report tiap 1 ghanta\n` +
          `┃ \`.healthcheck stop\`     — hentikan auto report\n` +
          `┃ \`.healthcheck status\`   — dekhein status & snapshot\n` +
          `┃ \`.healthcheck send\`     — bhejein report ke owner\n` +
          `╰┈┈┈┈┈┈┈┈⬡\n\n` +
          `*ꜰᴏʀᴍᴀᴛ ɪɴᴛᴇʀᴠᴀʟ:*\n` +
          `> \`30m\` • \`1h\` • \`6h\` • \`12h\` • \`1d\`\n\n` +
          `*ɪsɪ ʀᴇᴘᴏʀᴛ:*\n` +
          `> CPU load, RAM, Disk, Uptime Bot & VPS,\n` +
          `> Node.js Heap, jumlah plugin, error 24 ghanta`
      )
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
