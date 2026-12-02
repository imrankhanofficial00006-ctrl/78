// cr: Abdul MD
// tools/bypas-sfl — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "bypas-sfl"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature bypas-sfl",
  "usage": ".bypas-sfl <url>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/bypas-sfl", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/bypas-sfl.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
      if (!text) {
          return m.reply(`🔓 *SFL.GL BYPASS*\n\nLewati link Safelink sfl.gl / sfile!\nMisaal:\n${usedPrefix + command} https://sfl.gl/xxxx`);
      }
  
      try {
          await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } });
  
          let url = text.trim();
          let apiKey = global.apikey?.vxapi;
          let apiUrl = `${global.web}/api/tools/bypas-sfl?apikey=${apiKey}`;
  
          let res = await fetch(apiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url })
          });
  
          let json = await res.json();
          if (!json.status) throw new Error(json.error || json.detail || "Gagal membypass link sfl.");
  
          let data = json.result || {};
          let caption = `🔓 *SFL BYPASS Kamyab*\n\n`;
          caption += `🔗 *Link Asal:*\n${data.original_url || url}\n\n`;
          caption += `🎯 *Link Tujuan:*\n${data.bypassed_url || '-'}\n\n`;
          caption += `⏱️ *Waqt Proses:* ${json.time_taken || data.time_taken || '-'}s\n\n`;
          caption += `✅ *Request by:* ${m.pushName || 'User'}`;
  
          await m.reply(caption);
          await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } });
  
      } catch (e) {
          console.error(e);
          await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } });
          m.reply(`❌ *Bypass SFL Nakaam*\nError: ${e.message}`);
      }
  };
  
  handler.help = ['bypas-sfl <url>', 'bypasssfl <url>'];
  handler.tags = ['tools'];
  handler.command = /^(bypas-sfl|bypasssfl|sflbypass)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
