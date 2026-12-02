// cr: Abdul MD
// tools/cfturnstile — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "cfturnstile",
    "turnstilebypass",
    "bypassturnstile"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature cfturnstile",
  "usage": ".cfturnstile <url>|<sitekey>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/cfturnstile", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/cfturnstile.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) {
          return m.reply(`🛡️ *CLOUDFLARE TURNSTILE BYPASS*\n\nBypass Cloudflare Turnstile CAPTCHA ke liye mendapatkan token valid!\n\n*Format:*\n${usedPrefix + command} <url>|<sitekey>\n\n*Misaal:*\n${usedPrefix + command} https://target.com|0x4AAAAAA...`);
      }
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
          m.reply("⏳ Menyelesaikan challenge Cloudflare Turnstile... Meherbani kar ke intezar karein.");
  
          let [url, sitekey] = text.split('|').map(s => s.trim());
          let apiKey = global.apikey?.vxapi;
          let apiUrl = `${global.web}/api/tools/cfturnstile?apikey=${apiKey}`;
  
          let res = await fetch(apiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url, sitekey, mode: 'max' })
          });
  
          let json = await res.json();
          if (!json.status) throw new Error(json.error || json.message || "Gagal membypass Turnstile.");
  
          let token = json.result || json.token || json.data?.token || JSON.stringify(json.result);
  
          let caption = `🛡️ *CLOUDFLARE TURNSTILE BYPASS Kamyab*\n\n`;
          caption += `🔗 *Target:* ${url}\n`;
          caption += "🔑 *Turnstile Token:*\n\`\`\`" + token + "\`\`\`\n\n";
          caption += `✅ *Request by:* ${m.pushName || 'User'}`;
  
          await m.reply(caption);
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error(e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply(`❌ *Turnstile Bypass Gagal*\nError: ${e.message}`);
      }
  };
  
  handler.help = ['cfturnstile <url>|<sitekey>', 'turnstilebypass <url>|<sitekey>'];
  handler.tags = ['tools'];
  handler.command = /^(cfturnstile|turnstilebypass|bypassturnstile)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
