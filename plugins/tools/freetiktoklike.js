// cr: Abdul MD
// tools/freetiktoklike — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "freetiktoklike",
    "injectlike",
    "liketiktok"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature freetiktoklike",
  "usage": ".freetiktoklike <url tiktok>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/freetiktoklike", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/freetiktoklike.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) {
          return m.reply(`❤️ *FREE TIKTOK LIKE INJECTION*\n\nSuntik like gratis ke video TikTok!\nMisaal:\n${usedPrefix + command} https://vt.tiktok.com/xxxx`);
      }
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
          let url = text.trim();
          let apiKey = global.apikey?.vxapi;
          let apiUrl = `${global.web}/api/tools/freetiktoklike?apikey=${apiKey}&url=${encodeURIComponent(url)}`;
  
          let res = await fetch(apiUrl, { method: 'POST' });
          let json = await res.json();
  
          if (!json.status) throw new Error(json.error || json.message || "Gagal menyuntikkan like TikTok.");
  
          let caption = `❤️ *TIKTOK LIKE INJECTION Kamyab*\n\n`;
          caption += `🔗 *Target Video:* ${url}\n`;
          caption += `✨ *Status:* Kamyabi se bhej diya gaya ke queue hulu\n\n`;
          caption += `✅ *Request by:* ${m.pushName || 'User'}`;
  
          await m.reply(caption);
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error(e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply(`❌ *TikTok Like Nakaam*\nError: ${e.message}`);
      }
  };
  
  handler.help = ['freetiktoklike <url tiktok>'];
  handler.tags = ['tools'];
  handler.command = /^(freetiktoklike|injectlike|liketiktok)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
