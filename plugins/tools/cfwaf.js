// cr: Abdul MD
// tools/cfwaf — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "cfwaf",
    "bypasswaf",
    "cloudflaresolver"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature cfwaf",
  "usage": ".cfwaf <url>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/cfwaf", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/cfwaf.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) {
          return m.reply(`🛡️ *CLOUDFLARE WAF BYPASS*\n\nMisaal:\n${usedPrefix + command} https://target-waf.com`);
      }
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
          let url = text.trim();
          let apiKey = global.apikey?.vxapi;
          let apiUrl = `${global.web}/api/tools/cfwaf?apikey=${apiKey}`;
  
          let res = await fetch(apiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url, mode: 'waf' })
          });
  
          let json = await res.json();
          if (!json.status) throw new Error(json.error || json.message || "Gagal membypass Cloudflare WAF.");
  
          let caption = `🛡️ *CLOUDFLARE WAF BYPASS Kamyab*\n\n`;
          caption += `🔗 *Target:* ${url}\n`;
          caption += `📊 *Respon:* ${JSON.stringify(json.result || json.data, null, 2)}\n\n`;
          caption += `✅ *Request by:* ${m.pushName || 'User'}`;
  
          await m.reply(caption);
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error(e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply(`❌ *CF WAF Nakaam*\nError: ${e.message}`);
      }
  };
  
  handler.help = ['cfwaf <url>', 'bypasswaf <url>'];
  handler.tags = ['tools'];
  handler.command = /^(cfwaf|bypasswaf|cloudflaresolver)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
