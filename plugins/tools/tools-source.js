// cr: Abdul MD
// tools/tools-source — satu file: metadata + kode feature (gabungan se engine2/plugins/tools/tools-source.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "source"
  ],
  "category": "tools",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature source (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/tools-source", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tools-source.js'
  const __hmExports = {};
  const { ElainaTLS } = require("@elainaa/tls");
  
  let handler = async (m, { text }) => {
    if (!text) {
      return m.reply("Contoh:\n.source https://xxxx")
    }
  
    try {
      const client = new ElainaTLS()
      const url = text.trim()
  
      m.reply("wait...")
  
      const res = await client.fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Linux; Android 10)",
          "Accept": "text/html",
          "Referer": "https://google.com"
        }
      })
  
      if (res.status !== 200) {
        return m.reply("❌ Nakaam fetch, status: " + res.status)
      }
  
      let html = res.body || ""
  
      if (html.length > 4000) {
        html = html.slice(0, 4000) + "\n\n...[HTML dipotong]"
      }
  
      await m.reply(
        `✅ *SCRAPE SOURCE Kamyab*\n` +
        `🌐 URL: ${url}\n` +
        `📡 Status: ${res.status}\n` +
        `🍪 Cookies: ${client.getCookieString() || "-"}\n\n` +
        html
      )
  
    } catch (e) {
      m.reply("❌ Error:\n" + e.message)
    }
  }
  
  handler.help = ['source <url>']
  handler.tags = ['tools']
  handler.command = /^source$/i
  handler.owner = true
  handler.limit = false
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
